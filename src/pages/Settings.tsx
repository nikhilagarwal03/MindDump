import { useState } from 'react'
import { cn } from '../lib/utils'

/* ================================================================
   Types
   ================================================================ */
type LanguageOption = 'english' | 'hindi' | 'hinglish'

const LANGUAGE_OPTIONS: { value: LanguageOption; label: string }[] = [
  { value: 'english', label: 'English' },
  { value: 'hindi', label: 'Hindi' },
  { value: 'hinglish', label: 'Hinglish / mixed language' },
]

const AI_PROVIDERS = ['Groq', 'OpenRouter'] as const

/* ================================================================
   Settings — page root
   ================================================================ */
export default function Settings() {
  const [language, setLanguage] = useState<LanguageOption>('english')

  return (
    <div className="flex flex-col gap-10">
      {/* Page header */}
      <header className="flex flex-col gap-2">
        <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          Preferences
        </p>
        <h1 className="text-2xl font-semibold leading-snug tracking-tight text-ink">
          Make MindDump yours.
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          A few preferences for how you capture, organize, and keep your thoughts.
        </p>
      </header>

      {/* Section 1 — Speech & language */}
      <section aria-labelledby="speech-heading" className="flex flex-col gap-3">
        <h2
          id="speech-heading"
          className="text-xs font-semibold tracking-wider uppercase text-muted-foreground"
        >
          Speech &amp; language
        </h2>

        <div className="rounded-xl border border-border bg-surface divide-y divide-border">
          {/* Speech recognition */}
          <div className="px-5 py-4 flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
            <div className="flex flex-col gap-1">
              <p className="text-[15px] font-medium text-ink">
                Speech recognition
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Browser availability varies; voice capture will be connected in a later phase.
              </p>
            </div>
            <span className="inline-flex self-start shrink-0 rounded-md border border-border bg-sand/60 px-2.5 py-1 text-xs font-medium text-ink/80">
              Web Speech API
            </span>
          </div>

          {/* Language */}
          <div className="px-5 py-4 flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <p className="text-[15px] font-medium text-ink">Language</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Prototype preference only — actual language support depends on your browser&apos;s speech engine.
              </p>
            </div>

            <div
              role="radiogroup"
              aria-label="Preferred language"
              className="flex flex-wrap gap-2"
            >
              {LANGUAGE_OPTIONS.map((option) => {
                const isSelected = language === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setLanguage(option.value)}
                    className={cn(
                      'px-3.5 py-2 rounded-lg border text-sm font-medium',
                      'transition-colors duration-100',
                      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                      isSelected
                        ? 'border-forest/40 bg-sage text-ink'
                        : 'border-border bg-background text-muted-foreground hover:text-ink hover:bg-sage/40',
                    )}
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2 — AI configuration */}
      <section aria-labelledby="ai-heading" className="flex flex-col gap-3">
        <h2
          id="ai-heading"
          className="text-xs font-semibold tracking-wider uppercase text-muted-foreground"
        >
          AI provider
        </h2>

        <div className="rounded-xl border border-border bg-surface divide-y divide-border">
          {/* Provider options (disabled in prototype) */}
          <div className="px-5 py-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[15px] font-medium text-ink">Provider</p>
              <span className="text-xs text-muted-foreground">
                Not available in prototype
              </span>
            </div>

            <div className="flex flex-wrap gap-2" aria-disabled="true">
              {AI_PROVIDERS.map((provider) => (
                <button
                  key={provider}
                  type="button"
                  disabled
                  className="px-3.5 py-2 rounded-lg border border-border bg-background text-sm font-medium text-muted-foreground opacity-60 cursor-not-allowed"
                >
                  {provider}
                </button>
              ))}
            </div>
          </div>

          {/* Model selection placeholder */}
          <div className="px-5 py-4 flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="model-placeholder"
                className="text-[15px] font-medium text-ink"
              >
                Model
              </label>
              <span className="text-xs text-muted-foreground">
                Connect a provider first
              </span>
            </div>
            <select
              id="model-placeholder"
              disabled
              defaultValue=""
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-muted-foreground opacity-60 cursor-not-allowed"
            >
              <option value="">Default model (unavailable in prototype)</option>
            </select>
            <p className="text-xs text-muted-foreground leading-relaxed pt-1">
              AI configuration will be available when MindDump&apos;s processing layer is connected.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3 — Privacy */}
      <section aria-labelledby="privacy-heading" className="flex flex-col gap-3">
        <h2
          id="privacy-heading"
          className="text-xs font-semibold tracking-wider uppercase text-muted-foreground"
        >
          Privacy
        </h2>

        <div className="rounded-xl border border-border bg-surface px-5 py-4 flex flex-col gap-2.5 text-sm text-ink/90 leading-relaxed">
          <p>
            Your thoughts are personal. MindDump is designed to be transparent about where your words go.
          </p>
          <p className="text-muted-foreground">
            When AI processing is added in a future phase, organizing a brain dump may send your transcript to an external AI provider. Right now, in this UI prototype, no AI processing or external data transmission is taking place.
          </p>
        </div>
      </section>

      {/* Section 4 — Your data */}
      <section aria-labelledby="data-heading" className="flex flex-col gap-3">
        <h2
          id="data-heading"
          className="text-xs font-semibold tracking-wider uppercase text-muted-foreground"
        >
          Your data
        </h2>

        <div className="rounded-xl border border-border bg-surface divide-y divide-border">
          {/* Delete a thought */}
          <div className="px-5 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div className="flex flex-col gap-1">
              <p className="text-[15px] font-medium text-ink">
                Delete a thought
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Individual saved thoughts can be deleted once local persistence is implemented.
              </p>
            </div>
            <button
              type="button"
              disabled
              title="Not available in prototype"
              className="self-start sm:self-center shrink-0 px-3 py-1.5 rounded-lg border border-border bg-background text-xs font-medium text-muted-foreground opacity-60 cursor-not-allowed"
            >
              Not available in prototype
            </button>
          </div>

          {/* Clear all data */}
          <div className="px-5 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div className="flex flex-col gap-1">
              <p className="text-[15px] font-medium text-ink">
                Clear all data
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                All locally saved brain dumps can be cleared here in a future version.
              </p>
            </div>
            <button
              type="button"
              disabled
              title="Not available in prototype"
              className="self-start sm:self-center shrink-0 px-3 py-1.5 rounded-lg border border-border bg-background text-xs font-medium text-muted-foreground opacity-60 cursor-not-allowed"
            >
              Not available in prototype
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
