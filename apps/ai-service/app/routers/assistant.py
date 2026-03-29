from fastapi import APIRouter

from app.models.schemas import (
    AssistantQueryRequest,
    AssistantQueryResponse,
    IncidentSummaryRequest,
    RiskQueryRequest,
)
from app.services.llm import answer_assistant_query, answer_risk_query, summarize_incident

router = APIRouter(prefix="/v1", tags=["assistant"])


@router.get("/health")
async def health() -> dict:
    return {"status": "ok", "service": "ai-service"}


@router.post("/assistant/query", response_model=AssistantQueryResponse)
async def assistant_query(payload: AssistantQueryRequest) -> AssistantQueryResponse:
    answer = await answer_assistant_query(payload.prompt, payload.history, payload.incident)
    return AssistantQueryResponse(answer=answer)


@router.post("/incidents/summarize", response_model=AssistantQueryResponse)
async def incident_summarize(payload: IncidentSummaryRequest) -> AssistantQueryResponse:
    answer = await summarize_incident(payload.incident)
    return AssistantQueryResponse(answer=answer)


@router.post("/analytics/risk-query", response_model=AssistantQueryResponse)
async def risk_query(payload: RiskQueryRequest) -> AssistantQueryResponse:
    answer = await answer_risk_query(payload.question, payload.telemetry_window_days)
    return AssistantQueryResponse(answer=answer)

