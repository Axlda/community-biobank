export default function Header({ path }: { path: string }) {
  return (
   <header className="border-b border-stone-300 bg-white">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5"
        >
          <a href="/" className="text-lg font-semibold text-emerald-900">
            Community Biobank
          </a>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
            <a
              href="/medication-help"
              aria-current={path === '/medication-help' ? 'page' : undefined}
              className="hover:underline aria-[current=page]:underline"
            >
              Medication help
            </a>
            <a
              href="/studies"
              aria-current={path === '/studies' ? 'page' : undefined}
              className="hover:underline aria-[current=page]:underline"
            >
              Research studies
            </a>
          </div>
        </nav>
      </header>
  )
}