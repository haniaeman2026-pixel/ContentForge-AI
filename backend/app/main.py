
import os
import json
import asyncio
import queue
import threading

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse, StreamingResponse

from app.schemas import GenerateRequest, GenerateResponse
from app.services.crew_service import run_content_crew


load_dotenv()

app = FastAPI(
    title="ContentForge AI API",
    description="Five-agent AI research and content generation platform.",
    version="1.1.0",
)

origins = [
    os.getenv("FRONTEND_ORIGIN", "http://localhost:5173"),
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins + [
        "http://127.0.0.1:5173",
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "service": "ContentForge AI",
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "ContentForge AI API",
    }


@app.post("/api/generate", response_model=GenerateResponse)
def generate(request: GenerateRequest):
    if not os.getenv("GROQ_API_KEY"):
        raise HTTPException(
            status_code=503,
            detail="GROQ_API_KEY is not configured. Add it to backend/.env.",
        )

    try:
        result = run_content_crew(request)
        return GenerateResponse(
            topic=request.topic,
            **result,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Content generation failed: {exc}",
        ) from exc


@app.post("/api/generate/stream")
async def generate_stream(request: GenerateRequest):
    """
    Server-Sent Events endpoint.
    Streams actual CrewAI task lifecycle events to the frontend.
    """

    if not os.getenv("GROQ_API_KEY"):
        raise HTTPException(
            status_code=503,
            detail="GROQ_API_KEY is not configured. Add it to backend/.env.",
        )

    event_queue = queue.Queue()
    finished = object()

    def send_event(event):
        event_queue.put(event)

    def run_workflow():
        try:
            result = run_content_crew(
                request,
                on_event=send_event,
            )

            event_queue.put({
                "type": "generation_result",
                "data": {
                    "topic": request.topic,
                    **result,
                },
            })

        except Exception as exc:
            event_queue.put({
                "type": "workflow_error",
                "message": str(exc),
            })

        finally:
            event_queue.put(finished)

    threading.Thread(
        target=run_workflow,
        daemon=True,
    ).start()

    async def event_stream():
        while True:
            event = await asyncio.to_thread(event_queue.get)

            if event is finished:
                break

            yield f"data: {json.dumps(event, ensure_ascii=False)}\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@app.post("/api/export", response_class=PlainTextResponse)
def export_report(payload: GenerateResponse):
    return payload.to_markdown()

# Backend auto-deployment verification

# Verify automatic deployment
