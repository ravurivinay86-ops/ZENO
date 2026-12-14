import base64
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from engines.ai_intelligence import ZENOAI
from engines.investigation_engine import InvestigationEngine
from engines.hypothesis_engine import HypothesisEngine
from engines.experiment_engine import ExperimentEngine
from engines.verification_engine import VerificationEngine
from engines.self_critic_engine import SelfCriticEngine

app = FastAPI(title="ZENO Research API", version="7.0")

frontend_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv("FRONTEND_URL", "").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        *frontend_origins,
    'https://zeno-pwdf.vercel.app'
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ResearchRequest(BaseModel):
    question: str

@app.get("/api/health")
def health():
    return {"status": "online", "system": "ZENO", "version": "7.0"}

from engines.research_orchestrator import ResearchOrchestrator

@app.post("/api/research")
def research(request: ResearchRequest):
    try:
        return ResearchOrchestrator().run(request.question)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))

from engines.agent_engine import ZENOAgent
from pydantic import Field

class ChatRequest(BaseModel):
    message: str
    mode: str = "chat"
    history: list[dict] = Field(default_factory=list)

@app.post("/api/chat")
def chat(request: ChatRequest):
    try:
        agent = ZENOAgent()
        return agent.respond(
            message=request.message,
            history=request.history,
            mode=request.mode
        )
    except ValueError as error:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail=str(error))
    except RuntimeError as error:
        from fastapi import HTTPException
        raise HTTPException(status_code=503, detail=str(error))
class ImageChatRequest(BaseModel):
    message: str
    image_base64: str
    mime_type: str


@app.post("/api/chat/image")
def chat_image(request: ImageChatRequest):
    try:
        message = request.message.strip()

        if not message:
            raise ValueError("Enter a question about the image.")

        if request.mime_type not in (
            "image/jpeg", "image/png", "image/webp"
        ):
            raise ValueError("Only JPG, PNG and WEBP images are supported.")

        if len(request.image_base64) > 12_000_000:
            raise ValueError("Image is too large. Maximum size is 8 MB.")

        image_data = base64.b64decode(
            request.image_base64,
            validate=True
        )

        if len(image_data) > 8 * 1024 * 1024:
            raise ValueError("Image is too large. Maximum size is 8 MB.")

        signatures = {
            "image/jpeg": image_data.startswith(b"\xff\xd8\xff"),
            "image/png": image_data.startswith(b"\x89PNG\r\n\x1a\n"),
            "image/webp": (
                len(image_data) >= 12
                and image_data[:4] == b"RIFF"
                and image_data[8:12] == b"WEBP"
            )
        }

        if not signatures[request.mime_type]:
            raise ValueError("Image content does not match its file format.")

        ai = ZENOAI()

        answer = ai.analyze_image(
            message,
            request.image_base64,
            request.mime_type
        )

        return {
            "response": answer,
            "model": (
                f"Gemini / {ai.manager.gemini_model}"
                if ai.manager.provider == "gemini"
                else "LM Studio / Qwen3-VL"
            ),
            "mode": "image"
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except RuntimeError as error:
        raise HTTPException(status_code=503, detail=str(error))
# ZENO 3099 - Neural Intelligence API
from pydantic import BaseModel as NeuralBaseModel
from fastapi import HTTPException as NeuralHTTPException
from engines.neural_core import NeuralIntelligenceCore

class NeuralRequest(NeuralBaseModel):
    objective: str
    context: str = ""

@app.post("/api/neural/think")
def neural_think(request: NeuralRequest):
    try:
        core = NeuralIntelligenceCore()
        return core.process(request.objective, request.context)
    except ValueError as error:
        raise NeuralHTTPException(status_code=400, detail=str(error))
    except Exception as error:
        raise NeuralHTTPException(status_code=503, detail=str(error))

# ZENO QUANTUM INTELLIGENCE
from engines.quantum_engine import QuantumEngine

class QuantumRequest(BaseModel):
    bits: int = 256
    eve: bool = False

@app.post("/api/quantum/bb84")
def quantum_bb84(request: QuantumRequest):
    try:
        return QuantumEngine().simulate_bb84(
            bits=request.bits,
            eve=request.eve
        )
    except ValueError as error:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail=str(error))

# ZENO SCIENTIFIC MEMORY API
from pathlib import Path
import json
import re

from memory.scientific_memory import ScientificMemory
from memory.memory_recall import MemoryRecall


