
import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from llm import LLMConfigError, LLMUpstreamError, extract_requirements
from readiness import verify_and_build_response
from schemas import AnalyzeRequest, AnalyzeResponse

app = FastAPI(title="BriefReady API", version="1.0.0")

# Frontend URL will be configured later in Render
frontend_origin = os.getenv("FRONTEND_ORIGIN", "").rstrip("/")

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

if frontend_origin:
    allowed_origins.append(frontend_origin)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/api/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/analyze", response_model=AnalyzeResponse)
async def analyze_message(payload: AnalyzeRequest) -> AnalyzeResponse:
    message = payload.message.strip()

    if not message:
        raise HTTPException(
            status_code=400,
            detail="Please paste a client message before analyzing."
        )

    try:
        raw_items = await extract_requirements(message)

    except LLMConfigError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    except LLMUpstreamError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return verify_and_build_response(raw_items, message)
