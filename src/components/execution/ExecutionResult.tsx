import type { TxReceipt } from '../../types/execution'

interface ExecutionResultProps {
  receipt: TxReceipt
}

function ExecutionResult({ receipt }: ExecutionResultProps) {
  return (
    <div className="panel">
      <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Execution Result</p>
      <p className="mt-2 font-mono text-sm text-white">{receipt.hash}</p>
      <p className="mt-2 text-sm text-zinc-400">Gas used {receipt.gasUsed} · Status {receipt.status}</p>
      <a className="mt-3 inline-flex text-sm text-white underline" href={receipt.explorerUrl} rel="noreferrer" target="_blank">
        View explorer
      </a>
    </div>
  )
}

export default ExecutionResult
