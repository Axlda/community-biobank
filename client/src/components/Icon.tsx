import type { ReactNode } from 'react'

const paths = {
  mark: <><path d="M12 5v14M5 12h14" /><circle cx="12" cy="12" r="10" /></>,
  arrow: <><path d="M4 12h15m-6-6 6 6-6 6" /></>,
  back: <path d="M20 12H5m6 6-6-6 6-6" />,
  moon: <path d="M20.8 15A9.1 9.1 0 0 1 9 3.2 9.1 9.1 0 1 0 20.8 15Z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4" /></>,
  users: <><circle cx="10" cy="8" r="3" /><path d="M3 20v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2m0-15a3 3 0 0 1 0 6m4 9v-2a4 4 0 0 0-2-3.5" /></>,
  book: <><path d="M12 6v14m0-14C9 3 5 4 3 4v14c4-1 7 0 9 2 2-2 5-3 9-2V4c-2 0-6-1-9 2Z" /></>,
  pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" /></>,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
  external: <path d="M13 5h6v6m0-6-8 8m6 0v6H5V7h6" />,
  refresh: <><path d="M20 7v5h-5m4.5-.5A7.5 7.5 0 1 0 18 17" /></>,
} satisfies Record<string, ReactNode>

export default function Icon({ name, size = 18 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}
