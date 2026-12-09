from core.zeno_core import ZENOCore
from core.models import ResearchStatus
from engines.investigation_engine import InvestigationEngine
from engines.hypothesis_engine import HypothesisEngine
from engines.experiment_engine import ExperimentEngine
from engines.verification_engine import VerificationEngine
from engines.self_critic_engine import SelfCriticEngine
from engines.ai_intelligence import ZENOAI
from engines.ai_hypothesis_engine import AIHypothesisEngine
from memory.scientific_memory import ScientificMemory
from memory.memory_recall import MemoryRecall
from memory.research_comparator import ResearchComparator


class ResearchOrchestrator:

    def run(self, question):
        if not isinstance(question, str) or not question.strip():
            raise ValueError("Research question cannot be empty.")

        question = question.strip()
        core = ZENOCore()
        task = core.create_research_task(question)
        task_id = task.task_id

        previous = []
        try:
            previous = MemoryRecall().recall(question, limit=3) or []
        except Exception:
            pass

        core.update_status(task_id, ResearchStatus.INVESTIGATING)
        investigation = InvestigationEngine().investigate(question)
        hypothesis_source = "AI"
        try:
            hypotheses = AIHypothesisEngine().generate(question, count=3)
        except Exception as exc:
            print(f"AI hypothesis generation unavailable: {exc}")
            hypotheses = HypothesisEngine().generate(question)
            hypothesis_source = "RULE_BASED_FALLBACK"
        comparison = ResearchComparator().compare(hypotheses, question)

        core.update_status(task_id, ResearchStatus.EXPERIMENTING)
        engine = ExperimentEngine()
        run_one = engine.run(hypotheses, seed=42)
        run_two = engine.run(hypotheses, seed=123)

        combined = {
            "results": run_one["results"] + run_two["results"],
            "runs": [run_one, run_two],
            "data_type": "SYNTHETIC"
        }

        core.update_status(task_id, ResearchStatus.VERIFYING)
        verification = VerificationEngine().verify(run_one, run_two)

        critic = SelfCriticEngine().review(
            hypotheses, verification, combined, investigation
        )

        try:
            ai_analysis = ZENOAI().think(
                "Critically analyze this research question. "
                "Identify assumptions, variables and limitations. "
                "Do not claim unperformed experiments or invent evidence.\n"
                "Question: " + question
            )
            ai_status = "COMPLETED"
        except Exception as exc:
            ai_analysis = "AI analysis unavailable: " + str(exc)
            ai_status = "UNAVAILABLE"

        task.hypotheses = hypotheses
        task.experiments = combined["results"]
        task.findings = verification["verification_results"]

        core.update_status(task_id, ResearchStatus.COMPLETED)

        memory_saved = False
        memory_path = None
        try:
            memory_path = str(ScientificMemory().save_record(
                task_id, question, investigation, hypotheses,
                combined, verification, critic
            ))
            memory_saved = True
        except Exception as exc:
            memory_error = str(exc)

        response = {
            "task_id": task_id,
            "task_status": task.status.value,
            "question": question,
            "investigation": investigation,
            "hypotheses": hypotheses,
            "hypothesis_source": hypothesis_source,
            "experiments": combined,
            "verification": verification,
            "critic": critic,
            "comparison": comparison,
            "memory_recall": {
                "count": len(previous),
                "matches": previous
            },
            "scientific_memory": {
                "saved": memory_saved,
                "path": memory_path
            },
            "ai_analysis": ai_analysis,
            "ai_analysis_status": ai_status,
            "data_type": "SYNTHETIC",
            "evidence_status": "SYNTHETIC_ONLY"
        }

        if not memory_saved:
            response["scientific_memory"]["error"] = memory_error

        return response
