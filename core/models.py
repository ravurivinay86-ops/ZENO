from dataclasses import dataclass, field
from datetime import datetime, timezone
from enum import Enum
from uuid import uuid4

class ResearchStatus(Enum):
    CREATED = "created"
    INVESTIGATING = "investigating"
    EXPERIMENTING = "experimenting"
    VERIFYING = "verifying"
    COMPLETED = "completed"
    FAILED = "failed"

class EvidenceStatus(Enum):
    KNOWN = "known"
    ASSUMED = "assumed"
    TESTED = "tested"
    SUPPORTED = "supported"
    UNKNOWN = "unknown"

@dataclass
class ResearchTask:
    question: str
    task_id: str = field(default_factory=lambda: str(uuid4()))
    status: ResearchStatus = ResearchStatus.CREATED
    created_at: str = field(
        default_factory=lambda: datetime.now(timezone.utc).isoformat()
    )
    hypotheses: list = field(default_factory=list)
    experiments: list = field(default_factory=list)
    findings: list = field(default_factory=list)
    assumptions: list = field(default_factory=list)

    def to_dict(self):
        return {
            "task_id": self.task_id,
            "question": self.question,
            "status": self.status.value,
            "created_at": self.created_at,
            "hypotheses": self.hypotheses,
            "experiments": self.experiments,
            "findings": self.findings,
            "assumptions": self.assumptions
        }
