import { ipcMain, dialog, shell, app } from 'electron'
import {
  getSettings,
  setSetting,
  listProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  listTasks,
  createTask,
  updateTask,
  deleteTask,
  addScreenshot
} from './db'
import { openInIde } from './ide'
import { fetchRepoInfo, cloneRepository, fetchIssue } from './github'
import { requestDeviceCode, pollForAccessToken, fetchGitHubUser } from './oauth'
import { join } from 'path'
import { existsSync, mkdirSync, copyFileSync } from 'fs'
import { v4 as uuidv4 } from 'uuid'

export function registerIpcHandlers() {
  // ---------- Settings ----------
  ipcMain.handle('settings:get', () => getSettings())

  ipcMain.handle('settings:set', (_e, key: string, value: string) => {
    return setSetting(key, value)
  })

  // ---------- Projects ----------
  ipcMain.handle('projects:list', () => listProjects())

  ipcMain.handle('projects:get', (_e, id: string) => getProject(id))

  ipcMain.handle('projects:create', (_e, data: any) => createProject(data))

  ipcMain.handle('projects:update', (_e, id: string, data: any) => updateProject(id, data))

  ipcMain.handle('projects:delete', (_e, id: string) => deleteProject(id))

  // ---------- Tasks ----------
  ipcMain.handle('tasks:list', (_e, projectId: string) => listTasks(projectId))

  ipcMain.handle('tasks:create', (_e, data: any) => createTask(data))

  ipcMain.handle('tasks:update', (_e, id: string, data: any) => updateTask(id, data))

  ipcMain.handle('tasks:delete', (_e, id: string) => deleteTask(id))

  // ---------- Actions ----------
  ipcMain.handle('action:open-folder', async (_e, path: string) => {
    if (!path || !existsSync(path)) {
      return { success: false, error: 'Dossier introuvable' }
    }
    await shell.openPath(path)
    return { success: true }
  })

  ipcMain.handle('action:open-ide', (_e, path: string, ide: string, custom?: string) => {
    return openInIde(path, ide as any, custom)
  })

  ipcMain.handle('action:open-external', async (_e, url: string) => {
    await shell.openExternal(url)
    return true
  })

  ipcMain.handle('action:select-folder', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory']
    })
    if (result.canceled || result.filePaths.length === 0) return null
    return result.filePaths[0]
  })

  ipcMain.handle('action:select-image', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'] }]
    })
    if (result.canceled || result.filePaths.length === 0) return null
    return result.filePaths[0]
  })

  // ---------- Screenshots ----------
  ipcMain.handle(
    'screenshots:add',
    (_e, projectId: string, sourcePath: string, caption?: string) => {
      const userData = app.getPath('userData')
      const screensDir = join(userData, 'screenshots', projectId)
      if (!existsSync(screensDir)) {
        mkdirSync(screensDir, { recursive: true })
      }

      const id = uuidv4()
      const ext = sourcePath.split('.').pop() || 'png'
      const destPath = join(screensDir, `${id}.${ext}`)
      copyFileSync(sourcePath, destPath)

      return addScreenshot(projectId, destPath, caption)
    }
  )

  // ---------- GitHub ----------
  ipcMain.handle('github:fetch-repo', async (_e, urlOrSlug: string) => {
    return fetchRepoInfo(urlOrSlug)
  })

  ipcMain.handle(
    'github:clone',
    async (_e, cloneUrl: string, targetParentDir: string, repoName: string) => {
      return cloneRepository(cloneUrl, targetParentDir, repoName)
    }
  )

  ipcMain.handle(
    'github:fetch-issue',
    async (_e, owner: string, repo: string, issueNumber: number) => {
      return fetchIssue(owner, repo, issueNumber)
    }
  )

  // ---------- OAuth Device Flow ----------
  ipcMain.handle('oauth:start', async (_e, clientId: string) => {
    return requestDeviceCode(clientId)
  })

  ipcMain.handle(
    'oauth:poll',
    async (_e, clientId: string, deviceCode: string, interval: number, expiresIn: number) => {
      return pollForAccessToken(clientId, deviceCode, interval, expiresIn)
    }
  )

  ipcMain.handle('oauth:verify', async (_e, token: string) => {
    return fetchGitHubUser(token)
  })

  ipcMain.handle('oauth:logout', () => {
    setSetting('githubToken', '')
    setSetting('githubLogin', '')
    return true
  })
}
