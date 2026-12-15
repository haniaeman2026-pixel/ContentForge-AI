
import { useState, useRef, useEffect } from 'react'
import {
  Activity, ArrowUpRight, BookOpen, BrainCircuit, CheckCircle2,
  ChevronRight, CircleHelp, FileText, Gauge, Layers3, Search,
  Settings2, Sparkles, WandSparkles, Download, LoaderCircle,
  ShieldCheck, Target, PenLine, Clock3, Radio, RotateCcw,
  Circle, XCircle, Sun, Moon, Trash2, Eye, FileDown, SlidersHorizontal,
  Database, FileSearch, LayoutDashboard, Save, Palette, Check,
  AlertTriangle, ExternalLink
} from 'lucide-react'

import './style.css'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const agents = [
  {
    name: 'Research Analyst',
    description: 'Collects findings and source references',
    task: 'Researching topic and gathering evidence',
    icon: Search,
  },
  {
    name: 'Content Strategist',
    description: 'Defines audience, angle and outline',
    task: 'Building the content strategy and outline',
    icon: Target,
  },
  {
    name: 'Content Writer',
    description: 'Creates the structured article',
    task: 'Writing the research-backed article',
    icon: PenLine,
  },
  {
    name: 'Editor & Fact-Checker',
    description: 'Reviews clarity and evidence quality',
    task: 'Reviewing accuracy, clarity and consistency',
    icon: ShieldCheck,
  },
  {
    name: 'SEO Specialist',
    description: 'Builds search metadata and headings',
    task: 'Preparing SEO metadata and keywords',
    icon: Gauge,
  },
]

const tabs = ['Article', 'Research', 'Strategy', 'Editorial QA', 'SEO']

