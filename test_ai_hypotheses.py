from engines.ai_hypothesis_engine import AIHypothesisEngine

def test_hypothesis_engine_import():
    assert AIHypothesisEngine is not None

if __name__ == "__main__":
    question = input("Enter research question: ").strip()
    engine = AIHypothesisEngine()
    print(engine.generate(question))
