import { useState } from 'react'
import ModuleTeachersPage from './pages/ModuleTeachersPage'
import ModulesPage from './pages/ModulesPage'
import StudentsPage from './pages/StudentsPage'
import TeachersPage from './pages/TeachersPage'
import './App.css'

const NAV_ITEMS = [
  { id: 'teachers', label: 'Docentes' },
  { id: 'students', label: 'Estudiantes' },
  { id: 'modules', label: 'Módulos' },
  { id: 'assignments', label: 'Docente – Módulo' },
]

function App() {
  const [page, setPage] = useState('teachers')

  function navigate(nextPage) {
    setPage(nextPage)
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="app-name">Gestión Académica</div>
          <nav className="nav" aria-label="Navegación principal">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-item${page === item.id ? ' active' : ''}`}
                onClick={() => navigate(item.id)}
                aria-current={page === item.id ? 'page' : undefined}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="content">
        {page === 'teachers' && <TeachersPage />}
        {page === 'students' && <StudentsPage />}
        {page === 'modules' && <ModulesPage />}
        {page === 'assignments' && <ModuleTeachersPage />}
      </main>
    </div>
  )
}

export default App