@app.get("/api/memory")
def list_memory(q: str = ""):
    try:
        memory = ScientificMemory()
        records = memory.list_records()

        if q.strip():
            term = q.strip().lower()
            filtered = []

            for record in records:
                task_id = record.get("task_id")
                if not task_id:
                    continue

                path = memory.storage / f"{task_id}.json"

                try:
                    content = path.read_text(encoding="utf-8").lower()
                    if term in content:
                        filtered.append(record)
                except OSError:
                    continue

            records = filtered

        records.sort(
            key=lambda r: r.get("saved_at") or "",
            reverse=True
        )

        return {
            "count": len(records),
            "records": records
        }

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@app.get("/api/memory/stats")
def memory_stats():
    try:
        memory = ScientificMemory()
        records = memory.list_records()

        return {
            "total_records": len(records),
            "latest_saved": max(
                (r.get("saved_at") for r in records if r.get("saved_at")),
                default=None
            )
        }

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@app.get("/api/memory/related")
def related_memory(q: str):
    try:
        results = MemoryRecall().recall(q, limit=10)

        return {
            "query": q,
            "count": len(results),
            "results": results
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    except Exception as error:
        raise HTTPException(status_code=503, detail=str(error))


@app.get("/api/memory/latest")
def latest_memory():
    records = list_memory()["records"]

    if not records:
        raise HTTPException(
            status_code=404,
            detail="No saved research records."
        )

    return get_memory_record(records[0]["task_id"])


@app.get("/api/memory/{task_id}")
def get_memory_record(task_id: str):
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,80}", task_id):
        raise HTTPException(status_code=400, detail="Invalid task ID.")

    memory = ScientificMemory()
    path = memory.storage / f"{task_id}.json"

    if not path.is_file():
        raise HTTPException(status_code=404, detail="Research record not found.")

    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError):
        raise HTTPException(
            status_code=500,
            detail="Could not read research record."
        )


@app.delete("/api/memory/{task_id}")
def delete_memory_record(task_id: str):
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,80}", task_id):
        raise HTTPException(status_code=400, detail="Invalid task ID.")

    memory = ScientificMemory()
    path = memory.storage / f"{task_id}.json"

    if not path.is_file():
        raise HTTPException(status_code=404, detail="Research record not found.")

    try:
        path.unlink()

        # Remove the deleted record's cached embedding.
        index_path = memory.storage / "semantic_embeddings.json"

        if index_path.is_file():
            try:
                index = json.loads(index_path.read_text(encoding="utf-8"))
                if isinstance(index, dict) and task_id in index:
                    del index[task_id]
                    index_path.write_text(
                        json.dumps(index, indent=2),
                        encoding="utf-8"
                    )
            except (json.JSONDecodeError, OSError):
                pass

        return {
            "deleted": True,
            "task_id": task_id
        }

    except OSError as error:
        raise HTTPException(status_code=500, detail=str(error))
# ZENO EXPERIMENT SIMULATOR API

from engines.experiment_engine import ExperimentEngine


class SimulationRequest(BaseModel):
    seed: int = 42
    baseline_count: int = 100
    changed_count: int = 20
    change_strength: float = 1.0


@app.post("/api/experiments/simulate")
def simulate_experiment(request: SimulationRequest):
    try:
        return ExperimentEngine().run_simulation(
            seed=request.seed,
            baseline_count=request.baseline_count,
            changed_count=request.changed_count,
            change_strength=request.change_strength
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
# ZENO HYBRID RESEARCH SEARCH
from engines.web_research_engine import WebResearchEngine
from pydantic import BaseModel as WebSearchBaseModel

class WebSearchRequest(WebSearchBaseModel):
    query: str
    limit: int = 8

@app.post("/api/research/search")
def hybrid_research_search(request: WebSearchRequest):
    query = request.query.strip()
    if not query:
        raise HTTPException(status_code=400, detail="Enter a research query.")

    try:
        web_data = WebResearchEngine().search(query, request.limit)
        memory_data = MemoryRecall().recall(query, limit=8)

        return {
            "query": query,
            "web": web_data,
            "memory": {
                "source": "ZENO_SCIENTIFIC_MEMORY",
                "count": len(memory_data),
                "results": memory_data
            }
        }
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    except RuntimeError as error:
        raise HTTPException(status_code=502, detail=str(error))
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))
from engines.image_engine import ImageEngine

class ImageGenerateRequest(BaseModel):
    prompt: str
    aspect_ratio: str = "1:1"

@app.post("/api/generate-image")
def generate_image(request: ImageGenerateRequest):
    try:
        engine = ImageEngine()
        return engine.generate(
            request.prompt,
            request.aspect_ratio
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    except RuntimeError as error:
        raise HTTPException(status_code=503, detail=str(error))

