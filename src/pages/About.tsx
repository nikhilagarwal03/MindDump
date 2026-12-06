import { Code2, Play, FileText, ArrowUpRight } from 'lucide-react'
import { cn } from '../lib/utils'
import { PROJECT_LINKS, PROJECT_METADATA } from '../data/projectLinks'
import type { ProjectLinkKey } from '../data/projectLinks'

/* ================================================================
   Icon mapping for project links
   ================================================================ */
const LINK_ICONS: Record<ProjectLinkKey, React.ElementType> = {
  github: Code2,
  youtube: Play,
  pitchDeck: FileText,
}

/* ================================================================
   About — page root
   ================================================================ */
export default function About() {
  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <header className="flex flex-col gap-2 px-1">
        <p className="font-mono text-[13px] text-[var(--muted)]">
          About the project
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold leading-tight tracking-[-0.03em] text-[var(--ink)]">
          A little more about MindDump.
        </h1>
        <p className="text-[15px] text-[var(--muted)] leading-relaxed">
          Built around a simple idea: your mind shouldn&apos;t have to hold everything.
        </p>
      </header>

      {/* Product identity */}
      <section aria-labelledby="identity-heading" className="flex flex-col gap-3">
        <div className="rounded-[24px] bg-card px-6 py-6 shadow-[var(--shadow-faint)] flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <img
              src="/favicon.svg"
              alt=""
              aria-hidden="true"
              className="h-8 w-8 shrink-0"
            />
            <h2 id="identity-heading" className="text-lg font-semibold text-[var(--ink)] tracking-tight">
              MindDump
            </h2>
          </div>
          <p className="text-sm font-medium text-[var(--muted)]">
            Clarity for an overcrowded mind.
          </p>
          <p className="text-[15px] text-[var(--ink)] leading-relaxed pt-1">
            MindDump is a voice-first space to get thoughts out of your head, organize what&apos;s on your mind, and find clarity without the effort of sorting everything yourself.
          </p>
        </div>
      </section>

      {/* Product philosophy */}
      <section aria-labelledby="philosophy-heading" className="flex flex-col gap-3">
        <h2
          id="philosophy-heading"
          className="px-1 font-mono text-[13px] text-[var(--muted)]"
        >
          Why it exists
        </h2>
        <div className="rounded-[24px] bg-card px-6 py-5 shadow-[var(--shadow-faint)]">
          <p className="text-[15px] text-[var(--ink)] leading-[1.7]">
            Sometimes your head is full of things that don&apos;t belong together — tasks, ideas, worries, plans, random thoughts. Writing them down shouldn&apos;t become another task. MindDump is an experiment in making it easier to let everything out and figure out what matters.
          </p>
        </div>
      </section>

      {/* Product demo video */}
      <section aria-labelledby="demo-heading" className="flex flex-col gap-3">
        <h2
          id="demo-heading"
          className="px-1 font-mono text-[13px] text-[var(--muted)]"
        >
          Product demo
        </h2>
        <div className="rounded-[24px] bg-card p-3 sm:p-4 shadow-[var(--shadow-faint)]">
          <div className="aspect-video w-full overflow-hidden rounded-[16px] bg-[var(--inset)]">
            <iframe
              src="https://www.youtube-nocookie.com/embed/M4uS-3uw9Zk"
              title="MindDump product demo"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        </div>
      </section>

      {/* Project status — understated metadata */}
      <section aria-labelledby="status-heading" className="flex flex-col gap-3">
        <h2
          id="status-heading"
          className="px-1 font-mono text-[13px] text-[var(--muted)]"
        >
          Project status
        </h2>
        <dl className="rounded-[20px] bg-card px-6 py-4 shadow-[var(--shadow-faint)] flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <div className="flex items-center gap-2">
            <dt className="text-[var(--muted)]">Status:</dt>
            <dd className="font-medium text-[var(--ink)]">{PROJECT_METADATA.status}</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt className="text-[var(--muted)]">Stage:</dt>
            <dd className="font-medium text-[var(--ink)]">{PROJECT_METADATA.stage}</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt className="text-[var(--muted)]">Version:</dt>
            <dd className="font-mono text-xs font-medium text-[var(--ink)]">{PROJECT_METADATA.version}</dd>
          </div>
        </dl>
      </section>

      {/* Project links */}
      <section aria-labelledby="links-heading" className="flex flex-col gap-3">
        <h2
          id="links-heading"
          className="px-1 font-mono text-[13px] text-[var(--muted)]"
        >
          Project links
        </h2>

        <div className="rounded-[24px] bg-card p-3 shadow-[var(--shadow-faint)]">
          <ul
            role="list"
            className="divide-y divide-[var(--line)] list-none p-0 m-0"
          >
            {PROJECT_LINKS.map((link) => {
              const Icon = LINK_ICONS[link.key]
              const isAvailable = Boolean(link.url)

              const content = (
                <>
                  <div className="flex items-start gap-3.5 min-w-0">
                    <Icon
                      size={17}
                      strokeWidth={1.75}
                      aria-hidden="true"
                      className={cn(
                        'shrink-0 mt-0.5 transition-colors duration-150',
                        isAvailable
                          ? 'text-[var(--muted)] group-hover:text-[var(--ink)]'
                          : 'text-[var(--muted)]/60',
                      )}
                    />
                    <div className="min-w-0 flex flex-col gap-0.5">
                      <span
                        className={cn(
                          'text-[15px] font-medium leading-snug',
                          isAvailable ? 'text-[var(--ink)]' : 'text-[var(--ink)]/75',
                        )}
                      >
                        {link.label}
                      </span>
                      <span className="text-xs text-[var(--muted)]">
                        {link.description}
                      </span>
                    </div>
                  </div>

                  {isAvailable ? (
                    <ArrowUpRight
                      size={15}
                      strokeWidth={1.75}
                      aria-hidden="true"
                      className="shrink-0 text-[var(--muted)]/60 group-hover:text-[var(--ink)] transition-colors duration-150"
                    />
                  ) : (
                    <span className="shrink-0 font-mono text-xs text-[var(--muted)]">
                      Coming soon
                    </span>
                  )}
                </>
              )

              return (
                <li key={link.key}>
                  {isAvailable && link.url ? (
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        'group flex items-center justify-between gap-4 px-4 py-3.5 rounded-[14px] no-underline',
                        'hover:bg-[var(--ink)]/[0.03] transition-colors duration-150',
                        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--mic)]',
                      )}
                    >
                      {content}
                    </a>
                  ) : (
                    <div
                      aria-disabled="true"
                      className="flex items-center justify-between gap-4 px-4 py-3.5"
                    >
                      {content}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </section>
    </div>
  )
}
