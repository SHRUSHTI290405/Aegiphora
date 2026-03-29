from typing import List, Literal, Optional

from pydantic import BaseModel, Field


class AssistantMessage(BaseModel):
    id: str
    role: Literal["user", "assistant"]
    text: str
    created_at: str = Field(alias="createdAt")


class TimelineItem(BaseModel):
    at: str
    event: str
    detail: str


class StoryNode(BaseModel):
    id: str
    label: str
    type: str
    risk: int


class StoryEdge(BaseModel):
    source: str
    target: str
    relation: str


class IncidentRecord(BaseModel):
    id: str
    title: str
    severity: str
    status: str
    asset: str
    owner: str
    source: str
    created_at: str = Field(alias="createdAt")
    risk_score: int = Field(alias="riskScore")
    tactics: List[str]
    summary: str
    description: str
    timeline: List[TimelineItem]
    recommended_actions: List[str] = Field(alias="recommendedActions")
    storyline: dict


class AssistantQueryRequest(BaseModel):
    prompt: str
    history: List[AssistantMessage] = Field(default_factory=list)
    incident: Optional[IncidentRecord] = None


class AssistantQueryResponse(BaseModel):
    answer: str


class IncidentSummaryRequest(BaseModel):
    incident: IncidentRecord


class RiskQueryRequest(BaseModel):
    question: str
    telemetry_window_days: int = Field(default=7, alias="telemetryWindowDays")
