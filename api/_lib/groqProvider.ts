import {
  MIND_DUMP_SYSTEM_PROMPT,
  buildUntangleUserPrompt,
} from '../../src/lib/ai/prompt.js'
import type { UntangleRequest } from '../../src/types/ai.js'

const GROQ_CHAT_COMPLETIONS_URL =
  'https://api.groq.com/openai/v1/chat/completions'
const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b'
const GROQ_TIMEOUT_MS = 25_000

export type ProviderCallResult =
  | { ok: true; raw: unknown }
  | { ok: false; status: number; code: string; message: string }

interface GroqChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string | null
    }
  }>
}

/**
 * Call Groq's Chat Completions API in JSON mode.
 * Reads credentials strictly from server-side process.env.
 */
export async function callGroqUntangle(
  request: UntangleRequest,
): Promise<ProviderCallResult> {
  const apiKey = process.env.GROQ_API_KEY?.trim()
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      code: 'MISSING_API_KEY',
      message: 'AI service is not configured yet.',
    }
  }

  const model = process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL

  let response: Response
  try {
    response = await fetch(GROQ_CHAT_COMPLETIONS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: MIND_DUMP_SYSTEM_PROMPT },
          {
            role: 'user',
            content: buildUntangleUserPrompt(
              request.transcript,
              request.language,
            ),
          },
        ],
      }),
      signal: AbortSignal.timeout(GROQ_TIMEOUT_MS),
    })
  } catch (err) {
    const isTimeout =
      err instanceof DOMException &&
      (err.name === 'TimeoutError' || err.name === 'AbortError')

    console.error(
      '[MindDump Groq] Request failed:',
      isTimeout ? 'timeout' : 'network_error',
    )

    return isTimeout
      ? {
          ok: false,
          status: 504,
          code: 'AI_TIMEOUT',
          message:
            'The organizing service took too long to respond. Please try again.',
        }
      : {
          ok: false,
          status: 502,
          code: 'PROVIDER_ERROR',
          message:
            'Could not reach the organizing service right now. Please try again.',
        }
  }

  if (!response.ok) {
    console.error('[MindDump Groq] Non-OK status:', response.status)

    if (response.status === 429) {
      return {
        ok: false,
        status: 429,
        code: 'RATE_LIMITED',
        message:
          'Too many requests right now. Please wait a moment and try again.',
      }
    }

    return {
      ok: false,
      status: 502,
      code: 'PROVIDER_ERROR',
      message:
        'The organizing service could not process this request right now. Please try again.',
    }
  }

  let completion: GroqChatCompletionResponse
  try {
    completion = (await response.json()) as GroqChatCompletionResponse
  } catch {
    console.error('[MindDump Groq] Failed to parse HTTP JSON wrapper')
    return {
      ok: false,
      status: 502,
      code: 'INVALID_AI_JSON',
      message: 'Received an unreadable response from the organizing service.',
    }
  }

  const content = completion.choices?.[0]?.message?.content
  if (typeof content !== 'string' || content.trim().length === 0) {
    console.error('[MindDump Groq] Empty completion content')
    return {
      ok: false,
      status: 502,
      code: 'INVALID_AI_JSON',
      message: 'Received an empty response from the organizing service.',
    }
  }

  try {
    const parsed: unknown = JSON.parse(content)
    return { ok: true, raw: parsed }
  } catch {
    console.error('[MindDump Groq] Model output was not valid JSON')
    return {
      ok: false,
      status: 502,
      code: 'INVALID_AI_JSON',
      message: 'Received an unreadable response from the organizing service.',
    }
  }
}
