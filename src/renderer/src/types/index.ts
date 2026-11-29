export type ProjectStatus =
  | 'initialized'
  | 'in_development'
  | 'functional'
  | 'in_production'

export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'review' | 'done'

export type IdeType = 'idea' | 'code' | 'webstorm' | 'pycharm' | 'custom'

export interface Screenshot {
  id: string
  path: string
  caption?: string
  createdAt: string
}

export interface Task {
  id: string
  projectId: string
  title: string
  description?: string
  status: TaskStatus
  priority?: 'low' | 'medium' | 'high'
  githubIssueNumber?: number
  githubIssueUrl?: string
  assignee?: string
  dueDate?: string
  createdAt: string
  updatedAt: string
}

export interface Project {
  id: string
  name: string
  description?: string
  status: ProjectStatus
  localPath?: string | null
  githubOwner?: string | null
  githubRepo?: string | null
  githubProjectNumber?: number | null
  ide: IdeType
  customIdeCommand?: string | null
  lastTicketTitle?: string | null
  lastTicketId?: string | null
  screenshots: Screenshot[]
  color?: string
  createdAt: string
  updatedAt: string
}

export interface AppSettings {
  githubToken: string | null
  defaultIde: IdeType
  theme: 'light' | 'dark' | 'system'
}

export interface GitHubIssue {
  number: number
  title: string
  state: 'open' | 'closed'
  html_url: string
  body?: string | null
  user?: { login: string }
  labels: { name: string; color: string }[]
  created_at: string
  updated_at: string
  pull_request?: { url: string }
}

export interface GitHubPullRequest {
  number: number
  title: string
  state: 'open' | 'closed'
  html_url: string
  user?: { login: string }
  created_at: string
  updated_at: string
  draft: boolean
}

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  initialized: 'Initialisé',
  in_development: 'En développement',
  functional: 'Fonctionnel',
  in_production: 'En production'
}

export const PROJECT_STATUS_COLORS: Record<ProjectStatus, string> = {
  initialized: 'bg-slate-500',
  in_development: 'bg-amber-500',
  functional: 'bg-emerald-500',
  in_production: 'bg-blue-600'
}

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  backlog: 'Backlog',
  todo: 'À faire',
  in_progress: 'En cours',
  review: 'Review',
  done: 'Terminé'
}
