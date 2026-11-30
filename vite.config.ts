import path from 'path'
import { defineConfig, loadEnv } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Dev-only middleware so `npm run dev` serves /api/untangle locally
 * without requiring Vercel CLI symlinks on Windows.
 * Production deployments on Vercel use /api/untangle.ts directly.
 */
function localApiDevPlugin(): Plugin {
  return {
    name: 'minddump-local-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/untangle', async (req, res) => {
        try {
          const env = loadEnv('development', process.cwd(), '')
          if (env.GROQ_API_KEY) {
            process.env.GROQ_API_KEY = env.GROQ_API_KEY
          }
          if (env.GROQ_MODEL) {
            process.env.GROQ_MODEL = env.GROQ_MODEL
          }

          const chunks: Buffer[] = []
          for await (const chunk of req) {
            chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
          }
          const rawBody = Buffer.concat(chunks).toString('utf8')

          const mod = await server.ssrLoadModule('/api/untangle.ts')
          const handler = mod.default as (
            request: {
              method?: string
              body?: unknown
              headers?: Record<string, string | string[] | undefined>
            },
            response: {
              status: (code: number) => unknown
              setHeader: (name: string, value: string) => void
              json: (body: unknown) => void
            },
          ) => Promise<void>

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

          await handler(
            {
              method: req.method,
              headers: req.headers,
              body: rawBody || undefined,
            },
            apiRes,
          )
        } catch (err) {
          console.error('[vite-local-api] Error:', err)
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(
            JSON.stringify({
              error: {
                code: 'LOCAL_API_ERROR',
                message: 'Local API middleware failed.',
              },
            }),
          )
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApiDevPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
})
