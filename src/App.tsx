import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import Jeera from './Jeera'
import JeeraReport from './JeeraReport'
import ErrorBoundary from './ErrorBoundary'
import { ThemeProvider, useTheme } from './ThemeContext'

function Breadcrumbs() {
  const location = useLocation()
  const pathnames = location.pathname.split('/').filter(x => x)

  const breadcrumbNameMap: Record<string, string> = {
    'jeera': 'Jeera',
    'jeera-report': 'Jeera Report'
  }

  return (
    <nav aria-label="breadcrumb" style={{ marginBottom: 20, fontSize: 14, color: '#666' }}>
      <Link to="/" style={{ textDecoration: 'none', color: '#4f46e5' }}>Home</Link>
      {pathnames.map((name, index) => {
        const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`
        const isLast = index === pathnames.length - 1
        return (
          <span key={name}>
            {' > '}
            {isLast ? (
              <span style={{ fontWeight: 'bold' }}>{breadcrumbNameMap[name] || name}</span>
            ) : (
              <Link to={routeTo} style={{ textDecoration: 'none', color: '#4f46e5' }}>
                {breadcrumbNameMap[name] || name}
              </Link>
            )}
          </span>
        )
      })}
    </nav>
  )
}

function AppShell() {
  const { background, textColor, theme, toggleTheme } = useTheme()

  const getHelpText = () => {
    const path = window.location.pathname
    let helpText = 'Common features:\n- Dark/Light mode toggle in the top navigation\n- All data is saved automatically\n'

    if (path === '/' || path === '/jeera') {
      helpText += '\nJeera Page:\n- Add, edit, and delete tasks\n- Track task status: To Do, In Progress, Done\n- Set priority and assign tasks\n- Add reasons for in-progress tasks\n- Mark fixes as temporary or permanent'
    } else if (path === '/jeera-report') {
      helpText += '\nJeera Report Page:\n- View task statistics and summaries\n- See tasks by status, priority, and day\n- Download PDF reports\n- Overview of permanent vs temporary fixes'
    }

    alert(helpText)
  }

  return (
    <div style={{ minHeight: '100vh', background, color: textColor }}>
      <Router>
        <nav style={{ padding: '12px 20px', backgroundColor: theme === 'light' ? '#4f46e5' : '#1f2937', borderRadius: 12, margin: '14px auto', maxWidth: 960, color: '#fff', boxShadow: '0 8px 20px rgba(15, 23, 42, 0.35)' }}>
          <Link to="/" style={{ marginRight: '20px', color: '#f8fafc', fontWeight: 600, textDecoration: 'none' }}>Jeera</Link>
          <Link to="/jeera-report" style={{ marginRight: '20px', color: '#f8fafc', fontWeight: 600, textDecoration: 'none' }}>Jeera Report</Link>
          <button onClick={getHelpText} style={{ marginRight: '20px', backgroundColor: '#fbbf24', border: 'none', borderRadius: 8, color: '#1e3a8a', padding: '6px 14px', cursor: 'pointer', fontWeight: 700 }}>
            Help
          </button>
          <button onClick={toggleTheme} style={{ float: 'right', backgroundColor: theme === 'light' ? '#fbbf24' : '#22d3ee', border: 'none', borderRadius: 8, color: '#111827', padding: '6px 14px', cursor: 'pointer', fontWeight: 700 }}>
            Switch to {theme === 'light' ? 'dark' : 'light'} mode
          </button>
        </nav>
        <div style={{ maxWidth: 960, margin: '0 auto', padding: '0 20px' }}>
          <Breadcrumbs />
          <Routes>
            <Route path="/" element={<Jeera />} />
            <Route path="/jeera" element={<Jeera />} />
            <Route path="/jeera-report" element={<JeeraReport />} />
            <Route path="*" element={<div style={{ padding: 20 }}><h1>404 Not Found</h1><p>Check your URL or return to <Link to="/">Jeera</Link>.</p></div>} />
          </Routes>
        </div>
      </Router>
    </div>
  )
}

function App() {
  return (
    <ThemeProvider>
      <ErrorBoundary>
        <AppShell />
      </ErrorBoundary>
    </ThemeProvider>
  )
}

export default App