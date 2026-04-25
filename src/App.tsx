import { Navigate, Route, Routes } from 'react-router-dom'
import { BrowserRouter } from 'react-router-dom'
import AppShell from './components/layout/AppShell'
import Audit from './pages/Audit'
import AgentRun from './pages/AgentRun'
import Dashboard from './pages/Dashboard'
import Policies from './pages/Policies'
import Settings from './pages/Settings'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/policies" element={<Policies />} />
          <Route path="/run/:runId" element={<AgentRun />} />
          <Route path="/audit" element={<Audit />} />
          <Route path="/audit/:runId" element={<Audit />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
