/// <reference types="vite/client" />

interface Window {
  api: {
    getSettings: () => Promise<{
      githubToken: string | null
      oauthClientId: string | null
      githubLogin: string | null
      defaultIde: string
      theme: string
    }>
    setSetting: (key: string, value: string) => Promise<boolean>
    listProjects: () => Promise<any[]>
    getProject: (id: string) => Promise<any>
    createProject: (data: any) => Promise<string>
    updateProject: (id: string, data: any) => Promise<boolean>
    deleteProject: (id: string) => Promise<boolean>
    listTasks: (projectId: string) => Promise<any[]>
    createTask: (data: any) => Promise<string>
    updateTask: (id: string, data: any) => Promise<boolean>
    deleteTask: (id: string) => Promise<boolean>
    openFolder: (path: string) => Promise<{ success: boolean; error?: string }>
    openIde: (
      path: string,
      ide: string,
      custom?: string
    ) => Promise<{ success: boolean; error?: string }>
    openExternal: (url: string) => Promise<boolean>
    selectFolder: () => Promise<string | null>
    selectImage: () => Promise<string | null>
    addScreenshot: (
      projectId: string,
      sourcePath: string,
      caption?: string
    ) => Promise<any>
    fetchGitHubRepo: (urlOrSlug: string) => Promise<
      | {
          success: true
          data: {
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
        }
      | { success: false; error: string }
    >
    cloneGitHubRepo: (
      cloneUrl: string,
      targetParentDir: string,
      repoName: string
    ) => Promise<{ success: boolean; path?: string; error?: string }>
    fetchGitHubIssue: (
      owner: string,
      repo: string,
      issueNumber: number
    ) => Promise<
      | {
          success: true
          data: {
            number: number
            title: string
            body: string | null
            state: 'open' | 'closed'
            htmlUrl: string
            user: string | null
            assignees: string[]
            labels: { name: string; color: string }[]
            createdAt: string
            updatedAt: string
            isPullRequest: boolean
          }
        }
      | { success: false; error: string }
    >
    oauthStart: (clientId: string) => Promise<
      | {
          success: true
          data: {
            device_code: string
            user_code: string
            verification_uri: string
            expires_in: number
            interval: number
          }
        }
      | { success: false; error: string }
    >
    oauthPoll: (
      clientId: string,
      deviceCode: string,
      interval: number,
      expiresIn: number
    ) => Promise<
      | { success: true; token: string; scope: string }
      | { success: false; error: string }
    >
    oauthVerify: (token: string) => Promise<
      | { success: true; login: string; name: string | null; avatarUrl: string }
      | { success: false; error: string }
    >
    oauthLogout: () => Promise<boolean>
  }
}

