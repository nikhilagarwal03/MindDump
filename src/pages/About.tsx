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
    <div className="flex flex-col gap-10">
      {/* Header */}
      <header className="flex flex-col gap-2">
        <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          About the project
        </p>
        <h1 className="text-2xl font-semibold leading-snug tracking-tight text-ink">
          A little more about MindDump.
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Built around a simple idea: your mind shouldn&apos;t have to hold everything.
        </p>
      </header>

      {/* Product identity */}
      <section aria-labelledby="identity-heading" className="flex flex-col gap-3">
        <div className="rounded-xl border border-border bg-surface px-6 py-5 shadow-warm-xs flex flex-col gap-2">
          <h2 id="identity-heading" className="text-lg font-semibold text-ink tracking-tight">
            MindDump
          </h2>
          <p className="text-sm font-medium text-forest">
            Clarity for an overcrowded mind.
          </p>
          <p className="text-[15px] text-ink/90 leading-relaxed pt-1">
            MindDump is a voice-first space to get thoughts out of your head, organize what&apos;s on your mind, and find clarity without the effort of sorting everything yourself.
          </p>
        </div>
      </section>

      {/* Product philosophy */}
      <section aria-labelledby="philosophy-heading" className="flex flex-col gap-3">
        <h2
          id="philosophy-heading"
          className="text-xs font-semibold tracking-wider uppercase text-muted-foreground"
        >
          Why it exists
        </h2>
        <p className="text-[15px] text-ink/90 leading-[1.7]">
          Sometimes your head is full of things that don&apos;t belong together — tasks, ideas, worries, plans, random thoughts. Writing them down shouldn&apos;t become another task. MindDump is an experiment in making it easier to let everything out and figure out what matters.
        </p>
      </section>

      {/* Project status — understated metadata */}
      <section aria-labelledby="status-heading" className="flex flex-col gap-3">
        <h2
          id="status-heading"
          className="text-xs font-semibold tracking-wider uppercase text-muted-foreground"
        >
          Project status
        </h2>
        <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm border-y border-border py-3.5">
          <div className="flex items-center gap-2">
            <dt className="text-muted-foreground">Status:</dt>
            <dd className="font-medium text-ink">{PROJECT_METADATA.status}</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt className="text-muted-foreground">Stage:</dt>
            <dd className="font-medium text-ink">{PROJECT_METADATA.stage}</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt className="text-muted-foreground">Version:</dt>
            <dd className="font-medium text-ink">{PROJECT_METADATA.version}</dd>
          </div>
        </dl>
      </section>

      {/* Project links */}
      <section aria-labelledby="links-heading" className="flex flex-col gap-3">
        <h2
          id="links-heading"
          className="text-xs font-semibold tracking-wider uppercase text-muted-foreground"
        >
          Project links
        </h2>

        <ul
          role="list"
          className="rounded-xl border border-border bg-surface divide-y divide-border overflow-hidden list-none p-0 m-0"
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
                      'shrink-0 mt-0.5',
                      isAvailable
                        ? 'text-muted-foreground group-hover:text-forest transition-colors duration-100'
                        : 'text-muted-foreground/70',
                    )}
                  />
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <span
                      className={cn(
                        'text-[15px] font-medium leading-snug',
                        isAvailable
                          ? 'text-ink group-hover:text-forest transition-colors duration-100'
                          : 'text-ink/80',
                      )}
                    >
                      {link.label}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {link.description}
                    </span>
                  </div>
                </div>

                {isAvailable ? (
                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="shrink-0 text-muted-foreground/50 group-hover:text-forest transition-colors duration-100"
                  />
                ) : (
                  <span className="shrink-0 text-xs text-muted-foreground">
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
                      'group flex items-center justify-between gap-4 px-5 py-4 no-underline',
                      'hover:bg-sage/30 transition-colors duration-100',
                      'focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-ring',
                    )}
                  >
                    {content}
                  </a>
                ) : (
                  <div
                    aria-disabled="true"
                    className="flex items-center justify-between gap-4 px-5 py-4"
                  >
                    {content}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      {/* Creator footer */}
      <footer className="pt-4 border-t border-border flex flex-col gap-1">
        <p className="text-xs text-muted-foreground">
          Made as an experiment in building something meaningful.
        </p>
        <p className="text-xs text-ink/80 font-medium">
          Designed &amp; developed by Nikhil Agarwal.
        </p>
      </footer>
    </div>
  )
}
