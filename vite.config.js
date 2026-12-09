import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const DATA_DIR = path.resolve(process.cwd(), 'data')
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json')

function readProductsFile() {
  if (!fs.existsSync(PRODUCTS_FILE)) {
    return null
  }
  const raw = fs.readFileSync(PRODUCTS_FILE, 'utf-8')
  return JSON.parse(raw)
}

function writeProductsFile(products) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }
  fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2), 'utf-8')
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = ''
    req.on('data', (chunk) => {
      body += chunk.toString()
    })
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {})
      } catch (err) {
        reject(err)
      }
    })
    req.on('error', reject)
  })
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(payload))
}

function localProductsApiPlugin() {
  return {
    name: 'telefomagazin-local-api',
    configureServer(server) {
      server.middlewares.use('/api/products', async (req, res, next) => {
        try {
          const url = new URL(req.url, 'http://localhost')
          const idParam = url.pathname.replace(/^\/+/, '')

          if (req.method === 'GET') {
            const products = readProductsFile()
            return sendJson(res, 200, { products })
          }

          if (req.method === 'POST') {
            const body = await readRequestBody(req)
            if (Array.isArray(body.products)) {
              writeProductsFile(body.products)
              return sendJson(res, 200, { products: body.products })
            }
            const current = readProductsFile() || []
            const newProduct = {
              ...body,
              id: body.id || `phone-${Date.now()}`,
              comments: Array.isArray(body.comments) ? body.comments : [],
            }
            const updated = [newProduct, ...current]
            writeProductsFile(updated)
            return sendJson(res, 201, { product: newProduct, products: updated })
          }

          if (req.method === 'PUT' && idParam) {
            const body = await readRequestBody(req)
            const current = readProductsFile() || []
            const updated = current.map((item) =>
              String(item.id) === String(idParam) ? { ...item, ...body, id: item.id } : item
            )
            writeProductsFile(updated)
            return sendJson(res, 200, { products: updated })
          }

          if (req.method === 'DELETE' && idParam) {
            const current = readProductsFile() || []
            const updated = current.filter((item) => String(item.id) !== String(idParam))
            writeProductsFile(updated)
            return sendJson(res, 200, { products: updated })
          }

          return next()
        } catch (error) {
          return sendJson(res, 400, { error: error.message || 'Invalid request' })
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), localProductsApiPlugin()],
  server: {
    host: '127.0.0.1',
  },
})
