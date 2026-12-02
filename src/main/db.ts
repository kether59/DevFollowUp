import { app } from 'electron'
import { join } from 'path'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs'
import { v4 as uuidv4 } from 'uuid'

export interface DbProject {
  id: string
  name: string
  description: string | null
  status: string
  localPath: string | null
  githubOwner: string | null
  githubRepo: string | null
  githubProjectNumber: number | null
  ide: string
  customIdeCommand: string | null
  lastTicketTitle: string | null
  lastTicketId: string | null
  color: string | null
  createdAt: string
  updatedAt: string
}

export interface DbTask {
  id: string
  projectId: string
  title: string
  description: string | null
  status: string
  priority: string | null
  githubIssueNumber: number | null
  githubIssueUrl: string | null
  assignee: string | null
  dueDate: string | null
  createdAt: string
  updatedAt: string
}

export interface DbScreenshot {
  id: string
  projectId: string
  path: string
  caption: string | null
  createdAt: string
}

interface Store {
  settings: Record<string, string>
  projects: DbProject[]
  tasks: DbTask[]
  screenshots: DbScreenshot[]
}

let store: Store = {
  settings: {
    githubToken: '',
    oauthClientId: '',
    githubLogin: '',
    defaultIde: 'idea',
    theme: 'system'
  },
  projects: [],
  tasks: [],
  screenshots: []
}

let dbPath = ''

function now() {
  return new Date().toISOString()
}

function save() {
  writeFileSync(dbPath, JSON.stringify(store, null, 2), 'utf-8')
}

function load() {
  if (existsSync(dbPath)) {
    try {
      const raw = readFileSync(dbPath, 'utf-8')
      const data = JSON.parse(raw)
      store = {
        settings: { ...store.settings, ...(data.settings || {}) },
        projects: data.projects || [],
        tasks: data.tasks || [],
        screenshots: data.screenshots || []
      }
    } catch (e) {
      console.error('[DB] Failed to load store, starting fresh', e)
    }
  }
}

export function initDatabase(): void {
  const userDataPath = app.getPath('userData')
  const dbDir = join(userDataPath, 'data')
  if (!existsSync(dbDir)) {
    mkdirSync(dbDir, { recursive: true })
  }
  dbPath = join(dbDir, 'devfollowup.json')
  load()
  console.log('[DB] JSON store ready at', dbPath)
}

// ---------- Settings ----------
export function getSettings() {
  return {
    githubToken: store.settings.githubToken || null,
    oauthClientId: store.settings.oauthClientId || null,
    githubLogin: store.settings.githubLogin || null,
    defaultIde: store.settings.defaultIde || 'idea',
    theme: store.settings.theme || 'system'
  }
}

export function setSetting(key: string, value: string) {
  store.settings[key] = value
  save()
  return true
}

// ---------- Projects ----------
export function listProjects() {
  return store.projects
    .slice()
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map((p) => ({
      ...p,
      screenshots: store.screenshots
        .filter((s) => s.projectId === p.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    }))
}

export function getProject(id: string) {
  const p = store.projects.find((x) => x.id === id)
  if (!p) return null
  return {
    ...p,
    screenshots: store.screenshots
      .filter((s) => s.projectId === p.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }
}

export function createProject(data: Partial<DbProject>) {
  const id = uuidv4()
  const ts = now()
  const project: DbProject = {
    id,
    name: data.name || 'Sans nom',
    description: data.description ?? null,
    status: data.status || 'initialized',
    localPath: data.localPath ?? null,
    githubOwner: data.githubOwner ?? null,
    githubRepo: data.githubRepo ?? null,
    githubProjectNumber: data.githubProjectNumber ?? null,
    ide: data.ide || 'idea',
    customIdeCommand: data.customIdeCommand ?? null,
    lastTicketTitle: null,
    lastTicketId: null,
    color: data.color ?? null,
    createdAt: ts,
    updatedAt: ts
  }
  store.projects.push(project)
  save()
  return id
}

export function updateProject(id: string, data: Partial<DbProject>) {
  const idx = store.projects.findIndex((p) => p.id === id)
  if (idx === -1) return false
  store.projects[idx] = {
    ...store.projects[idx],
    ...data,
    updatedAt: now()
  }
  save()
  return true
}

export function deleteProject(id: string) {
  store.projects = store.projects.filter((p) => p.id !== id)
  store.tasks = store.tasks.filter((t) => t.projectId !== id)
  store.screenshots = store.screenshots.filter((s) => s.projectId !== id)
  save()
  return true
}

// ---------- Tasks ----------
export function listTasks(projectId: string) {
  return store.tasks
    .filter((t) => t.projectId === projectId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export function createTask(data: Partial<DbTask> & { projectId: string; title: string }) {
  const id = uuidv4()
  const ts = now()
  const task: DbTask = {
    id,
    projectId: data.projectId,
    title: data.title,
    description: data.description ?? null,
    status: data.status || 'todo',
    priority: data.priority ?? null,
    githubIssueNumber: data.githubIssueNumber ?? null,
    githubIssueUrl: data.githubIssueUrl ?? null,
    assignee: data.assignee ?? null,
    dueDate: data.dueDate ?? null,
    createdAt: ts,
    updatedAt: ts
  }
  store.tasks.push(task)

  // Update last ticket on project
  const pIdx = store.projects.findIndex((p) => p.id === data.projectId)
  if (pIdx !== -1) {
    store.projects[pIdx].lastTicketTitle = data.title
    store.projects[pIdx].lastTicketId = id
    store.projects[pIdx].updatedAt = ts
  }

  save()
  return id
}

export function updateTask(id: string, data: Partial<DbTask>) {
  const idx = store.tasks.findIndex((t) => t.id === id)
  if (idx === -1) return false

  store.tasks[idx] = {
    ...store.tasks[idx],
    ...data,
    updatedAt: now()
  }

  // Keep last ticket in sync
  const task = store.tasks[idx]
  const pIdx = store.projects.findIndex((p) => p.id === task.projectId)
  if (pIdx !== -1) {
    store.projects[pIdx].lastTicketTitle = task.title
    store.projects[pIdx].lastTicketId = task.id
    store.projects[pIdx].updatedAt = now()
  }

  save()
  return true
}

export function deleteTask(id: string) {
  store.tasks = store.tasks.filter((t) => t.id !== id)
  save()
  return true
}

// ---------- Screenshots ----------
export function addScreenshot(
  projectId: string,
  path: string,
  caption?: string | null
) {
  const id = uuidv4()
  const ts = now()
  const shot: DbScreenshot = {
    id,
    projectId,
    path,
    caption: caption ?? null,
    createdAt: ts
  }
  store.screenshots.push(shot)
  save()
  return shot
}
