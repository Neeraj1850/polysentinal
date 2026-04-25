import * as Dialog from '@radix-ui/react-dialog'
import MonoButton from '../shared/MonoButton'
import SimulationCard from './SimulationCard'
import type { SimulationResult } from '../../types/execution'

interface TxConfirmModalProps {
  open: boolean
  isSubmitting: boolean
  simulation?: SimulationResult
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

function TxConfirmModal({
  open,
  isSubmitting,
  simulation,
  onOpenChange,
  onConfirm
}: TxConfirmModalProps) {
  return (
    <Dialog.Root onOpenChange={onOpenChange} open={open}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/80" />
        <Dialog.Content className="fixed left-1/2 top-1/2 w-[min(520px,92vw)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-zinc-800 bg-surface p-6">
          <Dialog.Title className="font-semibold tracking-tight text-white">Approve & Execute</Dialog.Title>
          {simulation ? <div className="mt-4"><SimulationCard simulation={simulation} /></div> : null}
          <p className="mt-4 text-sm text-zinc-400">
            Sign and send the transaction when you are ready. Review route validity, price impact, and slippage before continuing.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <MonoButton onClick={() => onOpenChange(false)} variant="ghost">Cancel</MonoButton>
            <MonoButton disabled={isSubmitting} onClick={onConfirm}>
              {isSubmitting ? 'Sending…' : 'Sign & Send'}
            </MonoButton>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export default TxConfirmModal
