import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  FolderOpen,
  Code2,
  Github,
  ExternalLink,
  Plus,
  Settings
} from 'lucide-react'
import type { Project, Task, TaskStatus } from '../types'
import { PROJECT_STATUS_LABELS, TASK_STATUS_LABELS } from '../types'
import TaskModal from '../components/TaskModal'

const COLUMNS: TaskStatus[] = ['backlog', 'todo', 'in_progress', 'review', 'done']

const COLUMN_STYLES: Record<TaskStatus, { header: string; pin: string }> = {
  backlog: { header: 'text-stone-600', pin: 'bg-stone-400' },
  todo: { header: 'text-sky-700', pin: 'bg-sky-500' },
  in_progress: { header: 'text-amber-700', pin: 'bg-amber-400' },
  review: { header: 'text-violet-700', pin: 'bg-violet-500' },
  done: { header: 'text-emerald-700', pin: 'bg-emerald-500' }
}

const STATUS_BADGE: Record<string, string> = {
  initialized: 'bg-amber-100 text-amber-800',
  in_development: 'bg-sky-100 text-sky-800',
  functional: 'bg-emerald-100 text-emerald-800',
  in_production: 'bg-violet-100 text-violet-800'
}

const PRIORITY_DOT: Record<string, string> = {
  high: 'bg-red-500',
  medium: 'bg-amber-400',
  low: 'bg-stone-300'
}

function shortId(id: string) {
  return id.slice(0, 6).toUpperCase()
}

