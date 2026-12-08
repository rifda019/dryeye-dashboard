import { ReactNode } from 'react'
import { cls } from '../../lib/format'

const tones: Record<string, string> = {
  primary: 'bg-primary/10 text-primary', mint: 'bg-mint/15 text-emerald-600 dark:text-mint', amber: 'bg-amber/20 text-amber-700 dark:text-amber',
  rose: 'bg-rose/15 text-pink-600 dark:text-rose', sky: 'bg-sky/15 text-sky-600 dark:text-sky', violet: 'bg-violet/15 text-violet-600 dark:text-violet',
  gray: 'bg-soft text-muted',
}
export function Badge({ children, tone = 'gray', dot, className }: { children: ReactNode; tone?: keyof typeof tones; dot?: boolean; className?: string }) {
  return <span className={cls('chip', tones[tone], className)}>{dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}{children}</span>
}
export const TargetBadge = ({ v }: { v: string | number }) => {
  const pos = v === 'Y' || v === 1 || v === '1' || v === '+1'
  return <Badge tone={pos ? 'rose' : 'mint'} dot>{pos ? 'Positive · Dry Eye' : 'Negative · No Dry Eye'}</Badge>
}
export const SigBadge = ({ sig }: { sig: boolean }) => <Badge tone={sig ? 'mint' : 'gray'} dot>{sig ? 'Significant' : 'Not Significant'}</Badge>
