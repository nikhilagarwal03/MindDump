import { validateUntangleResponse } from './validateUntangle.ts'
import type {
  UntangleApiError,
  UntangleRequest,
  UntangleResult,
} from '../../types/ai.ts'

export type UntangleClientResult =
  | { ok: true; data: UntangleResult }
  | { ok: false; code: string; message: string }

function isApiError(value: unknown): value is UntangleApiError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'error' in value &&
    typeof (value as UntangleApiError).error?.message === 'string'
  )
}

/**
 * Frontend service for submitting a brain dump to /api/untangle.
 * Not wired to UI pages yet (Phase 5.1 foundation).
 */
export async function untangleTranscript(
  request: UntangleRequest,
  signal?: AbortSignal,
): Promise<UntangleClientResult> {
  if (!request.transcript.trim()) {
    return {
      ok: false,
      code: 'EMPTY_TRANSCRIPT',
      message: 'Transcript cannot be empty.',
    }
  }

  try {
    const response = await fetch('/api/untangle', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
      signal,
    })

    const payload: unknown = await response.json().catch(() => null)

    if (!response.ok) {
      if (isApiError(payload)) {
        return {
          ok: false,
          code: payload.error.code,
          message: payload.error.message,
        }
      }
      return {
        ok: false,
        code: 'REQUEST_FAILED',
        message: 'Could not reach the organizing service right now.',
      }
    }

    const validated = validateUntangleResponse(payload, request.transcript)
    if (!validated.ok) {
      return {
        ok: false,
        code: validated.code,
        message: 'Received an unexpected response format.',
      }
    }

    return { ok: true, data: validated.data }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        ok: false,
        code: 'ABORTED',
        message: 'Request was cancelled.',
      }
    }

    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: 'It looks like your connection was interrupted.',
    }
  }
}
