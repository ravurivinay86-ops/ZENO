from engines.model_manager import ModelManager


class ZENOAI:
    def __init__(self, base_url="http://localhost:1234/v1"):
        self.manager = ModelManager(base_url)

    def check_connection(self):
        try:
            return self.manager.check_connection()
        except Exception as error:
            return {"error": str(error)}

    def chat(self, messages, role="reasoning",
             temperature=0.4, max_tokens=1500):
        return self.manager.chat(
            messages, role, temperature, max_tokens
        )

    def think(self, question):
        if not isinstance(question, str) or not question.strip():
            raise ValueError("Research question cannot be empty.")

        messages = [
            {
                "role": "system",
                "content": (
                    "You are ZENO, an experimental discovery intelligence. "
                    "Think critically, distinguish evidence from assumptions, "
                    "and never invent experimental results."
                )
            },
            {"role": "user", "content": question}
        ]

        return self.chat(
            messages, role="reasoning", max_tokens=1500
        )

    def think_code(self, question):
        if not isinstance(question, str) or not question.strip():
            raise ValueError("Coding question cannot be empty.")

        return self.chat([
            {
                "role": "system",
                "content": "You are ZENO's coding specialist. Give accurate, secure, practical code."
            },
            {"role": "user", "content": question}
        ], role="coding", max_tokens=2000)

    def analyze_image(self, message, image_base64, mime_type):
        return self.manager.chat_with_image(
            message,
            image_base64,
            mime_type
        )

    def embed(self, texts):
        return self.manager.embed(texts)
