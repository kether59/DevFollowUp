import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, FolderGit2, Github, Code2 } from 'lucide-react'
import type { Project, ProjectStatus } from '../types'
import { PROJECT_STATUS_LABELS } from '../types'

const STICKY_COLORS: Record<ProjectStatus, { bg: string; pin: string; badge: string }> = {
  initialized: {
    bg: 'bg-[#fef9c3]',
    pin: 'bg-amber-400',
    badge: 'bg-amber-200 text-amber-900'
  },
  in_development: {
    bg: 'bg-[#dbeafe]',
    pin: 'bg-sky-500',
    badge: 'bg-sky-200 text-sky-900'
  },
  functional: {
    bg: 'bg-[#d1fae5]',
    pin: 'bg-emerald-500',
    badge: 'bg-emerald-200 text-emerald-900'
  },
  in_production: {
    bg: 'bg-[#e9d5ff]',
    pin: 'bg-violet-500',
    badge: 'bg-violet-200 text-violet-900'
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
      <div className="flex items-center justify-center h-full text-stone-500">
        Chargement des projets…
      </div>
    )
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Mes projets</h2>
          <p className="text-stone-500 text-sm mt-1">
            {projects.length === 0
              ? 'Aucun projet pour le moment'
              : `${projects.length} projet${projects.length > 1 ? 's' : ''} sur le tableau`}
          </p>
        </div>
        <Link
          to="/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium rounded-lg shadow-sm transition-colors"
        >
          <Plus size={16} />
          Nouveau projet
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="border-2 border-dashed border-stone-300 rounded-xl p-16 text-center bg-white/40">
          <FolderGit2 className="mx-auto text-stone-400 mb-4" size={48} />
          <h3 className="text-lg font-medium text-slate-700 mb-2">
            Tableau vide
          </h3>
          <p className="text-stone-500 text-sm mb-6 max-w-md mx-auto">
            Ajoute ton premier projet local ou importe un repo GitHub pour commencer
            à coller des fiches sur le tableau.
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {projects.map((project, index) => {
            const colors = STICKY_COLORS[project.status] || STICKY_COLORS.initialized
            // Slight random rotation feel via index
            const rotate = index % 3 === 0 ? '-rotate-1' : index % 3 === 1 ? 'rotate-1' : 'rotate-0'
            return (
              <Link
                key={project.id}
                to={`/project/${project.id}`}
                className={`sticky-card block p-4 ${colors.bg} ${rotate}`}
              >
                <div className={`pin ${colors.pin}`} />
                <h3 className="font-semibold text-slate-800 text-center mb-2 line-clamp-2">
                  {project.name}
                </h3>

                <div className="flex justify-center mb-3">
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${colors.badge}`}
                  >
                    {PROJECT_STATUS_LABELS[project.status]}
                  </span>
                </div>

                {project.description && (
                  <p className="text-xs text-slate-600 line-clamp-3 mb-3 text-center leading-relaxed">
                    {project.description}
                  </p>
                )}

                {project.lastTicketTitle && (
                  <div className="mb-3 px-2.5 py-1.5 bg-white/60 rounded border border-black/5">
                    <p className="text-[10px] uppercase tracking-wide text-stone-500 mb-0.5">
                      Dernier ticket
                    </p>
                    <p className="text-xs text-slate-700 line-clamp-1 font-medium">
                      {project.lastTicketTitle}
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-center gap-3 text-[11px] text-stone-500 pt-1">
                  {project.localPath && (
                    <span className="flex items-center gap-1">
                      <Code2 size={11} />
                      Local
                    </span>
                  )}
                  {project.githubOwner && project.githubRepo && (
                    <span className="flex items-center gap-1">
                      <Github size={11} />
                      GitHub
                    </span>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
