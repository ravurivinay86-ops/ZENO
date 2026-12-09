from engines.ai_intelligence import ZENOAI

def test_ai_connection():
    ai = ZENOAI()
    result = ai.check_connection()
    assert result, "LM Studio connection failed"

if __name__ == "__main__":
    question = input("Ask ZENO AI a research question: ")
    print(ZENOAI().think(question))
