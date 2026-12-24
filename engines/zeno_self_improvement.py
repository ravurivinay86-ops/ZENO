from engines.self_improvement_engine import self_evaluation_engine
from engines.weakness_detection_engine import weakness_detection_engine
from engines.improvement_suggestion_engine import improvement_suggestion_engine
from engines.verification_engine import verification_engine
from engines.self_improvement_memory import self_improvement_memory


class ZENOSelfImprovement:

    def analyze(self, question, answer):
        evaluation = self_evaluation_engine.evaluate(question, answer)

        weaknesses = weakness_detection_engine.detect(evaluation)

        suggestions = improvement_suggestion_engine.generate(weaknesses)

        return {
            "engine": "ZENO Self-Improvement Engine",
            "version": "1.0",
            "evaluation": evaluation,
            "weakness_detection": weaknesses,
            "improvement_suggestions": suggestions,
            "memory_status": "not_updated",
            "verification_required": True
        }

    def verify_improvement(self, suggestion, weakness_report, evidence=""):
        return verification_engine.verify(
            suggestion,
            weakness_report,
            evidence
        )

    def retrieve_lessons(self, limit=10):
        return self_improvement_memory.retrieve_lessons(limit)


zeno_self_improvement = ZENOSelfImprovement()
