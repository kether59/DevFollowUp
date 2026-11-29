import { Routes, Route, NavLink } from 'react-router-dom'
import { LayoutDashboard, Settings, FolderPlus } from 'lucide-react'
import Dashboard from './pages/Dashboard'
import ProjectDetail from './pages/ProjectDetail'
import SettingsPage from './pages/Settings'
import NewProject from './pages/NewProject'
import EditProject from './pages/EditProject'

function App() {
  return (
    <div className="flex h-screen bg-[#f4f1ea]">
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 border-r border-stone-300/80 bg-[#ebe6db] flex flex-col">
        <div className="px-5 py-5 border-b border-stone-300/70">
          <h1 className="text-lg font-bold tracking-tight text-slate-800">
            Dev<span className="text-sky-600">FollowUp</span>
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">Suivi de projets</p>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white text-sky-700 shadow-sm border border-stone-200'
                  : 'text-stone-600 hover:bg-white/70 hover:text-slate-800'
              }`
            }
          >
            <LayoutDashboard size={18} />
            Mes projets
          </NavLink>

          <NavLink
            to="/new"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white text-sky-700 shadow-sm border border-stone-200'
                  : 'text-stone-600 hover:bg-white/70 hover:text-slate-800'
              }`
            }
          >
            <FolderPlus size={18} />
            Nouveau projet
          </NavLink>

          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white text-sky-700 shadow-sm border border-stone-200'
                  : 'text-stone-600 hover:bg-white/70 hover:text-slate-800'
              }`
            }
          >
            <Settings size={18} />
            Paramètres
          </NavLink>
        </nav>

        <div className="p-4 border-t border-stone-300/70 text-xs text-stone-500">
          v0.1.0 · MVP
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto whiteboard-bg">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/project/:id" element={<ProjectDetail />} />
          <Route path="/project/:id/edit" element={<EditProject />} />
          <Route path="/new" element={<NewProject />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