const initialAgents = agents.map(() => ({
  status: 'queued',
  progress: 0,
  message: 'Waiting for workflow',
}))

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function App() {
  const [topic, setTopic] = useState('')
  const [audience, setAudience] = useState(() => localStorage.getItem('cf-audience') || 'General readers')
  const [tone, setTone] = useState(() => localStorage.getItem('cf-tone') || 'Professional and informative')
  const [length, setLength] = useState(() => localStorage.getItem('cf-length') || 'Medium (800–1200 words)')

  const [result, setResult] = useState(null)
  const [activeTab, setActiveTab] = useState('Article')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [workflowStatus, setWorkflowStatus] = useState('ready')
  const [agentStates, setAgentStates] = useState(initialAgents)
  const [activeAgent, setActiveAgent] = useState(-1)
  const [progress, setProgress] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [logs, setLogs] = useState([])
  const [activePage, setActivePage] = useState('studio')
  const [theme, setTheme] = useState(() => localStorage.getItem('cf-theme') || 'dark')
  const [library, setLibrary] = useState(() => JSON.parse(localStorage.getItem('cf-library') || '[]'))
  const [reports, setReports] = useState(() => JSON.parse(localStorage.getItem('cf-reports') || '[]'))
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [defaultAudience, setDefaultAudience] = useState('General readers')
  const [defaultTone, setDefaultTone] = useState('Professional and informative')
  const [defaultLength, setDefaultLength] = useState('Medium (800–1200 words)')
  const [apiUrl, setApiUrl] = useState(API)
  const [savedSettings, setSavedSettings] = useState(false)
  const readerRef = useRef(null)

  useEffect(() => {
    const prefs = JSON.parse(localStorage.getItem('cf-preferences') || 'null')
    if (prefs) { setDefaultAudience(prefs.defaultAudience || 'General readers'); setDefaultTone(prefs.defaultTone || 'Professional and informative'); setDefaultLength(prefs.defaultLength || 'Medium (800–1200 words)'); setApiUrl(prefs.apiUrl || API) }
  }, [])
  useEffect(() => { localStorage.setItem('cf-audience', audience) }, [audience])
  useEffect(() => { localStorage.setItem('cf-tone', tone) }, [tone])
  useEffect(() => { localStorage.setItem('cf-length', length) }, [length])
  useEffect(() => { localStorage.setItem('cf-theme', theme) }, [theme])
  useEffect(() => { localStorage.setItem('cf-library', JSON.stringify(library)) }, [library])
  useEffect(() => { localStorage.setItem('cf-reports', JSON.stringify(reports)) }, [reports])

  function addLog(message, type = 'info') {
    setLogs(previous => [
      {
        id: `${Date.now()}-${Math.random()}`,
        message,
        type,
        time: new Date().toLocaleTimeString(),
      },
      ...previous,
    ].slice(0, 40))
  }

  function updateAgent(index, changes) {
    setAgentStates(previous =>
      previous.map((agent, i) =>
        i === index ? { ...agent, ...changes } : agent
      )
    )
  }

  function handleEvent(event) {
    switch (event.type) {
      case 'workflow_started':
        setWorkflowStatus('running')
        addLog(event.message || 'Five-agent workflow started', 'success')
        break

      case 'agent_started': {
        const index = event.agent_index
        if (index >= 0 && index < agents.length) {
          setActiveAgent(index)
          updateAgent(index, {
            status: 'active',
            message: event.message || agents[index].task,
          })
          addLog(`${event.agent} started working`, 'active')
        }
        break
      }

      case 'agent_completed': {
        const index = event.agent_index
        if (index >= 0 && index < agents.length) {
          updateAgent(index, {
            status: 'completed',
            progress: 100,
            message: event.message || 'Task completed successfully',
          })
          setProgress(event.progress ?? Math.round(((index + 1) / 5) * 100))
          addLog(`${event.agent} completed successfully`, 'success')
        }
        break
      }

      case 'workflow_completed':
        setWorkflowStatus('completed')
        setProgress(100)
        setActiveAgent(-1)
        addLog('All five agents completed the workflow', 'success')
        break

      case 'generation_result': {
        const data = { ...event.data, id: `${Date.now()}`, createdAt: new Date().toISOString(), topic: event.data?.topic || topic.trim() }
        setResult(data)
        setLibrary(previous => [data, ...previous.filter(item => item.topic !== data.topic)].slice(0, 100))
        setReports(previous => [data, ...previous].slice(0, 100))
        setActiveTab('Article')
        addLog('Generated deliverables saved to Research Library and Reports', 'success')
        break
      }

      case 'agent_failed': {
        const index = event.agent_index
        if (index >= 0 && index < agents.length) updateAgent(index, { status: 'failed', message: event.message || 'Agent failed' })
        addLog(`${event.agent || 'Agent'} failed: ${event.error || event.message || 'Unknown error'}`, 'error')
        break
      }

      case 'workflow_failed':
      case 'workflow_error':
        setWorkflowStatus('failed')
        setActiveAgent(-1)
        setError(event.message || 'Workflow execution failed')
        addLog(event.message || 'Workflow failed', 'error')
        break

      default:
        break
    }
  }

  async function generate(e) {
    e.preventDefault()

    if (busy || topic.trim().length < 5) return

    setBusy(true)
    setError('')
    setResult(null)
    setProgress(0)
    setElapsed(0)
    setActiveAgent(-1)
    setWorkflowStatus('running')
    setAgentStates(initialAgents)
    setLogs([])

    addLog('Initializing ContentForge AI orchestration', 'info')

    const startedAt = Date.now()
    const timer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000))
    }, 1000)

    try {
      const response = await fetch(`${apiUrl.replace(/\/$/, '')}/api/generate/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
        },
        body: JSON.stringify({
          topic: topic.trim(),
          audience: audience || defaultAudience,
          tone: tone || defaultTone,
          length: length || defaultLength,
        }),
      })

      if (!response.ok) {
        let message = 'Generation request failed'
        try {
          const data = await response.json()
          message = data.detail || message
        } catch {
          // Keep the fallback message.
        }
        throw new Error(message)
      }

      if (!response.body) {
        throw new Error('Streaming is not supported by this browser.')
      }

      readerRef.current = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { value, done } = await readerRef.current.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const blocks = buffer.split('\n\n')
        buffer = blocks.pop() || ''

        for (const block of blocks) {
          const dataLine = block
            .split('\n')
            .find(line => line.startsWith('data:'))

          if (!dataLine) continue

          try {
            const event = JSON.parse(dataLine.slice(5).trim())
            handleEvent(event)
          } catch {
            addLog('Received an unreadable server event', 'error')
          }
        }
      }

      if (workflowStatus !== 'failed' && !result) {
        // The result normally arrives as the final SSE event.
      }
    } catch (err) {
      setWorkflowStatus('failed')
      setError(err.message || 'Unable to connect to ContentForge backend')
      addLog(err.message || 'Connection failed', 'error')
    } finally {
      clearInterval(timer)
      setBusy(false)
      readerRef.current = null
    }
  }

  function resetWorkflow() {
    if (busy) return

    setResult(null)
    setError('')
    setProgress(0)
    setElapsed(0)
    setActiveAgent(-1)
    setWorkflowStatus('ready')
    setAgentStates(initialAgents)
    setLogs([])
    setActiveTab('Article')
  }

  function exportMarkdown() {
    if (result) downloadRecord(result)
  }


  function saveCurrentToLibrary() {
    if (!result) return
    const record = { ...result, id: result.id || `${Date.now()}`, createdAt: result.createdAt || new Date().toISOString() }
    setLibrary(previous => [record, ...previous.filter(item => item.id !== record.id)].slice(0, 100))
    addLog('Current deliverable saved to Research Library', 'success')
  }

  function removeLibraryRecord(id) {
    setLibrary(previous => previous.filter(item => item.id !== id))
    if (selectedRecord?.id === id) setSelectedRecord(null)
  }

  function downloadRecord(record, format = 'md') {
    if (!record) return
    const content = [
      `# ContentForge AI Report: ${record.topic || 'Untitled'}`,
      '## Research Findings', record.research || '',
      '## Content Strategy', record.strategy || '',
      '## Final Article', record.article || '',
      '## Editorial QA', record.editorial_review || '',
      '## SEO Package', record.seo || '',
    ].join('\n\n')
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `contentforge-${(record.topic || 'report').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 45)}.md`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  function openRecord(record, page = 'studio') {
    setSelectedRecord(record)
    setResult(record)
    setActiveTab('Article')
    setActivePage(page)
  }

  function savePreferences() {
    localStorage.setItem('cf-preferences', JSON.stringify({ defaultAudience, defaultTone, defaultLength, apiUrl }))
    setAudience(defaultAudience); setTone(defaultTone); setLength(defaultLength)
    setSavedSettings(true)
    window.setTimeout(() => setSavedSettings(false), 2200)
  }

  const visibleLibrary = library.filter(item => (item.topic || '').toLowerCase().includes(searchQuery.toLowerCase()))

  const output = result
    ? {
        Article: result.article,
        Research: result.research,
        Strategy: result.strategy,
        'Editorial QA': result.editorial_review,
        SEO: result.seo,
      }[activeTab]
    : ''

  const completedCount = agentStates.filter(
    agent => agent.status === 'completed'
  ).length

  return (
    <div className={`shell theme-${theme}`}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brandmark"><BrainCircuit size={22} /></div>
          <div>
            <b>ContentForge</b>
            <small>AI INTELLIGENCE</small>
          </div>
        </div>

        <div className="side-label">WORKSPACE</div>
        <button className={`nav ${activePage === 'studio' ? 'active' : ''}`} onClick={() => setActivePage('studio')}><Layers3 size={17} /> Content Studio</button>
        <button className={`nav ${activePage === 'operations' ? 'active' : ''}`} onClick={() => setActivePage('operations')}><Activity size={17} /> Agent Operations <span className="live-dot" /></button>
        <button className={`nav ${activePage === 'library' ? 'active' : ''}`} onClick={() => setActivePage('library')}><BookOpen size={17} /> Research Library</button>
        <button className={`nav ${activePage === 'reports' ? 'active' : ''}`} onClick={() => setActivePage('reports')}><FileText size={17} /> Reports</button>

        <div className="side-label lower">SYSTEM</div>
        <button className={`nav ${activePage === 'settings' ? 'active' : ''}`} onClick={() => setActivePage('settings')}><Settings2 size={17} /> Settings</button>

        <div className="sidebar-bottom">
          <div className="status">
            <span className="live-dot" /> System operational
          </div>
          <small>ContentForge AI · v1.1.0</small>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="crumb">
            Workspace <ChevronRight size={14} /> <b>{({studio: 'Content Studio', operations: 'Agent Operations', library: 'Research Library', reports: 'Reports', settings: 'Settings'})[activePage]}</b>
          </div>
          <div className="top-right">
            <button className="theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} title="Toggle color theme">{theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}<span>{theme === 'dark' ? 'Light' : 'Dark'} mode</span></button>
            <span className="api-status">
              <span className={`live-dot ${workflowStatus === 'failed' ? 'offline' : ''}`} />
              {workflowStatus === 'running' ? 'Live orchestration' : workflowStatus === 'failed' ? 'Workflow error' : 'AI pipeline'}
            </span>
            <div className="avatar">CF</div>
          </div>
        </header>

        <section className="page">
          {activePage === 'operations' && (
            <>
          <div className="eyebrow">
            <Sparkles size={14} /> MULTI-AGENT CONTENT INTELLIGENCE
          </div>

          <div className="heading-row">
            <div>
              <h1>Agent Operations</h1>
              <p>Monitor your research and content agents as they collaborate.</p>
            </div>
            <div className="version">CREWAI WORKFLOW <span>05 AGENTS</span></div>
          </div>

          <div className="metrics">
            <div className="metric">
              <div className="metric-icon purple"><BrainCircuit size={18} /></div>
              <div><strong>05</strong><small>Specialized agents</small></div>
            </div>
            <div className="metric">
              <div className="metric-icon blue"><Activity size={18} /></div>
              <div><strong>Sequential</strong><small>Execution process</small></div>
            </div>
            <div className="metric">
              <div className="metric-icon green"><ShieldCheck size={18} /></div>
              <div><strong>Quality-first</strong><small>Editorial review</small></div>
            </div>
          </div>

          <section className="panel orchestration-panel">
            <div className="orchestration-top">
              <div>
                <div className="panel-title">
                  <Radio size={16} /> Live Agent Orchestration
                  <span className="live-pill">
                    <span className="live-dot" /> {busy ? 'LIVE' : workflowStatus.toUpperCase()}
                  </span>
                </div>
                <p className="muted">Sequential collaboration across five specialized agents.</p>
              </div>

              <div className="timer">
                <Clock3 size={15} />
                Generation Time: {formatTime(elapsed)}
              </div>
            </div>

            <div className={`network ${busy ? 'network-running' : ''}`}>
              <div className="network-lines">
                <svg viewBox="0 0 600 280" preserveAspectRatio="none">
                  <line x1="300" y1="140" x2="300" y2="42" />
                  <line x1="300" y1="140" x2="125" y2="105" />
                  <line x1="300" y1="140" x2="475" y2="105" />
                  <line x1="300" y1="140" x2="190" y2="235" />
                  <line x1="300" y1="140" x2="410" y2="235" />
                </svg>
              </div>

              <div className="network-center">
                <div className="center-orbit" />
                <div className="center-core"><BrainCircuit size={24} /></div>
                <span>{busy ? 'Orchestrating' : 'ContentForge AI'}</span>
              </div>

              {agents.map((agent, index) => {
                const positions = [
                  'node-top',
                  'node-left',
                  'node-right',
                  'node-bottom-left',
                  'node-bottom-right',
                ]
                const Icon = agent.icon
                const state = agentStates[index]

                return (
                  <div
                    className={`network-node ${positions[index]} ${state.status} ${activeAgent === index ? 'node-active' : ''}`}
                    key={agent.name}
                  >
                    <div className="node-circle"><Icon size={21} /></div>
                    <b>{agent.name}</b>
                    <small>{state.status === 'completed' ? 'Completed' : state.status === 'active' ? 'Working' : 'Queued'}</small>
                  </div>
                )
              })}

              <div className="network-caption">
                {busy
                  ? activeAgent >= 0 ? agents[activeAgent].task : 'Processing workflow events...'
                  : workflowStatus === 'completed'
                    ? 'All agents completed successfully'
                    : 'Submit a research brief to activate agents'}
              </div>
            </div>
          </section>

          <section className="panel agent-operations">
            <div className="operations-head">
              <div>
                <div className="panel-title"><Activity size={16} /> Agent Orchestration <span className="live-pill">Live Dashboard</span></div>
                <p className="muted">Real task lifecycle updates from the CrewAI backend.</p>
              </div>

              <div className="overall">
                <span className="live-dot" />
                <span>Overall</span>
                <div className="overall-track"><div style={{ width: `${progress}%` }} /></div>
                <b>{progress}%</b>
              </div>
            </div>

            <div className="agent-cards">
              {agents.map((agent, index) => {
                const Icon = agent.icon
                const state = agentStates[index]
                return (
                  <article className={`agent-card ${state.status} ${activeAgent === index ? 'focused' : ''}`} key={agent.name}>
                    <div className="agent-card-head">
                      <div className="agent-icon"><Icon size={19} /></div>
                      <div className="agent-card-title">
                        <b>{agent.name}</b>
                        <span className={`state-badge ${state.status}`}>
                          {state.status === 'completed' ? <CheckCircle2 size={12} /> : state.status === 'active' ? <LoaderCircle size={12} className="spin" /> : state.status === 'failed' ? <XCircle size={12} /> : <Circle size={10} />}
                          {state.status === 'completed' ? 'Complete' : state.status === 'active' ? 'Active' : state.status === 'failed' ? 'Failed' : 'Waiting'}
                        </span>
                      </div>
                    </div>

                    <p>{state.message}</p>

                    <div className="card-progress-label">
                      <span>Progress</span><b>{state.progress}%</b>
                    </div>
                    <div className="progress-track">
                      <div style={{ width: `${state.progress}%` }} />
                    </div>
                    <small className="agent-task">{agent.description}</small>
                  </article>
                )
              })}
            </div>

            <div className="operations-foot">
              <div><span className="live-dot" /> {completedCount} of 5 agents completed</div>
              <div>{workflowStatus === 'completed' ? 'Workflow completed' : busy ? 'Crew execution in progress' : 'Awaiting research brief'}</div>
            </div>

            <div className="conversation">
              <div className="conversation-head">
                <div className="panel-title"><Activity size={15} /> Agent Activity Feed</div>
                <span>{logs.length} events</span>
              </div>

              <div className="log-list">
                {logs.length === 0 ? (
                  <div className="log-empty">Agent activity will appear here when generation starts.</div>
                ) : logs.map(log => (
                  <div className={`log-entry ${log.type}`} key={log.id}>
                    <span className="log-indicator" />
                    <div className="log-content">
                      <p>{log.message}</p>
                      <small>{log.time}</small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
            </>
          )}

          {activePage === 'studio' && (
            <>
              <div className="eyebrow"><Sparkles size={14} /> MULTI-AGENT CONTENT INTELLIGENCE</div>
              <div className="heading-row"><div><h1>Content Studio</h1><p>Transform a research brief into structured, research-backed content.</p></div><div className="version">CREWAI WORKFLOW <span>05 AGENTS</span></div></div>
          <section className="panel input-panel">
            <div className="panel-head">
              <div><span className="step">01</span><h2>Research brief</h2></div>
              <span className="required">REQUIRED INPUT</span>
            </div>

            <form onSubmit={generate}>
              <label>What would you like to research?</label>
              <textarea
                value={topic}
                onChange={e => setTopic(e.target.value)}
                placeholder="e.g. Impact of Artificial Intelligence in Healthcare"
                minLength={5}
                maxLength={300}
                required
                disabled={busy}
              />

              <div className="field-row">
                <div>
                  <label>Target audience</label>
                  <input value={audience} onChange={e => setAudience(e.target.value)} disabled={busy} />
                </div>
                <div>
                  <label>Writing tone</label>
                  <select value={tone} onChange={e => setTone(e.target.value)} disabled={busy}>
                    <option>Professional and informative</option>
                    <option>Academic and analytical</option>
                    <option>Accessible and conversational</option>
                    <option>Persuasive and engaging</option>
                  </select>
                </div>
              </div>

              <label>Article length</label>
              <select value={length} onChange={e => setLength(e.target.value)} disabled={busy}>
                <option>Short (400–600 words)</option>
                <option>Medium (800–1200 words)</option>
                <option>Long (1500–2000 words)</option>
              </select>

              {error && <div className="error"><CircleHelp size={16} />{error}</div>}

              <div className="form-actions">
                <button className="generate" disabled={busy || topic.trim().length < 5}>
                  {busy
                    ? <><LoaderCircle className="spin" size={17} /> Agents are working…</>
                    : <><WandSparkles size={17} /> Generate content <ArrowUpRight size={16} /></>}
                </button>
                <button className="reset" type="button" onClick={resetWorkflow} disabled={busy}>
                  <RotateCcw size={14} /> Reset
                </button>
              </div>
              <p className="helper">The five-agent crew runs sequentially. Actual task updates appear in the live dashboard.</p>
            </form>
          </section>

          <section className="panel output-panel">
            <div className="output-head">
              <div>
                <span className="step">03</span>
                <div>
                  <h2>Generated deliverables</h2>
                  <p className="muted">{result ? result.topic : 'Your research and content outputs will appear here.'}</p>
                </div>
              </div>
              <button className="export" onClick={exportMarkdown} disabled={!result}>
                <Download size={15} /> Export report
              </button>
            </div>

            <div className="tabs">
              {tabs.map(tab => (
                <button
                  className={activeTab === tab ? 'tab selected' : 'tab'}
                  onClick={() => setActiveTab(tab)}
                  key={tab}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="output-body">
              {result
                ? <pre>{output}</pre>
                : <div className="empty">
                    <div className="empty-icon"><FileText size={24} /></div>
                    <b>No deliverables generated yet</b>
                    <span>Submit a research brief to activate the five-agent workflow.</span>
                  </div>}
            </div>
          </section>

            </>
          )}

          {activePage === 'library' && (
            <>
              <div className="eyebrow"><Database size={14} /> KNOWLEDGE WORKSPACE</div>
              <div className="heading-row"><div><h1>Research Library</h1><p>Browse and reopen research briefs saved from completed generations.</p></div><div className="version">{library.length} SAVED ITEMS</div></div>
              <section className="panel workspace-panel">
                <div className="workspace-toolbar"><div className="search-box"><Search size={16}/><input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search saved research by topic..."/></div><span className="muted">Stored in this browser</span></div>
                {visibleLibrary.length ? <div className="record-list">{visibleLibrary.map(item => <article className="record-card" key={item.id}><div className="record-icon"><BookOpen size={19}/></div><div className="record-main"><b>{item.topic || 'Untitled research'}</b><small>{item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Saved research'} · Research, strategy, article and SEO</small><p>{(item.article || item.research || '').slice(0, 190)}{(item.article || item.research || '').length > 190 ? '…' : ''}</p></div><div className="record-actions"><button className="small-action" onClick={() => openRecord(item)}><Eye size={14}/> Open</button><button className="small-action danger-action" onClick={() => removeLibraryRecord(item.id)}><Trash2 size={14}/></button></div></article>)}</div> : <div className="empty"><div className="empty-icon"><FileSearch size={23}/></div><b>{searchQuery ? 'No matching research found' : 'Your research library is empty'}</b><span>Complete a generation in Content Studio to save its research brief here.</span></div>}
              </section>
            </>
          )}

          {activePage === 'reports' && (
            <>
              <div className="eyebrow"><FileText size={14}/> PUBLICATION WORKSPACE</div>
              <div className="heading-row"><div><h1>Reports</h1><p>Review, reopen and export generated content packages.</p></div><div className="version">{reports.length} REPORTS</div></div>
              <section className="panel workspace-panel">
                <div className="report-summary"><div><strong>{reports.length}</strong><span>Generated reports</span></div><div><strong>{reports.filter(x => x.article).length}</strong><span>Articles available</span></div><div><strong>{reports.filter(x => x.seo).length}</strong><span>SEO packages</span></div></div>
                {reports.length ? <div className="record-list">{reports.map((item, index) => <article className="record-card" key={item.id || index}><div className="record-icon report-icon"><FileText size={19}/></div><div className="record-main"><b>{item.topic || 'ContentForge report'}</b><small>{item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Generated report'}</small><p>Includes research findings, content strategy, final article, editorial QA and SEO metadata.</p></div><div className="record-actions"><button className="small-action" onClick={() => openRecord(item)}><Eye size={14}/> Preview</button><button className="small-action" onClick={() => downloadRecord(item)}><FileDown size={14}/> Export</button></div></article>)}</div> : <div className="empty"><div className="empty-icon"><FileText size={23}/></div><b>No reports generated yet</b><span>Your completed content packages will appear here automatically.</span></div>}
              </section>
            </>
          )}

          {activePage === 'settings' && (
            <>
              <div className="eyebrow"><SlidersHorizontal size={14}/> WORKSPACE CONFIGURATION</div>
              <div className="heading-row"><div><h1>Settings</h1><p>Configure appearance and default content-generation preferences.</p></div><div className="version">LOCAL PREFERENCES</div></div>
              <section className="panel settings-panel">
                <div className="settings-section"><div className="settings-title"><Palette size={17}/><div><b>Appearance</b><small>Choose the workspace color theme.</small></div></div><div className="theme-options"><button className={`theme-option ${theme === 'dark' ? 'chosen' : ''}`} onClick={() => setTheme('dark')}><div className="theme-preview dark-preview"><span/><span/><span/></div><b>Dark</b>{theme === 'dark' && <Check size={15}/>}</button><button className={`theme-option ${theme === 'light' ? 'chosen' : ''}`} onClick={() => setTheme('light')}><div className="theme-preview light-preview"><span/><span/><span/></div><b>Light</b>{theme === 'light' && <Check size={15}/>}</button></div></div>
                <div className="settings-section"><div className="settings-title"><SlidersHorizontal size={17}/><div><b>Generation defaults</b><small>These values are used as your preferred starting settings.</small></div></div><div className="settings-grid"><label>Default audience<input value={defaultAudience} onChange={e => setDefaultAudience(e.target.value)}/></label><label>Default writing tone<select value={defaultTone} onChange={e => setDefaultTone(e.target.value)}><option>Professional and informative</option><option>Academic and analytical</option><option>Accessible and conversational</option><option>Persuasive and engaging</option></select></label><label>Default article length<select value={defaultLength} onChange={e => setDefaultLength(e.target.value)}><option>Short (400–600 words)</option><option>Medium (800–1200 words)</option><option>Long (1500–2000 words)</option></select></label><label>Backend API URL<input value={apiUrl} onChange={e => setApiUrl(e.target.value)} placeholder="http://localhost:8000"/></label></div></div>
                <div className="settings-footer"><span className="muted">Preferences are saved in this browser only.</span><button className="save-settings" onClick={savePreferences}><Save size={15}/> {savedSettings ? 'Saved' : 'Save preferences'}</button></div>
              </section>
            </>
          )}

          <footer>
            <span>CONTENTFORGE AI <i>·</i> MULTI-AGENT CONTENT INTELLIGENCE</span>
            <span>Developed by Hania Eman</span>
          </footer>
        </section>
      </main>
    </div>
  )
}
