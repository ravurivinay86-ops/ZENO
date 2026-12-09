import json
from pathlib import Path
from datetime import datetime, timezone


class ScientificMemory:

    def __init__(self, storage="data/scientific_memory"):
        self.storage = Path(storage)
        self.storage.mkdir(parents=True, exist_ok=True)

    def save_record(self, task_id, question, investigation,
                    hypotheses, experiments, verification, critic):

        record = {
            "task_id": task_id,
            "question": question,
            "saved_at": datetime.now(timezone.utc).isoformat(),
            "investigation": investigation,
            "hypotheses": hypotheses,
            "experiments": experiments,
            "verification": verification,
            "critic": critic
        }

        path = self.storage / f"{task_id}.json"
        path.write_text(
            json.dumps(record, indent=4),
            encoding="utf-8"
        )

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
                    "saved_at": data.get("saved_at")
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
            try:
                data = json.loads(path.read_text(encoding="utf-8"))
                searchable = json.dumps(data).lower()

                if keyword in searchable:
                    matches.append(data)

            except (json.JSONDecodeError, OSError):
                continue

        return matches

