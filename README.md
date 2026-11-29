# DevFollowUp

Application de suivi de projets de développement (local + GitHub).

## Stack

- **Electron** + **React** + **TypeScript** + **Vite** + **Tailwind CSS**
- **SQLite** (better-sqlite3) pour le stockage local
- **@octokit/rest** pour l’API GitHub (Issues / PR)

## Fonctionnalités MVP

- Dashboard des projets avec statut (Initialisé / En développement / Fonctionnel / En production)
- Vue projet avec board Kanban (Backlog → À faire → En cours → Review → Terminé)
- Ouverture du dossier local et de l’IDE (IntelliJ / VS Code / …) configurable par projet
- Lien vers le repo GitHub + Issues
- Configuration du Personal Access Token GitHub avec guide intégré
- Screenshots associés aux projets (structure prête)

## Démarrage

```bash
cd DevFollowUp
npm install
npm run dev
```

## Packaging

```bash
npm run build
npm run package:win   # Windows
npm run package:mac   # macOS
```

## Structure

```
src/
  main/          # Processus principal Electron (DB, IPC, IDE)
  preload/       # Bridge sécurisé
  renderer/      # UI React
    src/
      pages/     # Dashboard, ProjectDetail, NewProject, Settings
      types/     # Types partagés
```


## Current screen in development

![baord 0 v0.jpg](docs/maquettes/baord%200%20v0.jpg)

![baord 1 v0.jpg](docs/maquettes/baord%201%20v0.jpg)

![baord 2 v0.jpg](docs/maquettes/baord%202%20v0.jpg)




## Prochaines étapes

1. Intégration réelle des Issues / PR GitHub (affichage dans le board)
2. Support des GitHub Projects v2 (GraphQL)
3. Gestion des screenshots (protocole custom pour afficher les images locales)
4. Drag & drop sur le board Kanban
5. Packaging et icônes
```
