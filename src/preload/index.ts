import { contextBridge, ipcRenderer } from 'electron'

const api = {
  // Settings
  getSettings: () => ipcRenderer.invoke('settings:get'),
  setSetting: (key: string, value: string) => ipcRenderer.invoke('settings:set', key, value),

  // Projects
  listProjects: () => ipcRenderer.invoke('projects:list'),
  getProject: (id: string) => ipcRenderer.invoke('projects:get', id),
  createProject: (data: any) => ipcRenderer.invoke('projects:create', data),
  updateProject: (id: string, data: any) => ipcRenderer.invoke('projects:update', id, data),
  deleteProject: (id: string) => ipcRenderer.invoke('projects:delete', id),

  // Tasks
  listTasks: (projectId: string) => ipcRenderer.invoke('tasks:list', projectId),
  createTask: (data: any) => ipcRenderer.invoke('tasks:create', data),
  updateTask: (id: string, data: any) => ipcRenderer.invoke('tasks:update', id, data),
  deleteTask: (id: string) => ipcRenderer.invoke('tasks:delete', id),

  // Actions
  openFolder: (path: string) => ipcRenderer.invoke('action:open-folder', path),
  openIde: (path: string, ide: string, custom?: string) =>
    ipcRenderer.invoke('action:open-ide', path, ide, custom),
  openExternal: (url: string) => ipcRenderer.invoke('action:open-external', url),
  selectFolder: () => ipcRenderer.invoke('action:select-folder'),
  selectImage: () => ipcRenderer.invoke('action:select-image'),

  // Screenshots
  addScreenshot: (projectId: string, sourcePath: string, caption?: string) =>
    ipcRenderer.invoke('screenshots:add', projectId, sourcePath, caption),

  // GitHub
  fetchGitHubRepo: (urlOrSlug: string) => ipcRenderer.invoke('github:fetch-repo', urlOrSlug),
  cloneGitHubRepo: (cloneUrl: string, targetParentDir: string, repoName: string) =>
    ipcRenderer.invoke('github:clone', cloneUrl, targetParentDir, repoName),
  fetchGitHubIssue: (owner: string, repo: string, issueNumber: number) =>
    ipcRenderer.invoke('github:fetch-issue', owner, repo, issueNumber),

  // OAuth
  oauthStart: (clientId: string) => ipcRenderer.invoke('oauth:start', clientId),
  oauthPoll: (clientId: string, deviceCode: string, interval: number, expiresIn: number) =>
    ipcRenderer.invoke('oauth:poll', clientId, deviceCode, interval, expiresIn),
  oauthVerify: (token: string) => ipcRenderer.invoke('oauth:verify', token),
  oauthLogout: () => ipcRenderer.invoke('oauth:logout')
}

contextBridge.exposeInMainWorld('api', api)

export type Api = typeof api
