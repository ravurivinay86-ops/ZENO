import re


class SelfEvaluationEngine:
    def evaluate(self, question: str, answer: str) -> dict:
        question = (question or "").strip()
        answer = (answer or "").strip()

        issues = []
        checks = {}

        if not question:
            issues.append("Missing user question")
        if not answer:
            issues.append("Empty AI response")

        words = answer.split()
        question_words = {
            word.lower() for word in re.findall(r"\b\w+\b", question)
            if len(word) > 2
        }
        answer_words = {
            word.lower() for word in re.findall(r"\b\w+\b", answer)
        }

        relevance = (
            round(100 * len(question_words & answer_words) /
                  len(question_words))
            if question_words else 0
        )
        checks["relevance"] = relevance

        completeness = 100
        if len(words) < 10:
            completeness = 40
            issues.append("Response may be incomplete")
        elif len(words) < 25:
            completeness = 70
        checks["completeness"] = completeness

        clarity = 100
        if answer and not re.search(r"[.!?]", answer):
            clarity -= 30
            issues.append("Missing sentence punctuation")
        if len(words) > 0 and len(words) < 5:
            clarity -= 20
        checks["clarity"] = max(0, clarity)

        logic = 100
        contradictions = [
            ("always", "never"),
            ("true", "false"),
            ("possible", "impossible")
        ]
        for first, second in contradictions:
            if first in answer.lower() and second in answer.lower():
                logic -= 15
                issues.append(
                    f"Potential contradiction: {first}/{second}"
                )
        checks["logical_consistency"] = max(0, logic)

        checks["factual_verification"] = "not_verified"

        score = round(
            relevance * 0.25 +
            completeness * 0.25 +
            clarity * 0.20 +
            logic * 0.30
        )

        if not question or not answer:
            score = 0

        return {
            "engine": "ZENO Self-Evaluation Engine",
            "version": "2.0",
            "score": score,
            "status": "needs_review" if issues else "passed_initial_checks",
            "dimensions": checks,
            "issues": issues,
            "question_length": len(question),
            "answer_length": len(answer),
            "verified": False
        }


self_evaluation_engine = SelfEvaluationEngine()
