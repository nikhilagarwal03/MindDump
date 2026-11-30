export type LanguageOption = 'english' | 'hindi' | 'hinglish'

export const LANGUAGE_OPTIONS: { value: LanguageOption; label: string }[] = [
  { value: 'english', label: 'English' },
  { value: 'hindi', label: 'Hindi' },
  { value: 'hinglish', label: 'Hinglish / mixed language' },
]

/**
 * Map the UI language preference to a BCP-47 locale for Web Speech API.
 * Hinglish uses en-IN on a best-effort basis; dedicated mixed-language
 * recognition is not guaranteed by browser speech engines.
 */
export function getSpeechLocale(language: LanguageOption): string {
  switch (language) {
    case 'hindi':
      return 'hi-IN'
    case 'hinglish':
    case 'english':
    default:
      return 'en-IN'
  }
}
