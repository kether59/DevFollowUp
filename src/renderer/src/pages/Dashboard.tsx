import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, FolderGit2, Github, Code2 } from 'lucide-react'
import type { Project } from '../types'
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_COLORS } from '../types'

declare global {
  interface Window {
    api: any
  }
}

export default function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProjects()
  }, [])

  async function loadProjects() {
    setLoading(true)
    try {
      const list = await window.api.listProjects()
      setProjects(list)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-slate-500">Chargement des projets…</div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-white">Projets</h2>
          <p className="text-slate-400 text-sm mt-1">
            {projects.length} projet{projects.length !== 1 ? 's' : ''} suivi
            {projects.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Link
          to="/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus size={16} />
          Nouveau projet
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="border border-dashed border-slate-700 rounded-xl p-16 text-center">
          <FolderGit2 className="mx-auto text-slate-600 mb-4" size={48} />
          <h3 className="text-lg font-medium text-slate-300 mb-2">
            Aucun projet pour le moment
          </h3>
          <p className="text-slate-500 text-sm mb-6 max-w-md mx-auto">
            Ajoute ton premier projet local ou un repo GitHub pour commencer à suivre
            l’avancement, les tickets et les PR.
          </p>
          <Link
            to="/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium rounded-lg"
          >
            <Plus size={16} />
            Créer un projet
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {projects.map((project) => (
            <Link
              key={project.id}
              to={`/project/${project.id}`}
              className="group block bg-slate-900/60 border border-slate-800 hover:border-slate-600 rounded-xl p-5 transition-all hover:shadow-lg hover:shadow-sky-900/10"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <h3 className="font-semibold text-white group-hover:text-sky-300 transition-colors line-clamp-1">
                  {project.name}
                </h3>
                <span
                  className={`shrink-0 text-[11px] font-medium px-2 py-0.5 rounded-full text-white ${PROJECT_STATUS_COLORS[project.status]}`}
                >
                  {PROJECT_STATUS_LABELS[project.status]}
                </span>
              </div>

              {project.description && (
                <p className="text-sm text-slate-400 line-clamp-2 mb-4">
                  {project.description}
                </p>
              )}

              {project.lastTicketTitle && (
                <div className="mb-4 px-3 py-2 bg-slate-800/60 rounded-lg border border-slate-700/50">
                  <p className="text-[11px] uppercase tracking-wide text-slate-500 mb-0.5">
                    Dernier ticket
                  </p>
                  <p className="text-sm text-slate-200 line-clamp-1">
                    {project.lastTicketTitle}
                  </p>
                </div>
              )}

              <div className="flex items-center gap-3 text-xs text-slate-500">
                {project.localPath && (
                  <span className="flex items-center gap-1">
                    <Code2 size={12} />
                    Local
                  </span>
                )}
                {project.githubOwner && project.githubRepo && (
                  <span className="flex items-center gap-1">
                    <Github size={12} />
                    {project.githubOwner}/{project.githubRepo}
                  </span>
                )}
              </div>

              {project.screenshots && project.screenshots.length > 0 && (
                <div className="mt-4 flex gap-2 overflow-hidden">
                  {project.screenshots.slice(0, 3).map((s) => (
                    <div
                      key={s.id}
                      className="w-16 h-10 rounded bg-slate-800 border border-slate-700 overflow-hidden"
                      title={s.caption || ''}
                    >
                      {/* In production we would use a custom protocol to load local images */}
                      <div className="w-full h-full bg-slate-700 flex items-center justify-center text-[10px] text-slate-500">
                        img
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
