import os
from textwrap import dedent
from typing import List, Optional

from app.models.schemas import AssistantMessage, IncidentRecord
from app.services.vector_store import vector_adapter

try:
    from langchain_core.output_parsers import StrOutputParser
    from langchain_core.prompts import ChatPromptTemplate
    from langchain_google_genai import ChatGoogleGenerativeAI
    from langchain_openai import ChatOpenAI
except Exception:
    StrOutputParser = None
    ChatPromptTemplate = None
    ChatGoogleGenerativeAI = None
    ChatOpenAI = None


def _build_fallback_response(prompt: str, incident: Optional[IncidentRecord], context: List[str]) -> str:
    normalized = prompt.lower().strip()
    title = incident.title if incident else "the requested investigation"
    severity = incident.severity if incident else "high"
    asset = incident.asset if incident else "the most exposed asset"
    actions = ", ".join(incident.recommended_actions) if incident else "isolate endpoint, disable account, start threat hunt"
    context_text = " ".join(context[:3]) if context else "No additional vector context was available."

    if "risk" in normalized or "7 day" in normalized or "trend" in normalized:
        return dedent(
            f"""
            Aegiphora sees elevated risk over the recent telemetry window, with pressure concentrated around identity abuse, endpoint execution, and follow-on movement.
            Supporting context: {context_text}
            If you want, ask for the specific incident, top assets, or remediation path next.
            """
        ).strip()

    if any(token in normalized for token in ["user", "identity", "login", "account"]):
        return dedent(
            f"""
            The highest-risk identity in the current reasoning context is tied to {title}.
            It affects {asset} and has indicators consistent with suspicious authentication or account misuse.
            Recommended next actions: {actions}.
            """
        ).strip()

    if any(token in normalized for token in ["remediation", "respond", "contain", "fix", "lateral movement"]):
        return dedent(
            f"""
            Recommended containment sequence: {actions}.
            These actions are prioritized because {title} shows {severity} severity signals and probable expansion beyond the initial foothold.
            Supporting context: {context_text}
            """
        ).strip()

    return dedent(
        f"""
        Aegiphora assessed {title} as a {severity} priority case affecting {asset}.
        The strongest signals combine identity abuse, endpoint execution, and anomalous network movement.
        Relevant context: {context_text}
        Recommended next actions: {actions}.
        Analyst request interpreted as: {prompt}
        """
    ).strip()


def _build_model():
    if ChatOpenAI and os.getenv("OPENAI_API_KEY"):
        return ChatOpenAI(model="gpt-4.1-mini", temperature=0.2)
    if ChatGoogleGenerativeAI and os.getenv("GEMINI_API_KEY"):
        return ChatGoogleGenerativeAI(model="gemini-2.0-flash", temperature=0.2)
    return None


async def answer_assistant_query(prompt: str, history: List[AssistantMessage], incident: Optional[IncidentRecord]) -> str:
    context = vector_adapter.search_context(prompt)
    model = _build_model()

    if not (model and ChatPromptTemplate and StrOutputParser):
        return _build_fallback_response(prompt, incident, context)

    conversation = "\n".join(f"{message.role}: {message.text}" for message in history[-6:])
    incident_brief = incident.model_dump_json(indent=2, by_alias=True) if incident else "No incident supplied."

    prompt_template = ChatPromptTemplate.from_messages(
        [
            (
                "system",
                "You are Aegiphora, an autonomous cyber defense copilot. Explain incidents clearly, ground answers in telemetry, and recommend safe remediation."
            ),
            (
                "human",
                "Prompt: {prompt}\nConversation:\n{conversation}\nIncident:\n{incident_brief}\nContext:\n{context}"
            ),
        ]
    )

    chain = prompt_template | model | StrOutputParser()
    return await chain.ainvoke(
        {
            "prompt": prompt,
            "conversation": conversation,
            "incident_brief": incident_brief,
            "context": "\n".join(context),
        }
    )


async def summarize_incident(incident: IncidentRecord) -> str:
    context = vector_adapter.search_context(incident.title)
    return (
        f"{incident.title} is a {incident.severity} incident affecting {incident.asset}. "
        f"The storyline combines {', '.join(incident.tactics)} with a risk score of {incident.risk_score}. "
        f"Key observations: {context[0]} {context[1]}"
    )


async def answer_risk_query(question: str, telemetry_window_days: int) -> str:
    context = vector_adapter.search_context(question)
    return (
        f"For the last {telemetry_window_days} days, Aegiphora observed steadily rising enterprise risk driven by identity abuse and lateral movement pressure. "
        f"Supporting telemetry: {context[0]} {context[2]}"
    )
