import { useEffect, useState } from 'react'
import { Save, ExternalLink, Eye, EyeOff } from 'lucide-react'
import type { IdeType } from '../types'

export default function SettingsPage() {
  const [githubToken, setGithubToken] = useState('')
  const [defaultIde, setDefaultIde] = useState<IdeType>('idea')
  const [showToken, setShowToken] = useState(false)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    load()
  }, [])

  async function load() {
    try {
      const s = await window.api.getSettings()
      setGithubToken(s.githubToken || '')
      setDefaultIde(s.defaultIde || 'idea')
    } finally {
      setLoading(false)
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    await window.api.setSetting('githubToken', githubToken)
    await window.api.setSetting('defaultIde', defaultIde)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-stone-500">
        Chargement…
      </div>
    )
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-slate-800 mb-2">Paramètres</h2>
      <p className="text-stone-500 text-sm mb-8">
        Configuration de l’application et de l’intégration GitHub.
      </p>

      <form onSubmit={handleSave} className="space-y-8">
        {/* GitHub Token */}
        <section className="bg-white/70 border border-stone-300 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-1">GitHub</h3>
          <p className="text-sm text-stone-500 mb-4">
            Un token est nécessaire pour synchroniser les issues, les pull requests et
            les projets GitHub.
          </p>

          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Personal Access Token
            </label>
            <div className="relative">
              <input
                type={showToken ? 'text' : 'password'}
                value={githubToken}
                onChange={(e) => setGithubToken(e.target.value)}
                className="w-full px-3 py-2 pr-10 bg-[#f4f1ea] border border-stone-300 rounded-lg text-slate-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-sky-400/60 font-mono text-sm"
                placeholder="github_pat_… ou ghp_…"
              />
              <button
                type="button"
                onClick={() => setShowToken(!showToken)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-stone-500 hover:text-slate-700"
              >
                {showToken ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="bg-[#f4f1ea]/60 border border-stone-300 rounded-lg p-4 text-sm text-stone-500 space-y-2">
            <p className="font-medium text-slate-700">Comment obtenir un token :</p>
            <ol className="list-decimal list-inside space-y-1 text-stone-500">
              <li>
                Va sur{' '}
                <button
                  type="button"
                  onClick={() =>
                    window.api.openExternal(
                      'https://github.com/settings/tokens?type=beta'
                    )
                  }
                  className="text-sky-400 hover:underline inline-flex items-center gap-0.5"
                >
                  github.com/settings/tokens
                  <ExternalLink size={12} />
                </button>
              </li>
              <li>
                Clique sur <strong className="text-slate-700">Generate new token</strong>{' '}
                → <strong className="text-slate-700">Fine-grained token</strong>
              </li>
              <li>
                Donne un nom (ex. « DevFollowUp »), choisis une expiration, et sélectionne
                les repositories concernés (ou « All repositories »).
              </li>
              <li>
                Permissions recommandées :
                <ul className="list-disc list-inside ml-4 mt-1 space-y-0.5">
                  <li>
                    <code className="text-sky-300">Issues</code> : Read and write
                  </li>
                  <li>
                    <code className="text-sky-300">Pull requests</code> : Read and write
                  </li>
                  <li>
                    <code className="text-sky-300">Contents</code> : Read-only
                  </li>
                  <li>
                    <code className="text-sky-300">Metadata</code> : Read-only (obligatoire)
                  </li>
                </ul>
              </li>
              <li>Génère le token et colle-le ici (il ne sera plus visible ensuite).</li>
            </ol>
            <p className="text-xs text-stone-500 mt-2">
              Le token est stocké localement sur ta machine, jamais envoyé ailleurs.
            </p>
          </div>
        </section>

        {/* Default IDE */}
        <section className="bg-white/70 border border-stone-300 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-1">IDE par défaut</h3>
          <p className="text-sm text-stone-500 mb-4">
            Utilisé pour les nouveaux projets (modifiable ensuite par projet).
          </p>
          <select
            value={defaultIde}
            onChange={(e) => setDefaultIde(e.target.value as IdeType)}
            className="w-full px-3 py-2 bg-[#f4f1ea] border border-stone-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400/60"
          >
            <option value="idea">IntelliJ IDEA (Community / Ultimate)</option>
            <option value="code">Visual Studio Code</option>
            <option value="webstorm">WebStorm</option>
            <option value="pycharm">PyCharm</option>
          </select>
          <p className="text-xs text-stone-500 mt-2">
            Assure-toi que la commande (<code>idea</code>, <code>code</code>…) est
            disponible dans le PATH de ton système.
          </p>
        </section>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Save size={16} />
            Enregistrer
          </button>
          {saved && (
            <span className="text-sm text-emerald-400">Enregistré ✓</span>
          )}
        </div>
      </form>
    </div>
  )
}
