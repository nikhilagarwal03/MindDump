import http from 'node:http'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import untangleHandler from './api/untangle.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST_DIR = path.resolve(__dirname, '..', 'dist')
const PORT = Number.parseInt(process.env.PORT ?? '3000', 10) || 3000
const HOST = '0.0.0.0'
const MAX_BODY_BYTES = 32_768

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

async function readRequestBody(req: http.IncomingMessage): Promise<string> {
  const chunks: Buffer[] = []
  let total = 0

  for await (const chunk of req) {
    const buf = typeof chunk === 'string' ? Buffer.from(chunk) : chunk
    total += buf.length
    if (total > MAX_BODY_BYTES) {
      throw new Error('PAYLOAD_TOO_LARGE')
    }
    chunks.push(buf)
  }

  return Buffer.concat(chunks).toString('utf8')
}

async function serveStatic(
  reqPath: string,
  res: http.ServerResponse,
): Promise<void> {
  const cleanPath = reqPath.split('?')[0] || '/'
  const safeRelative = path
    .normalize(cleanPath === '/' ? 'index.html' : cleanPath)
    .replace(/^(\.\.[/\\])+/, '')
    .replace(/^[/\\]+/, '')

  let filePath = path.join(DIST_DIR, safeRelative)

  try {
    const stat = await fs.stat(filePath)
    if (stat.isDirectory()) {
      filePath = path.join(filePath, 'index.html')
    }
  } catch {
    // SPA fallback to index.html for client-side routes
    filePath = path.join(DIST_DIR, 'index.html')
  }

  try {
    const content = await fs.readFile(filePath)
    const ext = path.extname(filePath).toLowerCase()
    res.statusCode = 200
    res.setHeader(
      'Content-Type',
      MIME_TYPES[ext] ?? 'application/octet-stream',
    )
    res.end(content)
  } catch {
    res.statusCode = 404
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.end('Not found')
  }
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url ?? '/').split('?')[0]

  if (urlPath === '/healthz') {
    res.statusCode = 200
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ ok: true }))
    return
  }

  if (urlPath === '/api/untangle') {
    let rawBody: string
    try {
      rawBody = await readRequestBody(req)
    } catch (err) {
      if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
        res.statusCode = 413
        res.setHeader('Content-Type', 'application/json')
        res.end(
          JSON.stringify({
            error: {
              code: 'PAYLOAD_TOO_LARGE',
              message: 'Request payload exceeds the maximum allowed size.',
            },
          }),
        )
        return
      }
      res.statusCode = 400
      res.setHeader('Content-Type', 'application/json')
      res.end(
        JSON.stringify({
          error: {
            code: 'INVALID_REQUEST',
            message: 'Could not read request body.',
          },
        }),
      )
      return
    }

    const apiRes = {
      status(code: number) {
        res.statusCode = code
        return apiRes
      },
      setHeader(name: string, value: string) {
        res.setHeader(name, value)
      },
      json(body: unknown) {
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(body))
      },
    }

    try {
      await untangleHandler(
        {
          method: req.method,
          headers: req.headers,
          body: rawBody || undefined,
        },
        apiRes,
      )
    } catch (err) {
      console.error('[MindDump server] Unhandled API error:', err)
      if (!res.headersSent) {
        res.statusCode = 500
        res.setHeader('Content-Type', 'application/json')
        res.end(
          JSON.stringify({
            error: {
              code: 'INTERNAL_ERROR',
              message: 'An unexpected server error occurred.',
            },
          }),
        )
      }
    }
    return
  }

  await serveStatic(req.url ?? '/', res)
})

server.listen(PORT, HOST, () => {
  console.log(`[MindDump] Listening on http://${HOST}:${PORT}`)
})

function shutdown(signal: string) {
  console.log(`[MindDump] Received ${signal}, shutting down...`)
  server.close(() => {
    process.exit(0)
  })
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
