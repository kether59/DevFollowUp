import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FolderOpen, Save, Github, Download, Link2, Loader2 } from 'lucide-react'
import type { ProjectStatus, IdeType } from '../types'
import { PROJECT_STATUS_LABELS } from '../types'

type RepoInfo = {
  name: string
  fullName: string
  description: string | null
  readmeSummary: string | null
  owner: string
  repo: string
  htmlUrl: string
  defaultBranch: string
  language: string | null
  stars: number
  isPrivate: boolean
  cloneUrl: string
}

export default function NewProject() {
  const navigate = useNavigate()

  // Manual form fields
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<ProjectStatus>('initialized')
  const [localPath, setLocalPath] = useState('')
  const [githubOwner, setGithubOwner] = useState('')
  const [githubRepo, setGithubRepo] = useState('')
  const [ide, setIde] = useState<IdeType>('idea')

  // GitHub import flow
  const [githubUrl, setGithubUrl] = useState('')
  const [repoInfo, setRepoInfo] = useState<RepoInfo | null>(null)
  const [fetching, setFetching] = useState(false)
  const [cloning, setCloning] = useState(false)
  const [fetchError, setFetchError] = useState('')

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSelectFolder() {
    const path = await window.api.selectFolder()
    if (path) {
      setLocalPath(path)
      if (!name) {
        const parts = path.replace(/\\/g, '/').split('/')
        setName(parts[parts.length - 1] || '')
      }
    }
  }

  /** Step 1: Fetch repo info from GitHub link */
  async function handleFetchRepo() {
    if (!githubUrl.trim()) return
    setFetching(true)
    setFetchError('')
    setRepoInfo(null)
    try {
      const result = await window.api.fetchGitHubRepo(githubUrl.trim())
      if (!result.success) {
        setFetchError(result.error)
        return
      }
      setRepoInfo(result.data)
      // Pre-fill the form
      setName(result.data.name)
      setDescription(result.data.description || result.data.readmeSummary || '')
      setGithubOwner(result.data.owner)
      setGithubRepo(result.data.repo)
    } catch (e: any) {
      setFetchError(e.message || 'Erreur inattendue')
    } finally {
      setFetching(false)
    }
  }

  /** Option A: Clone the repo then create the project */
  async function handleCloneAndCreate() {
    if (!repoInfo) return
    // Ask user where to put the clone
    const parentDir = await window.api.selectFolder()
    if (!parentDir) return

    setCloning(true)
    setError('')
    try {
      const result = await window.api.cloneGitHubRepo(
        repoInfo.cloneUrl,
        parentDir,
        repoInfo.repo
      )
      if (!result.success || !result.path) {
        setError(result.error || 'Échec du clone')
        return
      }
      // Create project with the cloned path
      const id = await window.api.createProject({
        name: name.trim() || repoInfo.name,
        description: description.trim() || null,
        status,
        localPath: result.path,
        githubOwner: repoInfo.owner,
        githubRepo: repoInfo.repo,
        ide
      })
      navigate(`/project/${id}`)
    } catch (e: any) {
      setError(e.message || 'Erreur lors du clone')
    } finally {
      setCloning(false)
    }
  }

  /** Option B: Select existing local clone, then create */
  async function handleSelectLocalAndCreate() {
    if (!repoInfo) return
    const path = await window.api.selectFolder()
    if (!path) return
    setLocalPath(path)
    // Immediately create
    setSaving(true)
    setError('')
    try {
      const id = await window.api.createProject({
        name: name.trim() || repoInfo.name,
        description: description.trim() || null,
        status,
        localPath: path,
        githubOwner: repoInfo.owner,
        githubRepo: repoInfo.repo,
        ide
      })
      navigate(`/project/${id}`)
    } catch (e: any) {
      setError(e.message || 'Erreur')
    } finally {
      setSaving(false)
    }
  }

  /** Classic create (manual form) */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      setError('Le nom du projet est obligatoire')
      return
    }
    setSaving(true)
    setError('')
    try {
      const id = await window.api.createProject({
        name: name.trim(),
        description: description.trim() || null,
        status,
        localPath: localPath || null,
        githubOwner: githubOwner.trim() || null,
        githubRepo: githubRepo.trim() || null,
        ide
      })
      navigate(`/project/${id}`)
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la création')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-slate-800 mb-2">Nouveau projet</h2>
      <p className="text-stone-500 text-sm mb-8">
        Importe depuis GitHub ou crée manuellement.
      </p>

      {/* ========== Section Import GitHub ========== */}
      <section className="mb-10 bg-white/70 border border-stone-300 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <Github size={18} className="text-sky-400" />
          <h3 className="font-semibold text-slate-800">Importer depuis GitHub</h3>
        </div>
        <p className="text-sm text-stone-500 mb-4">
          Colle un lien de dépôt. On récupère le nom, la description et un extrait du README.
        </p>

        <div className="flex gap-2">
          <div className="relative flex-1">
            <Link2
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500"
            />
            <input
              type="text"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleFetchRepo()}
              className="w-full pl-9 pr-3 py-2 bg-[#f4f1ea] border border-stone-300 rounded-lg text-slate-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-sky-400/60 text-sm"
              placeholder="https://github.com/owner/repo  ou  owner/repo"
            />
          </div>
          <button
            type="button"
            onClick={handleFetchRepo}
            disabled={fetching || !githubUrl.trim()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {fetching ? <Loader2 size={16} className="animate-spin" /> : <Github size={16} />}
            Récupérer
          </button>
        </div>

        {fetchError && (
          <div className="mt-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {fetchError}
          </div>
        )}

        {/* Preview after fetch */}
        {repoInfo && (
          <div className="mt-4 border border-stone-300 rounded-lg p-4 bg-[#f4f1ea]/60 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium text-slate-800">{repoInfo.fullName}</p>
                <p className="text-xs text-stone-500 mt-0.5">
                  {repoInfo.language && <span>{repoInfo.language} · </span>}
                  ★ {repoInfo.stars}
                  {repoInfo.isPrivate && <span className="ml-2 text-amber-400">privé</span>}
                </p>
              </div>
              <a
                href={repoInfo.htmlUrl}
                onClick={(e) => {
                  e.preventDefault()
                  window.api.openExternal(repoInfo.htmlUrl)
                }}
                className="text-xs text-sky-400 hover:underline"
              >
                Voir sur GitHub
              </a>
            </div>

            {(repoInfo.description || repoInfo.readmeSummary) && (
              <p className="text-sm text-slate-700 line-clamp-4">
                {repoInfo.description || repoInfo.readmeSummary}
              </p>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={handleCloneAndCreate}
                disabled={cloning}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm rounded-lg transition-colors"
              >
                {cloning ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Download size={14} />
                )}
                Cloner & créer le projet
              </button>
              <button
                type="button"
                onClick={handleSelectLocalAndCreate}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-200 hover:bg-stone-300 text-slate-800 text-sm rounded-lg transition-colors"
              >
                <FolderOpen size={14} />
                Sélectionner un clone local
              </button>
            </div>
            <p className="text-xs text-stone-500">
              « Cloner » demande où placer le dépôt puis lance <code>git clone</code>.
              « Sélectionner » pointe vers un dossier déjà cloné sur ta machine.
            </p>
          </div>
        )}
      </section>

      {/* ========== Formulaire manuel ========== */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <h3 className="font-semibold text-slate-800 border-b border-stone-300 pb-2">
          Ou créer manuellement
        </h3>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Nom du projet *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-slate-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-sky-400/60"
            placeholder="Mon super projet"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-slate-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-sky-400/60 resize-none"
            placeholder="Résumé du projet (pré-rempli depuis le README si import GitHub)…"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Statut
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ProjectStatus)}
            className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400/60"
          >
            {Object.entries(PROJECT_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Chemin local
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={localPath}
              onChange={(e) => setLocalPath(e.target.value)}
              className="flex-1 px-3 py-2 bg-white border border-stone-300 rounded-lg text-slate-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-sky-400/60"
              placeholder="C:\dev\mon-projet ou /Users/…"
            />
            <button
              type="button"
              onClick={handleSelectFolder}
              className="px-3 py-2 bg-stone-100 hover:bg-stone-200 border border-stone-300 rounded-lg text-slate-700 transition-colors"
              title="Parcourir"
            >
              <FolderOpen size={18} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              GitHub Owner
            </label>
            <input
              type="text"
              value={githubOwner}
              onChange={(e) => setGithubOwner(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-slate-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-sky-400/60"
              placeholder="username ou org"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              GitHub Repo
            </label>
            <input
              type="text"
              value={githubRepo}
              onChange={(e) => setGithubRepo(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-slate-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-sky-400/60"
              placeholder="nom-du-repo"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            IDE préféré
          </label>
          <select
            value={ide}
            onChange={(e) => setIde(e.target.value as IdeType)}
            className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400/60"
          >
            <option value="idea">IntelliJ IDEA</option>
            <option value="code">VS Code</option>
            <option value="webstorm">WebStorm</option>
            <option value="pycharm">PyCharm</option>
            <option value="custom">Personnalisé</option>
          </select>
        </div>

        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Save size={16} />
            {saving ? 'Création…' : 'Créer le projet'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-5 py-2.5 text-stone-500 hover:text-slate-800 text-sm transition-colors"
          >
            Annuler
          </button>
        </div>
      </form>
    </div>
  )
}
