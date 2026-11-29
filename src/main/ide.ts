import { spawn } from 'child_process'
import { platform } from 'os'
import { existsSync } from 'fs'

export type IdeType = 'idea' | 'code' | 'webstorm' | 'pycharm' | 'custom'

/**
 * Open a folder in the configured IDE.
 * Returns true if the command was launched successfully.
 */
export function openInIde(
  path: string,
  ide: IdeType,
  customCommand?: string | null
): { success: boolean; error?: string } {
  if (!path || !existsSync(path)) {
    return { success: false, error: `Le chemin n'existe pas : ${path}` }
  }

  const isWin = platform() === 'win32'
  const isMac = platform() === 'darwin'

  let command: string
  let args: string[] = [path]

  switch (ide) {
    case 'code':
      command = isWin ? 'code.cmd' : 'code'
      break
    case 'idea':
      // IntelliJ Community / Ultimate
      if (isWin) {
        // Common locations or rely on PATH (idea / idea64)
        command = 'idea64.exe'
      } else if (isMac) {
        command = 'idea'
      } else {
        command = 'idea'
      }
      break
    case 'webstorm':
      command = isWin ? 'webstorm64.exe' : 'webstorm'
      break
    case 'pycharm':
      command = isWin ? 'pycharm64.exe' : 'pycharm'
      break
    case 'custom':
      if (!customCommand) {
        return { success: false, error: 'Commande IDE personnalisée non définie' }
      }
      // Allow "command --args" style
      const parts = customCommand.trim().split(/\s+/)
      command = parts[0]
      args = [...parts.slice(1), path]
      break
    default:
      return { success: false, error: `IDE non supporté : ${ide}` }
  }

  try {
    const child = spawn(command, args, {
      detached: true,
      stdio: 'ignore',
      shell: isWin // Windows often needs shell for .cmd / PATH resolution
    })
    child.unref()
    return { success: true }
  } catch (err: any) {
    return {
      success: false,
      error: `Impossible de lancer ${command} : ${err.message}`
    }
  }
}
