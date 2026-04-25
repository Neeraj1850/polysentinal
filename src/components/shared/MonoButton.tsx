import type { ButtonHTMLAttributes, PropsWithChildren } from 'react'

interface MonoButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost'
}

function MonoButton({
  children,
  className = '',
  type = 'button',
  variant = 'primary',
  ...props
}: PropsWithChildren<MonoButtonProps>) {
  const base = 'inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition'
  const style =
    variant === 'primary'
      ? 'bg-white text-black hover:bg-zinc-200 disabled:bg-zinc-800 disabled:text-zinc-500'
      : 'border border-zinc-700 text-zinc-300 hover:bg-zinc-900 disabled:text-zinc-600'

  return (
    <button className={`${base} ${style} ${className}`.trim()} type={type} {...props}>
      {children}
    </button>
  )
}

export default MonoButton
