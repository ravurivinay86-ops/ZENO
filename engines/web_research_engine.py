import os
from dotenv import load_dotenv
from serpapi import GoogleSearch

load_dotenv()

class WebResearchEngine:
    def search(self, query, limit=8):
        key = os.getenv("SERPAPI_KEY")
        if not key:
            raise RuntimeError("SERPAPI_KEY is missing from the ZENO .env file.")

        if not query or not query.strip():
            raise ValueError("Enter a research question.")

        params = {
            "engine": "google",
            "q": query.strip(),
            "api_key": key,
            "num": max(1, min(int(limit), 10))
        }

        data = GoogleSearch(params).get_dict()

        if data.get("error"):
            raise RuntimeError(data["error"])

        results = []
        for item in data.get("organic_results", []):
            results.append({
                "title": item.get("title", "Untitled"),
                "snippet": item.get("snippet", ""),
                "url": item.get("link", ""),
                "source": item.get("source", ""),
                "date": item.get("date"),
                "origin": "WEB"
            })

        return {
            "query": query,
            "source": "SERPAPI_GOOGLE",
            "count": len(results),
            "results": results
        }
