import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { FolderOpen, Save, Trash2, ArrowLeft, Loader2 } from 'lucide-react'
import type { ProjectStatus, IdeType, Project } from '../types'
import { PROJECT_STATUS_LABELS } from '../types'

export default function EditProject() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<ProjectStatus>('initialized')
  const [localPath, setLocalPath] = useState('')
  const [githubOwner, setGithubOwner] = useState('')
  const [githubRepo, setGithubRepo] = useState('')
  const [ide, setIde] = useState<IdeType>('idea')
  const [customIdeCommand, setCustomIdeCommand] = useState('')

  useEffect(() => {
    if (id) load()
  }, [id])

  async function load() {
    setLoading(true)
    try {
      const p: Project | null = await window.api.getProject(id!)
      if (!p) {
        setError('Projet introuvable')
        return
      }
      setName(p.name)
      setDescription(p.description || '')
      setStatus(p.status)
      setLocalPath(p.localPath || '')
      setGithubOwner(p.githubOwner || '')
      setGithubRepo(p.githubRepo || '')
      setIde(p.ide)
      setCustomIdeCommand(p.customIdeCommand || '')
    } catch (e: any) {
      setError(e.message || 'Erreur de chargement')
    } finally {
      setLoading(false)
    }
  }

  async function handleSelectFolder() {
    const path = await window.api.selectFolder()
    if (path) setLocalPath(path)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      setError('Le nom du projet est obligatoire')
      return
    }
    setSaving(true)
    setError('')
    try {
      await window.api.updateProject(id!, {
        name: name.trim(),
        description: description.trim() || null,
        status,
        localPath: localPath.trim() || null,
        githubOwner: githubOwner.trim() || null,
        githubRepo: githubRepo.trim() || null,
        ide,
        customIdeCommand: ide === 'custom' ? customIdeCommand.trim() || null : null
      })
      navigate(`/project/${id}`)
    } catch (err: any) {
      setError(err.message || 'Erreur lors de l’enregistrement')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    setDeleting(true)
    try {
      await window.api.deleteProject(id!)
      navigate('/')
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la suppression')
      setDeleting(false)
      setConfirmDelete(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-slate-500">
        Chargement…
      </div>
    )
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <Link
        to={`/project/${id}`}
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-300 mb-4"
      >
        <ArrowLeft size={14} />
        Retour au projet
      </Link>

      <h2 className="text-2xl font-bold text-white mb-2">Configuration du projet</h2>
      <p className="text-slate-400 text-sm mb-8">
        Modifie les informations ou supprime le projet.
      </p>

      <form onSubmit={handleSave} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Nom du projet *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/50 resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Statut
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ProjectStatus)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-sky-500/50"
          >
            {Object.entries(PROJECT_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Chemin local
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={localPath}
              onChange={(e) => setLocalPath(e.target.value)}
              className="flex-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
              placeholder="C:\dev\mon-projet ou /Users/…"
            />
            <button
              type="button"
              onClick={handleSelectFolder}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-slate-300 transition-colors"
              title="Parcourir"
            >
              <FolderOpen size={18} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              GitHub Owner
            </label>
            <input
              type="text"
              value={githubOwner}
              onChange={(e) => setGithubOwner(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
              placeholder="username ou org"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              GitHub Repo
            </label>
            <input
              type="text"
              value={githubRepo}
              onChange={(e) => setGithubRepo(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
              placeholder="nom-du-repo"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            IDE préféré
          </label>
          <select
            value={ide}
            onChange={(e) => setIde(e.target.value as IdeType)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-sky-500/50"
          >
            <option value="idea">IntelliJ IDEA</option>
            <option value="code">VS Code</option>
            <option value="webstorm">WebStorm</option>
            <option value="pycharm">PyCharm</option>
            <option value="custom">Personnalisé</option>
          </select>
        </div>

        {ide === 'custom' && (
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Commande IDE personnalisée
            </label>
            <input
              type="text"
              value={customIdeCommand}
              onChange={(e) => setCustomIdeCommand(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/50 font-mono text-sm"
              placeholder="ex. code ou idea64.exe"
            />
          </div>
        )}

        {error && (
          <div className="text-sm text-red-400 bg-red-950/40 border border-red-900/50 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Enregistrer
          </button>
          <button
            type="button"
            onClick={() => navigate(`/project/${id}`)}
            className="px-5 py-2.5 text-slate-400 hover:text-white text-sm transition-colors"
          >
            Annuler
          </button>
        </div>
      </form>

      {/* Zone danger – suppression */}
      <div className="mt-12 pt-8 border-t border-slate-800">
        <h3 className="text-sm font-medium text-red-400 mb-2">Zone de danger</h3>
        <p className="text-sm text-slate-500 mb-4">
          La suppression est définitive. Les tâches liées seront aussi effacées.
          Le dossier local sur le disque n’est pas touché.
        </p>

        {!confirmDelete ? (
          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-2 px-4 py-2 bg-red-950/50 hover:bg-red-900/60 border border-red-900/60 text-red-400 text-sm rounded-lg transition-colors"
          >
            <Trash2 size={16} />
            Supprimer ce projet
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm text-red-300">
              Confirmer la suppression de « {name} » ?
            </span>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
            >
              {deleting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Trash2 size={16} />
              )}
              Oui, supprimer définitivement
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="px-4 py-2 text-slate-400 hover:text-white text-sm"
            >
              Annuler
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
