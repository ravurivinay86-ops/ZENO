import json
from pathlib import Path
from datetime import datetime, timezone
from uuid import uuid4

from memory.scientific_memory import ScientificMemory


class SelfImprovementMemory:

    def __init__(self):
        self.memory = ScientificMemory()
        self.storage = self.memory.storage

    def save_verified_lesson(
        self, question, lesson, verification,
        evidence, reviewer
    ):
        if not isinstance(verification, dict):
            raise ValueError("Valid verification report required.")

        if verification.get("verified") is not True:
            raise ValueError("Unverified lessons cannot be stored.")

        if verification.get("review_status") != "approved":
            raise ValueError("Independent approval is required.")

        if not evidence or not evidence.strip():
            raise ValueError("Supporting evidence is required.")

        if not reviewer or not reviewer.strip():
            raise ValueError("Reviewer identification is required.")

        if not question or not question.strip():
            raise ValueError("Question cannot be empty.")

        if not lesson or not lesson.strip():
            raise ValueError("Lesson cannot be empty.")

        normalized = lesson.strip().lower()

        for record in self.memory.list_records():
            if record.get("memory_type") != "self_improvement":
                continue

            existing = self.storage / f"{record['task_id']}.json"

            try:
                data = json.loads(existing.read_text(encoding="utf-8"))
                if data.get("lesson", "").strip().lower() == normalized:
                    return {
                        "saved": False,
                        "status": "duplicate",
                        "task_id": record["task_id"]
                    }
            except (OSError, json.JSONDecodeError):
                continue

        task_id = "lesson_" + str(uuid4())

        record = {
            "task_id": task_id,
            "memory_type": "self_improvement",
            "question": question.strip(),
            "answer": lesson.strip(),
            "lesson": lesson.strip(),
            "evidence": evidence.strip(),
            "verification": verification,
            "reviewer": reviewer.strip(),
            "saved_at": datetime.now(timezone.utc).isoformat()
        }

        path = self.storage / f"{task_id}.json"
        path.write_text(
            json.dumps(record, indent=4, ensure_ascii=False),
            encoding="utf-8"
        )

        return {
            "saved": True,
            "status": "verified_lesson_stored",
            "task_id": task_id
        }

    def retrieve_lessons(self, limit=10):
        lessons = []

        for record in self.memory.list_records():
            if record.get("memory_type") != "self_improvement":
                continue

            path = self.storage / f"{record['task_id']}.json"

            try:
                data = json.loads(path.read_text(encoding="utf-8"))
                verification = data.get("verification", {})

                if (
                    verification.get("verified") is True
                    and verification.get("review_status") == "approved"
                ):
                    lessons.append(data)

            except (OSError, json.JSONDecodeError):
                continue

        lessons.sort(
            key=lambda item: item.get("saved_at", ""),
            reverse=True
        )

        return lessons[:max(0, limit)]


self_improvement_memory = SelfImprovementMemory()
