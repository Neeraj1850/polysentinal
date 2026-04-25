import AgentMessage from './AgentMessage'
import SimulationCard from '../execution/SimulationCard'
import LoadingDots from '../shared/LoadingDots'
import type { AgentRun } from '../../types/agent'

interface AgentDebateProps {
  run: AgentRun
}

function AgentDebate({ run }: AgentDebateProps) {
  const roles: Array<{ key: 'research' | 'risk' | 'execution'; title: string }> = [
    { key: 'research', title: 'Research' },
    { key: 'risk', title: 'Risk Assessment' },
    { key: 'execution', title: 'Execution Plan' }
  ]

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      {roles.map((role) => {
        const messages = run.messages.filter((message) => message.role === role.key)
        return (
          <section key={role.key} className="panel flex min-h-[420px] flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold tracking-tight text-white">{role.title}</h3>
              {run.status !== 'complete' && messages.length === 0 ? <LoadingDots /> : null}
            </div>
            <div className="flex flex-1 flex-col gap-4">
              {messages.map((message) => <AgentMessage key={message.id} message={message} />)}
              {role.key === 'execution' && run.simulation ? <SimulationCard simulation={run.simulation} /> : null}
            </div>
          </section>
        )
      })}
    </div>
  )
}

export default AgentDebate
