
import os
import re
from crewai import Agent, Task, Crew, Process, LLM
from crewai_tools import SerperDevTool

from app.schemas import GenerateRequest


AGENT_NAMES = [
    "Research Analyst",
    "Content Strategist",
    "Content Writer",
    "Editor & Fact-Checker",
    "SEO Specialist",
]


def _output(task):
    """Safely extract CrewAI task output."""
    value = getattr(task, "raw", None)
    return str(value if value is not None else task)


def _split_editorial_output(content):
    """Separate final article and editorial QA from the editor response."""
    match = re.search(
        r"##\s*Editorial QA\s*(.*)",
        content,
        flags=re.IGNORECASE | re.DOTALL,
    )

    if not match:
        return content, "Editorial QA was not returned separately."

    article = content[:match.start()].strip()
    review = match.group(1).strip()

    article = re.sub(
        r"^##\s*Final Article\s*",
        "",
        article,
        flags=re.IGNORECASE,
    ).strip()

    return article, review


def run_content_crew(request: GenerateRequest, on_event=None) -> dict:
    """
    Run ContentForge's five-agent sequential CrewAI workflow.

    Emits lifecycle events for the frontend SSE dashboard.
    Uses concise task contexts to reduce Groq token consumption.
    """

    active_agent = {"index": 0}

    def emit(event_type, **payload):
        if on_event:
            try:
                on_event({
                    "type": event_type,
                    **payload,
                })
            except Exception:
                pass

    # --------------------------------------------------
    # API CONFIGURATION
    # --------------------------------------------------

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise RuntimeError(
            "GROQ_API_KEY is missing. Configure backend/.env."
        )

    model = os.getenv(
        "GROQ_MODEL",
        "openai/gpt-oss-20b"
    )

    # Keep model output controlled to reduce TPM consumption.
    llm = LLM(
        model=f"groq/{model}",
        api_key=api_key,
        temperature=0.2,
        max_tokens=1600,
    )

    # --------------------------------------------------
    # RESEARCH TOOL
    # --------------------------------------------------

    research_tools = []

    serper_key = os.getenv("SERPER_API_KEY")

    if serper_key:
        research_tools = [
            SerperDevTool(api_key=serper_key)
        ]

    # --------------------------------------------------
    # AGENT 1: RESEARCH ANALYST
    # --------------------------------------------------

    researcher = Agent(
        role="Research Analyst",
        goal=(
            "Research the requested topic and provide concise, "
            "relevant findings supported by available evidence."
        ),
        backstory=(
            "You are a professional research analyst. "
            "Prefer reliable sources and distinguish verified "
            "information from assumptions. Never fabricate URLs, "
            "statistics, or citations."
        ),
        llm=llm,
        tools=research_tools,
        verbose=False,
        allow_delegation=False,
        max_iter=3,
    )

    # --------------------------------------------------
    # AGENT 2: CONTENT STRATEGIST
    # --------------------------------------------------

    strategist = Agent(
        role="Content Strategist",
        goal=(
            "Create a focused editorial strategy and "
            "logical article outline."
        ),
        backstory=(
            "You are an experienced content strategist. "
            "You understand audience needs, editorial angles, "
            "search intent, and structured storytelling."
        ),
        llm=llm,
        verbose=False,
        allow_delegation=False,
        max_iter=2,
    )

    # --------------------------------------------------
    # AGENT 3: CONTENT WRITER
    # --------------------------------------------------

    writer = Agent(
        role="Content Writer",
        goal=(
            "Write an informative, engaging, well-structured "
            "article using the supplied research and strategy."
        ),
        backstory=(
            "You are a professional editorial writer. "
            "You write naturally, avoid repetition, and never "
            "invent statistics or unsupported claims."
        ),
        llm=llm,
        verbose=False,
        allow_delegation=False,
        max_iter=2,
    )

    # --------------------------------------------------
    # AGENT 4: EDITOR & FACT-CHECKER
    # --------------------------------------------------

    editor = Agent(
        role="Editor & Fact-Checker",
        goal=(
            "Improve article quality, clarity, grammar, "
            "consistency, and factual reliability."
        ),
        backstory=(
            "You are a senior editor and fact-checker. "
            "Check claims against the supplied research. "
            "Clearly flag claims that need verification. "
            "Never invent evidence or sources."
        ),
        llm=llm,
        verbose=False,
        allow_delegation=False,
        max_iter=2,
    )

    # --------------------------------------------------
    # AGENT 5: SEO SPECIALIST
    # --------------------------------------------------

    seo_agent = Agent(
        role="SEO Specialist",
        goal=(
            "Create concise, search-friendly metadata "
            "for the final article."
        ),
        backstory=(
            "You are an SEO content specialist. "
            "You understand search intent, keyword relevance, "
            "metadata, and readable headings."
        ),
        llm=llm,
        verbose=False,
        allow_delegation=False,
        max_iter=2,
    )

    # --------------------------------------------------
    # REQUEST CONTEXT
    # --------------------------------------------------

    topic_context = (
        f"Topic: {request.topic}\n"
        f"Audience: {request.audience}\n"
        f"Tone: {request.tone}\n"
        f"Length: {request.length}\n"
    )

    # --------------------------------------------------
    # AGENT LIFECYCLE EVENTS
    # --------------------------------------------------

    def task_finished(index):
        emit(
            "agent_completed",
            agent=AGENT_NAMES[index],
            agent_index=index,
            progress=int(
                ((index + 1) / len(AGENT_NAMES)) * 100
            ),
            message=f"{AGENT_NAMES[index]} completed its task.",
        )

        next_index = index + 1

        if next_index < len(AGENT_NAMES):
            active_agent["index"] = next_index

            emit(
                "agent_started",
                agent=AGENT_NAMES[next_index],
                agent_index=next_index,
                progress=int(
                    (index / len(AGENT_NAMES)) * 100
                ),
                message=f"{AGENT_NAMES[next_index]} is now working.",
            )

    # --------------------------------------------------
    # TASK 1: RESEARCH
    # --------------------------------------------------

    research_task = Task(
        description=(
            f"{topic_context}\n"
            "Research the topic and provide:\n"
            "1. A short executive summary.\n"
            "2. Five important findings.\n"
            "3. Important context and balanced perspectives.\n"
            "4. Source URLs when genuinely available.\n"
            "5. Claims that require further verification.\n\n"
            "Keep the research brief concise and avoid repetition."
        ),
        expected_output=(
            "A concise research brief with key findings, "
            "available source URLs, and verification notes."
        ),
        agent=researcher,
        callback=lambda output: task_finished(0),
    )

    # --------------------------------------------------
    # TASK 2: CONTENT STRATEGY
    # --------------------------------------------------

    strategy_task = Task(
        description=(
            f"{topic_context}\n"
            "Use the research brief to create:\n"
            "1. Article objective.\n"
            "2. Target reader needs.\n"
            "3. Central editorial angle.\n"
            "4. H1 and H2 article outline.\n"
            "5. Key points to cover.\n\n"
            "Keep the strategy focused and concise."
        ),
        expected_output=(
            "A concise editorial strategy with a structured "
            "article outline."
        ),
        agent=strategist,
        context=[research_task],
        callback=lambda output: task_finished(1),
    )

    # --------------------------------------------------
    # TASK 3: ARTICLE WRITING
    # --------------------------------------------------

    writing_task = Task(
        description=(
            f"{topic_context}\n"
            "Write the complete article using the supplied "
            "research and editorial strategy.\n\n"
            "Requirements:\n"
            "- Strong introduction.\n"
            "- Clear Markdown headings.\n"
            "- Useful explanations and examples.\n"
            "- Logical paragraph flow.\n"
            "- Informative conclusion.\n"
            "- No fabricated statistics or citations.\n"
            "- Avoid unnecessary repetition.\n\n"
            "Respect the requested article length as closely "
            "as the available output budget allows."
        ),
        expected_output=(
            "A complete, structured article in Markdown."
        ),
        agent=writer,
        context=[research_task, strategy_task],
        callback=lambda output: task_finished(2),
    )

    # --------------------------------------------------
    # TASK 4: EDITING AND FACT-CHECKING
    # --------------------------------------------------

    editing_task = Task(
        description=(
            "Review the supplied research and written article.\n\n"
            "Improve grammar, clarity, readability, consistency, "
            "and factual support.\n\n"
            "Return your response in exactly this structure:\n\n"
            "## Final Article\n"
            "The complete corrected article in Markdown.\n\n"
            "## Editorial QA\n"
            "- Brief quality review.\n"
            "- Unsupported claims, if any.\n"
            "- Claims requiring independent verification.\n\n"
            "Do not repeat the entire research brief. "
            "Do not invent sources or evidence."
        ),
        expected_output=(
            "The corrected final article followed by a concise "
            "Editorial QA section."
        ),
        agent=editor,

        # Important: Do not pass the strategy output again.
        # This keeps the editor's input context smaller.
        context=[research_task, writing_task],

        callback=lambda output: task_finished(3),
    )

    # --------------------------------------------------
    # TASK 5: SEO
    # --------------------------------------------------

    seo_task = Task(
        description=(
            "Create an SEO package for the final edited article.\n\n"
            "Include:\n"
            "1. SEO title.\n"
            "2. Meta description.\n"
            "3. Primary keyword.\n"
            "4. Five related keywords.\n"
            "5. Search intent.\n"
            "6. Three suggested headings.\n\n"
            "Keep every item concise and relevant. "
            "Avoid keyword stuffing."
        ),
        expected_output=(
            "A structured SEO package with metadata, "
            "keywords, search intent, and suggested headings."
        ),
        agent=seo_agent,

        # SEO only needs the final article.
        context=[editing_task],

        callback=lambda output: task_finished(4),
    )

    # --------------------------------------------------
    # CREW ORCHESTRATION
    # --------------------------------------------------

    tasks = [
        research_task,
        strategy_task,
        writing_task,
        editing_task,
        seo_task,
    ]

    crew = Crew(
        agents=[
            researcher,
            strategist,
            writer,
            editor,
            seo_agent,
        ],
        tasks=tasks,
        process=Process.sequential,
        verbose=False,
        memory=False,
    )

    # --------------------------------------------------
    # WORKFLOW EXECUTION
    # --------------------------------------------------

    emit(
        "workflow_started",
        total_agents=5,
        message="ContentForge five-agent workflow started.",
    )

    emit(
        "agent_started",
        agent=AGENT_NAMES[0],
        agent_index=0,
        progress=0,
        message="Research Analyst is collecting findings.",
    )

    try:
        crew.kickoff()

        # Extract the editor's final response.
        editorial_output = _output(editing_task)

        article, editorial_review = _split_editorial_output(
            editorial_output
        )

        result = {
            "research": _output(research_task),
            "strategy": _output(strategy_task),
            "article": article,
            "editorial_review": editorial_review,
            "seo": _output(seo_task),
        }

        emit(
            "workflow_completed",
            progress=100,
            message="All five agents completed successfully.",
        )

        return result

    except Exception as exc:
        failed_index = active_agent["index"]

        emit(
            "agent_failed",
            agent=AGENT_NAMES[failed_index],
            agent_index=failed_index,
            progress=int(
                (failed_index / len(AGENT_NAMES)) * 100
            ),
            message=f"{AGENT_NAMES[failed_index]} failed.",
            error=str(exc),
        )

        emit(
            "workflow_failed",
            progress=int(
                (failed_index / len(AGENT_NAMES)) * 100
            ),
            message="ContentForge workflow failed.",
            error=str(exc),
        )

        raise
