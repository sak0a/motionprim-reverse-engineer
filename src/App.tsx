import { Routes, Route, NavLink } from 'react-router'
import OriginalPage from './pages/OriginalPage'
import ClonedPage from './pages/ClonedPage'

function App() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <nav className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-6 py-3">
          <h1 className="mr-8 text-lg font-semibold">Motion Primitives RE</h1>
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `rounded-md px-3 py-1 text-sm transition ${isActive ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'}`
            }
          >
            Original
          </NavLink>
          <NavLink
            to="/cloned"
            className={({ isActive }) =>
              `rounded-md px-3 py-1 text-sm transition ${isActive ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'}`
            }
          >
            Cloned
          </NavLink>
        </div>
      </nav>
      <main className="mx-auto max-w-5xl px-6 py-12">
        <Routes>
          <Route path="/" element={<OriginalPage />} />
          <Route path="/cloned" element={<ClonedPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
