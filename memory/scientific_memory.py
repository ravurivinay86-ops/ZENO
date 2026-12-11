import json
from pathlib import Path
from datetime import datetime, timezone
from uuid import uuid4


class ScientificMemory:

    def __init__(self, storage="data/scientific_memory"):
        self.storage = Path(storage)
        self.storage.mkdir(parents=True, exist_ok=True)

    def save_record(self, task_id, question, investigation,
                    hypotheses, experiments, verification, critic):

        record = {
            "task_id": task_id,
            "memory_type": "research",
            "question": question,
            "saved_at": datetime.now(timezone.utc).isoformat(),
            "investigation": investigation,
            "hypotheses": hypotheses,
            "experiments": experiments,
            "verification": verification,
            "critic": critic
        }

        path = self.storage / f"{task_id}.json"
        path.write_text(json.dumps(record, indent=4), encoding="utf-8")
        return path

    def save_conversation(self, question, answer, mode="chat"):
        task_id = "chat_" + str(uuid4())

        record = {
            "task_id": task_id,
            "memory_type": "conversation",
            "question": question,
            "answer": answer,
            "mode": mode,
            "saved_at": datetime.now(timezone.utc).isoformat()
        }

        path = self.storage / f"{task_id}.json"
        path.write_text(json.dumps(record, indent=4, ensure_ascii=False),
                        encoding="utf-8")
        return path

    def list_records(self):
        records = []

        for path in self.storage.glob("*.json"):
            if path.name == "semantic_embeddings.json":
                continue

            try:
                data = json.loads(path.read_text(encoding="utf-8"))

                if not isinstance(data, dict):
                    continue

                task_id = data.get("task_id")
                question = data.get("question")

                if not task_id or not question:
                    continue

                records.append({
                    "task_id": task_id,
                    "question": question,
                    "saved_at": data.get("saved_at"),
                    "memory_type": data.get("memory_type", "research")
                })

            except (json.JSONDecodeError, OSError):
                continue

        return records

    def search(self, keyword):
        keyword = keyword.lower().strip()

        if not keyword:
            return []

        matches = []

        for path in self.storage.glob("*.json"):
            if path.name == "semantic_embeddings.json":
                continue

            try:
                data = json.loads(path.read_text(encoding="utf-8"))
                if keyword in json.dumps(data).lower():
                    matches.append(data)
            except (json.JSONDecodeError, OSError):
                continue

        return matches