function Avatar({ login }: { login?: string | null }) {
  if (!login) return null
  return (
    <img
      src={`https://github.com/${login}.png?size=48`}
      alt={login}
      title={login}
      className="w-6 h-6 rounded-full border border-stone-200 bg-stone-100 shrink-0"
      onError={(e) => {
        ;(e.target as HTMLImageElement).src =
          'data:image/svg+xml,' +
          encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><rect fill="#e7e5e4" width="24" height="24" rx="12"/><text x="12" y="16" text-anchor="middle" fill="#78716c" font-size="10">${login[0].toUpperCase()}</text></svg>`
          )
      }}
    />
  )
}

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>()
  const [project, setProject] = useState<Project | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [addingTask, setAddingTask] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)

  useEffect(() => {
    if (id) load()
  }, [id])

  async function load() {
    setLoading(true)
    try {
      const [p, t] = await Promise.all([
        window.api.getProject(id),
        window.api.listTasks(id)
      ])
      setProject(p)
      setTasks(t)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  async function handleOpenFolder() {
    if (!project?.localPath) return
    await window.api.openFolder(project.localPath)
  }

  async function handleOpenIde() {
    if (!project?.localPath) return
    const result = await window.api.openIde(
      project.localPath,
      project.ide,
      project.customIdeCommand
    )
    if (!result.success) {
      alert(result.error || 'Impossible d’ouvrir l’IDE')
    }
  }

  async function handleOpenGithub() {
    if (!project?.githubOwner || !project?.githubRepo) return
    await window.api.openExternal(
      `https://github.com/${project.githubOwner}/${project.githubRepo}`
    )
  }

  async function handleOpenIssues() {
    if (!project?.githubOwner || !project?.githubRepo) return
    await window.api.openExternal(
      `https://github.com/${project.githubOwner}/${project.githubRepo}/issues`
    )
  }

  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault()
    if (!newTaskTitle.trim() || !id) return
    setAddingTask(true)
    try {
      await window.api.createTask({
        projectId: id,
        title: newTaskTitle.trim(),
        status: 'todo'
      })
      setNewTaskTitle('')
      await load()
    } finally {
      setAddingTask(false)
    }
  }

  async function moveTask(taskId: string, newStatus: TaskStatus) {
    await window.api.updateTask(taskId, { status: newStatus })
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-stone-500">
        Chargement…
      </div>
    )
  }

  if (!project) {
    return (
      <div className="p-8">
        <p className="text-stone-500">Projet introuvable.</p>
        <Link to="/" className="text-sky-600 text-sm mt-2 inline-block">
          ← Retour aux projets
        </Link>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b border-stone-300/80 bg-white/70 backdrop-blur-sm px-8 py-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-sm text-stone-500 hover:text-slate-700 mb-2"
            >
              <ArrowLeft size={14} />
              Mes projets
            </Link>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-slate-800">{project.name}</h1>
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_BADGE[project.status] || STATUS_BADGE.initialized}`}
              >
                {PROJECT_STATUS_LABELS[project.status]}
              </span>
            </div>
            {project.description && (
              <p className="text-stone-500 text-sm mt-1 max-w-2xl line-clamp-2">
                {project.description}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
            {project.localPath && (
              <>
                <button
                  onClick={handleOpenFolder}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-white hover:bg-stone-50 border border-stone-300 rounded-lg text-slate-700 transition-colors shadow-sm"
                >
                  <FolderOpen size={15} />
                  Dossier
                </button>
                <button
                  onClick={handleOpenIde}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-white hover:bg-stone-50 border border-stone-300 rounded-lg text-slate-700 transition-colors shadow-sm"
                >
                  <Code2 size={15} />
                  {project.ide === 'idea'
                    ? 'IntelliJ'
                    : project.ide === 'code'
                      ? 'VS Code'
                      : 'IDE'}
                </button>
              </>
            )}
            {project.githubOwner && project.githubRepo && (
              <>
                <button
                  onClick={handleOpenGithub}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-white hover:bg-stone-50 border border-stone-300 rounded-lg text-slate-700 transition-colors shadow-sm"
                >
                  <Github size={15} />
                  Repo
                </button>
                <button
                  onClick={handleOpenIssues}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-white hover:bg-stone-50 border border-stone-300 rounded-lg text-slate-700 transition-colors shadow-sm"
                >
                  <ExternalLink size={15} />
                  Issues
                </button>
              </>
            )}
            <Link
              to={`/project/${project.id}/edit`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-white hover:bg-stone-50 border border-stone-300 rounded-lg text-slate-700 transition-colors shadow-sm"
            >
              <Settings size={15} />
              Config
            </Link>
          </div>
        </div>
      </div>

      {/* Board */}
      <div className="flex-1 overflow-x-auto p-6">
        <div className="flex gap-4 min-w-max h-full">
          {COLUMNS.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col)
            const style = COLUMN_STYLES[col]
            return (
              <div
                key={col}
                className="w-72 flex-shrink-0 flex flex-col board-column"
              >
                <div className="px-3 py-2.5 border-b border-dashed border-stone-300/80 flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${style.pin}`} />
                  <span className={`text-sm font-semibold ${style.header}`}>
                    {TASK_STATUS_LABELS[col]}
                  </span>
                  <span className="ml-auto text-xs text-stone-400 bg-white/80 px-1.5 py-0.5 rounded">
                    {colTasks.length}
                  </span>
                </div>

                <div className="flex-1 p-2 space-y-2 overflow-y-auto">
                  {colTasks.map((task) => {
                    const key = task.githubIssueNumber
                      ? `#${task.githubIssueNumber}`
                      : shortId(task.id)
                    return (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => setSelectedTask(task)}
                        className="task-card p-3 w-full text-left hover:border-sky-300 hover:shadow-md transition-all group"
                      >
                        {/* ID + priority */}
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-[10px] font-mono font-semibold text-stone-400">
                            {key}
                          </span>
                          {task.priority && (
                            <span
                              className={`w-2 h-2 rounded-full ${PRIORITY_DOT[task.priority] || PRIORITY_DOT.medium}`}
                              title={`Priorité ${task.priority}`}
                            />
                          )}
                        </div>

                        {/* Title */}
                        <p className="text-sm font-medium text-slate-800 leading-snug line-clamp-2">
                          {task.title}
                        </p>

                        {/* Summary */}
                        {task.description && (
                          <p className="text-xs text-stone-500 mt-1 line-clamp-2 leading-relaxed">
                            {task.description}
                          </p>
                        )}

                        {/* Footer: assignee + move hints */}
                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-h-[24px]">
                            <Avatar login={task.assignee} />
                            {task.assignee && (
                              <span className="text-[11px] text-stone-500 truncate max-w-[80px]">
                                {task.assignee}
                              </span>
                            )}
                          </div>
                          {/* Quick move – stop propagation so it doesn't open modal */}
                          <div
                            className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {COLUMNS.filter((c) => c !== col)
                              .slice(0, 2)
                              .map((target) => (
                                <button
                                  key={target}
                                  type="button"
                                  onClick={() => moveTask(task.id, target)}
                                  className="text-[9px] px-1 py-0.5 rounded bg-stone-100 hover:bg-stone-200 text-stone-500 border border-stone-200"
                                  title={`→ ${TASK_STATUS_LABELS[target]}`}
                                >
                                  {TASK_STATUS_LABELS[target].slice(0, 4)}
                                </button>
                              ))}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>

                {col === 'todo' && (
                  <form
                    onSubmit={handleAddTask}
                    className="p-2 border-t border-dashed border-stone-300/80"
                  >
                    <div className="flex gap-1">
                      <input
                        type="text"
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        placeholder="Nouvelle tâche…"
                        className="flex-1 text-sm px-2 py-1.5 bg-white border border-stone-300 rounded-md text-slate-800 placeholder-stone-400 focus:outline-none focus:ring-1 focus:ring-sky-400"
                      />
                      <button
                        type="submit"
                        disabled={addingTask || !newTaskTitle.trim()}
                        className="p-1.5 bg-sky-600 hover:bg-sky-500 disabled:opacity-40 rounded-md text-white"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Task detail modal */}
      {selectedTask && (
        <TaskModal
          task={selectedTask}
          project={project}
          onClose={() => setSelectedTask(null)}
          onSaved={load}
          onDeleted={load}
        />
      )}
    </div>
  )
}
