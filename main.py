from pathlib import Path
import json

from core.zeno_core import ZENOCore
from engines.investigation_engine import InvestigationEngine
from engines.hypothesis_engine import HypothesisEngine
from engines.experiment_engine import ExperimentEngine
from engines.verification_engine import VerificationEngine
from engines.self_critic_engine import SelfCriticEngine
from memory.scientific_memory import ScientificMemory
from memory.memory_recall import MemoryRecall
from memory.research_comparator import ResearchComparator
from engines.ai_intelligence import ZENOAI


def save_json(folder, task_id, data):
    path = Path("data") / folder / f"{task_id}.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=4), encoding="utf-8")
    return path


def main():
    question = input("Enter your research question: ").strip()
    if not question:
        print("Please enter a research question.")
        return

    print("\n========== ZENO MEMORY RECALL ==========")
    previous = MemoryRecall().recall(question)

    if previous:
        print("Related previous investigations:")
        for item in previous:
            print("\nPrevious question:", item["question"])
            print("Keyword overlap:", item["similarity_score"])
            print("Previous verification:", item["verification"])
    else:
        print("No related previous investigations found.")


    core = ZENOCore()
    task = core.create_research_task(question)
    task_data = task.to_dict()
    task_id = next(
        (str(v) for k, v in task_data.items()
         if k.lower() in ("id", "task_id", "research_id", "uuid")),
        None
    )
    if not task_id:
        import uuid
        task_id = str(uuid.uuid4())

    print("\n========== ZENO AI RESEARCH ANALYSIS ==========")
    ai_analysis = ZENOAI().think(
        "Analyze this research question critically. Explain its "
        "research domain, key variables, assumptions, possible "
        "challenges, and useful experimental approaches. "
        "Do not invent evidence or claim discoveries.\n\n"
        + "Research question: " + question
    )
    print(ai_analysis)

    engine = InvestigationEngine()
    domain = engine.identify_domain(question)
    investigation = engine.investigate(question)
    hypotheses = HypothesisEngine().generate(question)
    comparison = ResearchComparator().compare(hypotheses, question)
    print("\n========== RESEARCH COMPARISON ==========")
    print(json.dumps(comparison, indent=4))


    experiment_engine = ExperimentEngine()
    run_one = experiment_engine.run(hypotheses, seed=42)
    run_two = experiment_engine.run(hypotheses, seed=123)

    verification = VerificationEngine().verify(run_one, run_two)

    combined_experiments = {
        "results": (
            run_one.get("results", [])
            + run_two.get("results", [])
        ),
        "experiment_results": (
            run_one.get("results", [])
            + run_two.get("results", [])
        ),
        "data_type": "SYNTHETIC"
    }

    critic = SelfCriticEngine().review(
        hypotheses,
        verification,
        combined_experiments,
        investigation
    )

    save_json("investigations", task_id, investigation)
    save_json("hypotheses", task_id, {"hypotheses": hypotheses})
    save_json("experiments", task_id, combined_experiments)
    save_json("verification", task_id, verification)
    critic_path = save_json("critic_reviews", task_id, critic)
    ai_path = save_json("ai_analysis", task_id, {"research_question": question, "analysis": ai_analysis})

    memory = ScientificMemory()
    memory_path = memory.save_record(
        task_id, question, investigation, hypotheses,
        combined_experiments, verification, critic
    )
    print("Scientific memory saved:", memory_path)
    print("Total stored investigations:", len(memory.list_records()))

    print("\n========== ZENO SELF-CRITIC ==========")
    print("Research ID:", task_id)
    print("Question:", question)

    for review in critic["reviews"]:
        print("\nHypothesis:", review["hypothesis"])
        print("Verification:", review["verification_status"])
        print("Critical review:", review["critical_conclusion"])
        for issue in review["issues"]:
            print("Issue:", issue)

    print("\nFINAL REVIEW:")
    print(critic["overall_conclusion"])
    print("\nSaved report:", critic_path)


if __name__ == "__main__":
    main()
