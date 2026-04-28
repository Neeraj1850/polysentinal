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
  const style =
    variant === 'primary'
      ? 'bg-white text-black hover:bg-zinc-200 font-medium px-4 py-2 rounded-lg text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed'
      : 'border border-zinc-700 text-zinc-300 hover:bg-zinc-900 hover:text-white px-4 py-2 rounded-lg text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed'

  return (
    <button className={`${style} ${className}`.trim()} type={type} {...props}>
      {children}
    </button>
  )
}

export default MonoButton
