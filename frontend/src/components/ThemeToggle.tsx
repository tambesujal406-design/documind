import type { ComponentType } from 'react'
import { Monitor, Moon, Sun } from 'lucide-react'
import type { ThemePreference } from '../theme.ts'

type Option = {
  value: ThemePreference
  label: string
  icon: ComponentType<{ className?: string; 'aria-hidden'?: 'true' }>
}

const OPTIONS: readonly Option[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'dark', label: 'Dark', icon: Moon },
]

type Props = {
  preference: ThemePreference
  onChange: (next: ThemePreference) => void
}

/** Three small buttons: light, follow the system, dark. The selected one is announced as "pressed". */
export function ThemeToggle({ preference, onChange }: Props) {
  return (
    <div
      role="group"
      aria-label="Colour theme"
      className="inline-flex items-center rounded-full border border-line bg-surface p-0.5"
    >
      {OPTIONS.map(({ value, label, icon: Icon }) => {
        const selected = preference === value
        return (
          <button
            key={value}
            type="button"
            aria-pressed={selected}
            title={label}
            onClick={() => onChange(value)}
            className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
              selected ? 'bg-brand-soft text-brand-strong' : 'text-ink-faint hover:text-ink'
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">{label}</span>
          </button>
        )
      })}
    </div>
  )
}
