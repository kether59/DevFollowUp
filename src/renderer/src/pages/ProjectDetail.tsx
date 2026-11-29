import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  FolderOpen,
  Code2,
  Github,
  ExternalLink,
  Plus,
  MoreHorizontal,
  Settings
} from 'lucide-react'
import type { Project, Task, TaskStatus } from '../types'
import {
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_COLORS,
  TASK_STATUS_LABELS
} from '../types'

const COLUMNS: TaskStatus[] = ['backlog', 'todo', 'in_progress', 'review', 'done']

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>()
  const [project, setProject] = useState<Project | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [addingTask, setAddingTask] = useState(false)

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
      <div className="flex items-center justify-center h-full text-slate-500">
        Chargement…
      </div>
    )
  }

  if (!project) {
    return (
      <div className="p-8">
        <p className="text-slate-400">Projet introuvable.</p>
        <Link to="/" className="text-sky-400 text-sm mt-2 inline-block">
          ← Retour au dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b border-slate-800 bg-slate-900/50 px-8 py-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-300 mb-2"
            >
              <ArrowLeft size={14} />
              Dashboard
            </Link>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-white">{project.name}</h1>
              <span
                className={`text-xs font-medium px-2.5 py-1 rounded-full text-white ${PROJECT_STATUS_COLORS[project.status]}`}
              >
                {PROJECT_STATUS_LABELS[project.status]}
              </span>
            </div>
            {project.description && (
              <p className="text-slate-400 text-sm mt-1 max-w-2xl">
                {project.description}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {project.localPath && (
              <>
                <button
                  onClick={handleOpenFolder}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-slate-300 transition-colors"
                  title="Ouvrir le dossier"
                >
                  <FolderOpen size={15} />
                  Dossier
                </button>
                <button
                  onClick={handleOpenIde}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-slate-300 transition-colors"
                  title="Ouvrir dans l’IDE"
                >
                  <Code2 size={15} />
                  {project.ide === 'idea' ? 'IntelliJ' : project.ide === 'code' ? 'VS Code' : 'IDE'}
                </button>
              </>
            )}
            {project.githubOwner && project.githubRepo && (
              <>
                <button
                  onClick={handleOpenGithub}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-slate-300 transition-colors"
                >
                  <Github size={15} />
                  Repo
                </button>
                <button
                  onClick={handleOpenIssues}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-slate-300 transition-colors"
                >
                  <ExternalLink size={15} />
                  Issues
                </button>
              </>
            )}
            <Link
              to={`/project/${project.id}/edit`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-slate-300 transition-colors"
              title="Modifier la configuration"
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
            return (
              <div
                key={col}
                className="w-64 flex-shrink-0 flex flex-col bg-slate-900/40 rounded-xl border border-slate-800"
              >
                <div className="px-3 py-2.5 border-b border-slate-800 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-300">
                    {TASK_STATUS_LABELS[col]}
                  </span>
                  <span className="text-xs text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded">
                    {colTasks.length}
                  </span>
                </div>

                <div className="flex-1 p-2 space-y-2 overflow-y-auto">
                  {colTasks.map((task) => (
                    <div
                      key={task.id}
                      className="bg-slate-800/80 border border-slate-700/60 rounded-lg p-3 group"
                    >
                      <p className="text-sm text-slate-200 leading-snug">
                        {task.title}
                      </p>
                      {task.githubIssueNumber && (
                        <p className="text-[11px] text-sky-400 mt-1">
                          #{task.githubIssueNumber}
                        </p>
                      )}
                      <div className="mt-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {COLUMNS.filter((c) => c !== col).map((target) => (
                          <button
                            key={target}
                            onClick={() => moveTask(task.id, target)}
                            className="text-[10px] px-1.5 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-400"
                            title={`Déplacer vers ${TASK_STATUS_LABELS[target]}`}
                          >
                            → {TASK_STATUS_LABELS[target].slice(0, 4)}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {col === 'todo' && (
                  <form onSubmit={handleAddTask} className="p-2 border-t border-slate-800">
                    <div className="flex gap-1">
                      <input
                        type="text"
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        placeholder="Nouvelle tâche…"
                        className="flex-1 text-sm px-2 py-1.5 bg-slate-950 border border-slate-700 rounded-md text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-sky-500"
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
    </div>
  )
}
