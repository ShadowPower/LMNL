import { createHash } from 'node:crypto'
import { readFile, readdir, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = new URL('../dist/', import.meta.url)
const requiredFiles = [
  '_headers',
  'index.html',
  'manifest.webmanifest',
  'sw.js',
  'icon.svg',
  'soundfonts/manifest.json',
  'soundfonts/TimGM6mb.sf2',
  'soundfonts/LICENSE.TimGM6mb.txt',
  'vendor/libfluidsynth-2.4.6.js',
  'vendor/js-synthesizer.js',
  'vendor/js-synthesizer.worklet.js',
  'vendor/audio-renderer.worker.js',
]

const failures = []
const requireFile = async path => {
  try {
    const info = await stat(new URL(path, root))
    if (!info.isFile() || info.size === 0) failures.push(`${path} 不是有效文件`)
  } catch {
    failures.push(`缺少 ${path}`)
  }
}

await Promise.all(requiredFiles.map(requireFile))

const soundFontManifest = JSON.parse(await readFile(new URL('soundfonts/manifest.json', root), 'utf8'))
const defaultSoundFont = soundFontManifest.soundfonts?.find(item => item.id === soundFontManifest.defaultId)
if (!defaultSoundFont) {
  failures.push('SoundFont manifest 没有有效的默认音源')
} else {
  if (/^(?:\/|https?:)/i.test(defaultSoundFont.url)) failures.push('默认 SoundFont URL 必须是相对路径')
  const soundFont = await readFile(new URL(defaultSoundFont.url, root))
  const hash = createHash('sha256').update(soundFont).digest('hex')
  if (soundFont.byteLength !== defaultSoundFont.bytes) failures.push(`SoundFont 大小不匹配：${soundFont.byteLength} != ${defaultSoundFont.bytes}`)
  if (hash !== defaultSoundFont.sha256) failures.push(`SoundFont SHA-256 不匹配：${hash}`)
}

const index = await readFile(new URL('index.html', root), 'utf8')
const assetReferences = [...index.matchAll(/(?:src|href)="([^"]+)"/g)].map(match => match[1])
if (!assetReferences.some(path => path.includes('/assets/'))) failures.push('index.html 没有构建后的资源引用')
for (const path of assetReferences) {
  if (path.startsWith('/') || /^[a-z]+:/i.test(path)) failures.push(`index.html 包含不可移植的资源 URL：${path}`)
}

const webManifest = JSON.parse(await readFile(new URL('manifest.webmanifest', root), 'utf8'))
if (webManifest.start_url !== './' || webManifest.scope !== './') failures.push('PWA start_url 和 scope 必须为相对路径 ./')

const cloudflareHeaders = await readFile(new URL('_headers', root), 'utf8')
for (const route of ['/', '/index.html', '/sw.js', '/manifest.webmanifest', '/soundfonts/manifest.json']) {
  const escapedRoute = route.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const rule = new RegExp(`(?:^|\\n)${escapedRoute}\\n\\s+Cache-Control: no-cache, no-store, must-revalidate(?:\\n|$)`)
  if (!rule.test(cloudflareHeaders)) failures.push(`Cloudflare Pages _headers 缺少 ${route} 的禁止陈旧缓存规则`)
}
if (!/(?:^|\n)\/assets\/\*\n\s+Cache-Control: public, max-age=31536000, immutable(?:\n|$)/.test(cloudflareHeaders)) {
  failures.push('Cloudflare Pages _headers 缺少带哈希 assets 的长期缓存规则')
}

const textExtensions = new Set(['.html', '.js', '.css', '.json', '.webmanifest'])
const walk = async directory => {
  const entries = await readdir(directory, { withFileTypes: true })
  return (await Promise.all(entries.map(async entry => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? walk(path) : [path]
  }))).flat()
}
const files = await walk(fileURLToPath(root))
for (const path of files.filter(path => textExtensions.has(path.slice(path.lastIndexOf('.'))))) {
  const content = await readFile(path, 'utf8')
  if (/["'`]\/(?:assets|vendor|soundfonts|icon\.svg|manifest\.webmanifest)/.test(content)) failures.push(`${path} 包含根路径资源引用`)
}

const applicationBundle = (await Promise.all(files
  .filter(path => /\/assets\/index-[^/]+\.js$/.test(path))
  .map(path => readFile(path, 'utf8')))).join('\n')
for (const marker of ['晨光小径', '复杂节奏实验', '棱镜律动']) {
  if (!applicationBundle.includes(marker)) failures.push(`构建后的应用缺少内置 Demo 标识：${marker}`)
}

if (failures.length) {
  console.error(`部署产物校验失败：\n- ${failures.join('\n- ')}`)
  process.exit(1)
}

console.log(`部署产物校验通过：${files.length} 个文件，内置 SoundFont ${defaultSoundFont.name}`)
