from pydantic import BaseModel, Field

class GenerateRequest(BaseModel):
    topic: str = Field(min_length=5, max_length=300)
    audience: str = Field(default="General readers", max_length=160)
    tone: str = Field(default="Professional and informative", max_length=100)
    length: str = Field(default="Medium (800–1200 words)", max_length=80)

class GenerateResponse(BaseModel):
    topic: str
    research: str
    strategy: str
    article: str
    editorial_review: str
    seo: str

    def to_markdown(self) -> str:
        return "\n\n".join([
            f"# ContentForge AI Report: {self.topic}",
            "## Research Findings", self.research,
            "## Content Strategy", self.strategy,
            "## Final Article", self.article,
            "## Editorial Review", self.editorial_review,
            "## SEO Package", self.seo,
        ])
