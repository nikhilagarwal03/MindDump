import {
  validateUntangleRequest,
  validateUntangleResponse,
} from '../src/lib/ai/validateUntangle.js'
import { callGroqUntangle } from './_lib/groqProvider.js'
import type { UntangleApiError } from '../src/types/ai.js'

/**
 * Minimal Vercel Node serverless request/response interfaces so this
 * endpoint stays type-safe without requiring @vercel/node as a dependency.
 */
interface ServerlessRequest {
  method?: string
  body?: unknown
  headers?: Record<string, string | string[] | undefined>
}

interface ServerlessResponse {
  status(code: number): ServerlessResponse
  setHeader(name: string, value: string): void
  json(body: unknown): void
}

const MAX_BODY_BYTES = 32_768 // 32 KB ceiling for raw request payload

function sendError(
  res: ServerlessResponse,
  statusCode: number,
  code: string,
  message: string,
) {
  const payload: UntangleApiError = { error: { code, message } }
  res.status(statusCode).json(payload)
}

/**
 * POST /api/untangle
 *
 * - Enforces POST-only requests and payload size limits
 * - Validates request body (rejects missing/empty/whitespace-only transcripts)
 * - Calls Groq server-side using GROQ_API_KEY and GROQ_MODEL
 * - Validates structured JSON output against MindDump's schema
 * - Preserves originalText verbatim from the submitted transcript
 */
export default async function handler(
  req: ServerlessRequest,
  res: ServerlessResponse,
) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return sendError(
      res,
      405,
      'METHOD_NOT_ALLOWED',
      'Only POST requests are supported.',
    )
  }

  const contentLengthHeader = req.headers?.['content-length']
  const contentLength =
    typeof contentLengthHeader === 'string'
      ? Number.parseInt(contentLengthHeader, 10)
      : NaN

  if (!Number.isNaN(contentLength) && contentLength > MAX_BODY_BYTES) {
    return sendError(
      res,
      413,
      'PAYLOAD_TOO_LARGE',
      'Request payload exceeds the maximum allowed size.',
    )
  }

  let parsedBody: unknown = req.body
  if (typeof parsedBody === 'string') {
    if (Buffer.byteLength(parsedBody, 'utf8') > MAX_BODY_BYTES) {
      return sendError(
        res,
        413,
        'PAYLOAD_TOO_LARGE',
        'Request payload exceeds the maximum allowed size.',
      )
    }
    try {
      parsedBody = JSON.parse(parsedBody)
    } catch {
      return sendError(
        res,
        400,
        'INVALID_JSON',
        'Request body must be valid JSON.',
      )
    }
  }

  const validation = validateUntangleRequest(parsedBody)
  if (!validation.ok) {
    return sendError(res, 400, validation.code, validation.message)
  }

  const providerResult = await callGroqUntangle(validation.data)
  if (!providerResult.ok) {
    return sendError(
      res,
      providerResult.status,
      providerResult.code,
      providerResult.message,
    )
  }

  const validatedOutput = validateUntangleResponse(
    providerResult.raw,
    validation.data.transcript,
  )
  if (!validatedOutput.ok) {
    console.error(
      '[MindDump /api/untangle] Invalid structured response:',
      validatedOutput.code,
    )
    return sendError(
      res,
      502,
      validatedOutput.code,
      'The organized response did not match the expected format.',
    )
  }

  return res.status(200).json(validatedOutput.data)
}
