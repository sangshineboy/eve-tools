import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const rootDir = path.resolve(__dirname, '..')

const toolsContent = fs.readFileSync(
  path.join(rootDir, 'src', 'data', 'tools.ts'),
  'utf8'
)

const regex =
  /id:\s*'([^']+)'[\s\S]*?url:\s*'([^']+)'[\s\S]*?server:\s*'([^']+)'/g
const targets = []
let match
while ((match = regex.exec(toolsContent)) !== null) {
  targets.push({ id: match[1], url: match[2], server: match[3] })
}

const distDir = path.join(rootDir, 'dist')
fs.mkdirSync(distDir, { recursive: true })
fs.writeFileSync(
  path.join(distDir, 'site-health-targets.json'),
  JSON.stringify(targets, null, 2) + '\n',
  'utf8'
)
