import json
import re
import math
from pathlib import Path

from engines.model_manager import ModelManager


class MemoryRecall:

    def __init__(self, storage="data/scientific_memory"):
        self.storage = Path(storage)
        self.storage.mkdir(parents=True, exist_ok=True)
        self.index_path = self.storage / "semantic_embeddings.json"
        self.manager = ModelManager()

    def _load_index(self):
        try:
            data = json.loads(self.index_path.read_text(encoding="utf-8"))
            return data if isinstance(data, dict) else {}
        except (OSError, json.JSONDecodeError):
            return {}

    def _save_index(self, index):
        self.index_path.write_text(
            json.dumps(index),
            encoding="utf-8"
        )

    @staticmethod
    def _cosine(a, b):
        if not a or not b or len(a) != len(b):
            return 0.0

        dot = sum(x * y for x, y in zip(a, b))
        norm_a = math.sqrt(sum(x * x for x in a))
        norm_b = math.sqrt(sum(y * y for y in b))

        if not norm_a or not norm_b:
            return 0.0

        return dot / (norm_a * norm_b)

    @staticmethod
    def _keywords(text):
        ignored = {
            "the", "is", "are", "can", "does", "how", "what",
            "why", "and", "for", "with", "from", "that", "this",
            "into", "using", "identify", "investigate"
        }
        return set(re.findall(r"[a-zA-Z0-9]+", text.lower())) - ignored

    @staticmethod
    def _memory_context(record):
        fields = (
            "memory_type", "question", "answer", "investigation",
            "hypotheses", "verification", "critic", "experiments"
        )
        compact = {key: record[key] for key in fields if key in record}

        try:
            return json.dumps(compact, ensure_ascii=False, default=str)[:3500]
        except Exception:
            return str(record.get("question", ""))[:1000]

    def recall(self, question, limit=3):
        if not isinstance(question, str) or not question.strip():
            raise ValueError("Memory search question cannot be empty.")

        question = question.strip()
        index = self._load_index()
        records = []

        for path in self.storage.glob("*.json"):
            if path.name == self.index_path.name:
                continue

            try:
                record = json.loads(path.read_text(encoding="utf-8"))
                if not isinstance(record, dict):
                    continue

                old_question = record.get("question", "")
                if not isinstance(old_question, str) or not old_question.strip():
                    continue

                records.append((path.stem, record, old_question))
            except (OSError, json.JSONDecodeError):
                continue

        query_vector = None
        semantic_available = False

        try:
            missing = [
                (key, old_question)
                for key, record, old_question in records
                if key not in index
            ]

            texts = [question] + [item[1] for item in missing]
            vectors = self.manager.embed(texts)

            if len(vectors) != len(texts):
                raise RuntimeError("Embedding response count mismatch.")

            query_vector = vectors[0]
            semantic_available = True

            for (key, _), vector in zip(missing, vectors[1:]):
                index[key] = vector

            self._save_index(index)

        except Exception:
            semantic_available = False

        query_words = self._keywords(question)
        matches = []

        for key, record, old_question in records:
            common = query_words & self._keywords(old_question)

            semantic_score = 0.0
            if semantic_available and key in index:
                semantic_score = self._cosine(query_vector, index[key])

            if common or semantic_score >= 0.25:
                verification_data = record.get("verification", {})
                if not isinstance(verification_data, dict):
                    verification_data = {}

                matches.append({
                    "task_id": record.get("task_id"),
                    "question": old_question,
                    "memory_type": record.get("memory_type", "research"),
                    "similarity_score": len(common),
                    "semantic_similarity": round(semantic_score, 4),
                    "similarity_method": (
                        "semantic_and_keyword" if semantic_available
                        else "keyword_fallback"
                    ),
                    "memory_context": self._memory_context(record),
                    "verification": [
                        {
                            "hypothesis_id": item.get("hypothesis_id"),
                            "status": item.get("verification_status")
                        }
                        for item in verification_data.get(
                            "verification_results", []
                        )
                        if isinstance(item, dict)
                    ]
                })

        matches.sort(
            key=lambda item: (
                item["semantic_similarity"],
                item["similarity_score"]
            ),
            reverse=True
        )

        return matches[:max(0, limit)]
