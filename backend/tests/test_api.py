from fastapi.testclient import TestClient
from app.main import app
import app.main as main_module

client = TestClient(app)

def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_generate_rejects_short_topic():
    response = client.post("/api/generate", json={"topic": "AI"})
    assert response.status_code == 422

def test_generate_returns_pipeline_result(monkeypatch):
    monkeypatch.setattr(main_module.os, "getenv", lambda key, default=None: "test-key" if key == "GROQ_API_KEY" else default)
    monkeypatch.setattr(main_module, "run_content_crew", lambda request: {
        "research": "Research", "strategy": "Outline", "article": "Article",
        "editorial_review": "Reviewed", "seo": "SEO"
    })
    response = client.post("/api/generate", json={"topic": "Artificial intelligence in healthcare"})
    assert response.status_code == 200
    assert response.json()["article"] == "Article"

def test_export_report():
    payload = {
        "topic": "AI in healthcare", "research": "Findings", "strategy": "Outline",
        "article": "Article body", "editorial_review": "QA", "seo": "Metadata"
    }
    response = client.post("/api/export", json=payload)
    assert response.status_code == 200
    assert "# ContentForge AI Report" in response.text
