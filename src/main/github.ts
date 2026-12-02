import { Octokit } from '@octokit/rest'
import { spawn } from 'child_process'
import { existsSync, mkdirSync } from 'fs'
import { join, basename } from 'path'
import { getSettings } from './db'

/**
 * Parse a GitHub URL into { owner, repo }.
 * Supports:
 *   https://github.com/owner/repo
 *   https://github.com/owner/repo.git
 *   git@github.com:owner/repo.git
 *   owner/repo
 */
export function parseGitHubUrl(input: string): { owner: string; repo: string } | null {
  const trimmed = input.trim()

  // owner/repo short form
  const short = trimmed.match(/^([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)$/)
  if (short) {
    return { owner: short[1], repo: short[2].replace(/\.git$/, '') }
  }

  // https://github.com/owner/repo(.git)?
  const https = trimmed.match(
    /github\.com[/:]([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+?)(?:\.git)?(?:\/|$)/i
  )
  if (https) {
    return { owner: https[1], repo: https[2] }
  }

  return null
}

/**
 * Create an Octokit instance. Uses the stored token if present,
 * otherwise works unauthenticated (public repos only, lower rate limit).
 */
function createOctokit(): Octokit {
  const settings = getSettings()
  const token = settings.githubToken
  if (token) {
    return new Octokit({ auth: token })
  }
  return new Octokit()
}

/**
 * Fetch repository metadata + a short summary extracted from the README.
 */
export async function fetchRepoInfo(urlOrSlug: string) {
  const parsed = parseGitHubUrl(urlOrSlug)
  if (!parsed) {
    return { success: false as const, error: 'URL ou format GitHub invalide (ex. owner/repo ou https://github.com/owner/repo)' }
  }

  const { owner, repo } = parsed
  const octokit = createOctokit()

  try {
    // 1. Repo metadata
    const { data: repoData } = await octokit.repos.get({ owner, repo })

    // 2. README (optional – may not exist)
    let readmeSummary: string | null = null
    try {
      const { data: readme } = await octokit.repos.getReadme({ owner, repo })
      // content is base64
      const content = Buffer.from(readme.content, 'base64').toString('utf-8')
      readmeSummary = extractSummaryFromMarkdown(content)
    } catch {
      // No README or access denied – ignore
    }

    return {
      success: true as const,
      data: {
        name: repoData.name,
        fullName: repoData.full_name,
        description: repoData.description || readmeSummary || null,
        readmeSummary,
        owner: repoData.owner.login,
        repo: repoData.name,
        htmlUrl: repoData.html_url,
        defaultBranch: repoData.default_branch,
        language: repoData.language,
        stars: repoData.stargazers_count,
        isPrivate: repoData.private,
        cloneUrl: repoData.clone_url
      }
    }
  } catch (err: any) {
    const status = err?.status
    if (status === 404) {
      return {
        success: false as const,
        error: 'Dépôt introuvable. Vérifie le lien ou configure un token GitHub (Paramètres) pour les repos privés.'
      }
    }
    if (status === 401 || status === 403) {
      return {
        success: false as const,
        error: 'Accès refusé. Ajoute un Personal Access Token dans Paramètres pour les dépôts privés.'
      }
    }
    return {
      success: false as const,
      error: err?.message || 'Erreur lors de la récupération du dépôt'
    }
  }
}

/**
 * Extract a short plain-text summary from Markdown README.
 * Takes the first meaningful paragraphs (skip titles, badges, empty lines).
 */
function extractSummaryFromMarkdown(md: string, maxLength = 400): string {
  const lines = md.split(/\r?\n/)
  const paragraphs: string[] = []
  let current = ''

  for (const line of lines) {
    const trimmed = line.trim()

    // Skip headings, badges, images, horizontal rules, pure code fences
    if (
      !trimmed ||
      trimmed.startsWith('#') ||
      trimmed.startsWith('![') ||
      trimmed.startsWith('[![') ||
      trimmed.startsWith('---') ||
      trimmed.startsWith('***') ||
      trimmed.startsWith('```')
    ) {
      if (current) {
        paragraphs.push(current.trim())
        current = ''
      }
      continue
    }

    // Strip simple markdown links/images remaining
    const clean = trimmed
      .replace(/!\[.*?\]\(.*?\)/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_`]/g, '')
      .trim()

    if (clean) {
      current = current ? `${current} ${clean}` : clean
    }
  }
  if (current) paragraphs.push(current.trim())

  const summary = paragraphs.slice(0, 3).join(' ').trim()
  if (summary.length <= maxLength) return summary
  return summary.slice(0, maxLength).replace(/\s+\S*$/, '') + '…'
}

/**
 * Clone a repository into targetParentDir.
 * Creates a subfolder named after the repo.
 * Returns the full path of the cloned folder.
 */
export function cloneRepository(
  cloneUrl: string,
  targetParentDir: string,
  repoName: string
): Promise<{ success: boolean; path?: string; error?: string }> {
  return new Promise((resolve) => {
    if (!existsSync(targetParentDir)) {
      try {
        mkdirSync(targetParentDir, { recursive: true })
      } catch (e: any) {
        resolve({ success: false, error: `Impossible de créer le dossier : ${e.message}` })
        return
      }
    }

    const dest = join(targetParentDir, repoName)

    if (existsSync(dest)) {
      resolve({
        success: false,
        error: `Le dossier existe déjà : ${dest}. Choisis un autre emplacement ou sélectionne ce dossier directement.`
      })
      return
    }

    // Prefer HTTPS clone URL. If user has a token we could inject it,
    // but for simplicity we use the public/authenticated git credential helper.
    const child = spawn('git', ['clone', cloneUrl, dest], {
      shell: true, // Windows PATH resolution
      stdio: ['ignore', 'pipe', 'pipe']
    })

    let stderr = ''
    child.stderr?.on('data', (d) => {
      stderr += d.toString()
    })

    child.on('error', (err) => {
      resolve({
        success: false,
        error: `git introuvable ou erreur de lancement : ${err.message}. Vérifie que Git est installé et dans le PATH.`
      })
    })

    child.on('close', (code) => {
      if (code === 0) {
        resolve({ success: true, path: dest })
      } else {
        resolve({
          success: false,
          error: stderr.trim() || `git clone a échoué (code ${code})`
        })
      }
    })
  })
}

/**
 * Fetch a single issue from a repository.
 */
export async function fetchIssue(owner: string, repo: string, issueNumber: number) {
  const octokit = createOctokit()
  try {
    const { data } = await octokit.issues.get({
      owner,
      repo,
      issue_number: issueNumber
    })
    return {
      success: true as const,
      data: {
        number: data.number,
        title: data.title,
        body: data.body || null,
        state: data.state as 'open' | 'closed',
        htmlUrl: data.html_url,
        user: data.user?.login || null,
        assignees: (data.assignees || []).map((a: any) => a.login),
        labels: (data.labels || []).map((l: any) =>
          typeof l === 'string' ? { name: l, color: '999' } : { name: l.name, color: l.color || '999' }
        ),
        createdAt: data.created_at,
        updatedAt: data.updated_at,
        isPullRequest: !!data.pull_request
      }
    }
  } catch (err: any) {
    return {
      success: false as const,
      error: err?.message || 'Impossible de charger l’issue GitHub'
    }
  }
}
