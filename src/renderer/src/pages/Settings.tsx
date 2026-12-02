import { useEffect, useState } from 'react'
import { Save, ExternalLink, Eye, EyeOff, Github, LogOut, Loader2, Copy, Check } from 'lucide-react'
import type { IdeType } from '../types'

export default function SettingsPage() {
  const [githubToken, setGithubToken] = useState('')
  const [oauthClientId, setOauthClientId] = useState('')
  const [githubLogin, setGithubLogin] = useState<string | null>(null)
  const [defaultIde, setDefaultIde] = useState<IdeType>('idea')
  const [showToken, setShowToken] = useState(false)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)

  // OAuth device flow UI state
  const [oauthStep, setOauthStep] = useState<'idle' | 'waiting' | 'done' | 'error'>('idle')
  const [userCode, setUserCode] = useState('')
  const [verificationUri, setVerificationUri] = useState('https://github.com/login/device')
  const [oauthError, setOauthError] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    load()
  }, [])

  async function load() {
    try {
      const s = await window.api.getSettings()
      setGithubToken(s.githubToken || '')
      setOauthClientId(s.oauthClientId || '')
      setGithubLogin(s.githubLogin || null)
      setDefaultIde((s.defaultIde as IdeType) || 'idea')
      if (s.githubToken && s.githubLogin) {
        setOauthStep('done')
      }
    } finally {
      setLoading(false)
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    await window.api.setSetting('githubToken', githubToken)
    await window.api.setSetting('oauthClientId', oauthClientId)
    await window.api.setSetting('defaultIde', defaultIde)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  async function handleStartOAuth() {
    setOauthError('')
    if (!oauthClientId.trim()) {
      setOauthError('Renseigne d’abord le Client ID de ton OAuth App GitHub.')
      return
    }
    await window.api.setSetting('oauthClientId', oauthClientId.trim())

    setOauthStep('waiting')
    const start = await window.api.oauthStart(oauthClientId.trim())
    if (!start.success) {
      setOauthError(start.error)
      setOauthStep('error')
      return
    }

    setUserCode(start.data.user_code)
    setVerificationUri(start.data.verification_uri)

    // Open browser for the user
    await window.api.openExternal(start.data.verification_uri)

    // Poll in main process
    const result = await window.api.oauthPoll(
      oauthClientId.trim(),
      start.data.device_code,
      start.data.interval,
      start.data.expires_in
    )

    if (!result.success) {
      setOauthError(result.error)
      setOauthStep('error')
      return
    }

    // Save token + verify user
    await window.api.setSetting('githubToken', result.token)
    setGithubToken(result.token)

    const user = await window.api.oauthVerify(result.token)
    if (user.success) {
      await window.api.setSetting('githubLogin', user.login)
      setGithubLogin(user.login)
      setOauthStep('done')
    } else {
      setOauthError(user.error)
      setOauthStep('error')
    }
  }

  async function handleLogout() {
    await window.api.oauthLogout()
    setGithubToken('')
    setGithubLogin(null)
    setOauthStep('idle')
    setUserCode('')
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(userCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* ignore */
    }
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
        {/* OAuth */}
        <section className="bg-white/70 border border-stone-300 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Github size={20} className="text-slate-700" />
            <h3 className="text-lg font-semibold text-slate-800">Connexion GitHub (OAuth)</h3>
          </div>
          <p className="text-sm text-stone-500">
            Méthode recommandée : Device Flow. Tu autorises l’app une fois dans le navigateur,
            sans coller de token à la main.
          </p>

          {/* How to create OAuth App */}
          <div className="bg-stone-50 border border-stone-200 rounded-lg p-4 text-sm text-stone-600 space-y-2">
            <p className="font-medium text-slate-700">1. Créer une OAuth App GitHub</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>
                Ouvre{' '}
                <button
                  type="button"
                  onClick={() =>
                    window.api.openExternal('https://github.com/settings/developers')
                  }
                  className="text-sky-600 hover:underline inline-flex items-center gap-0.5"
                >
                  github.com/settings/developers
                  <ExternalLink size={12} />
                </button>
              </li>
              <li>
                <strong>OAuth Apps</strong> → <strong>New OAuth App</strong>
              </li>
              <li>
                Application name : <code className="text-sky-700">DevFollowUp</code>
              </li>
              <li>
                Homepage URL :{' '}
                <code className="text-sky-700">https://github.com/kether59/DevFollowUp</code>
              </li>
              <li>
                Authorization callback URL :{' '}
                <code className="text-sky-700">http://localhost</code> (requis par GitHub, non
                utilisé en Device Flow)
              </li>
              <li>
                Crée l’app, copie le <strong>Client ID</strong> (pas besoin du Client Secret)
              </li>
            </ol>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Client ID
            </label>
            <input
              type="text"
              value={oauthClientId}
              onChange={(e) => setOauthClientId(e.target.value)}
              className="w-full px-3 py-2 bg-[#f4f1ea] border border-stone-300 rounded-lg text-slate-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-sky-400/60 font-mono text-sm"
              placeholder="Iv1.xxxxxxxxxxxxxxxx"
            />
          </div>

          {/* Status / actions */}
          {oauthStep === 'done' && githubLogin ? (
            <div className="flex items-center justify-between gap-3 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
              <div className="flex items-center gap-3">
                <img
                  src={`https://github.com/${githubLogin}.png?size=64`}
                  alt={githubLogin}
                  className="w-9 h-9 rounded-full border border-emerald-200"
                />
                <div>
                  <p className="text-sm font-medium text-emerald-900">
                    Connecté en tant que @{githubLogin}
                  </p>
                  <p className="text-xs text-emerald-700">Token OAuth enregistré localement</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 border border-red-200 rounded-lg"
              >
                <LogOut size={14} />
                Déconnecter
              </button>
            </div>
          ) : oauthStep === 'waiting' ? (
            <div className="p-4 bg-sky-50 border border-sky-200 rounded-lg space-y-3">
              <div className="flex items-center gap-2 text-sky-800 text-sm font-medium">
                <Loader2 size={16} className="animate-spin" />
                En attente de ton autorisation sur GitHub…
              </div>
              <p className="text-sm text-sky-900">
                Entre ce code sur{' '}
                <button
                  type="button"
                  onClick={() => window.api.openExternal(verificationUri)}
                  className="underline font-medium"
                >
                  {verificationUri}
                </button>
                :
              </p>
              <div className="flex items-center gap-2">
                <code className="text-2xl font-mono font-bold tracking-widest text-slate-800 bg-white px-4 py-2 rounded-lg border border-sky-200">
                  {userCode}
                </code>
                <button
                  type="button"
                  onClick={copyCode}
                  className="p-2 rounded-lg border border-sky-200 bg-white hover:bg-sky-50 text-sky-700"
                  title="Copier"
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                </button>
              </div>
              <p className="text-xs text-sky-700">
                La fenêtre se mettra à jour automatiquement après validation.
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleStartOAuth}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <Github size={16} />
              Se connecter avec GitHub
            </button>
          )}

          {oauthError && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {oauthError}
            </div>
          )}
        </section>

        {/* PAT fallback */}
        <section className="bg-white/70 border border-stone-300 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-1">
            Personal Access Token (optionnel)
          </h3>
          <p className="text-sm text-stone-500 mb-4">
            Alternative au OAuth. Utile si tu préfères un token fine-grained, ou en secours.
            L’OAuth écrase ce champ lorsqu’il réussit.
          </p>

          <div className="mb-2">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Token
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
          <p className="text-xs text-stone-500">
            Guide fine-grained :{' '}
            <button
              type="button"
              onClick={() =>
                window.api.openExternal('https://github.com/settings/tokens?type=beta')
              }
              className="text-sky-600 hover:underline"
            >
              github.com/settings/tokens
            </button>
          </p>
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
        </section>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Save size={16} />
            Enregistrer
          </button>
          {saved && <span className="text-sm text-emerald-600">Enregistré ✓</span>}
        </div>
      </form>
    </div>
  )
}
