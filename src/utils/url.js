export function safeExternalUrl(value) {
  if (typeof value !== 'string') return ''
  const candidate = value.trim()
  if (!candidate) return ''

  try {
    const parsed = new URL(candidate)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? candidate : ''
  } catch {
    return ''
  }
}

export function safeImageUrl(value) {
  if (typeof value !== 'string') return ''
  const candidate = value.trim()
  if (!candidate) return ''

  // 允许站内绝对路径，但拒绝 //example.com 这种协议相对地址。
  if (/^\/(?!\/)[^\s\\]*$/.test(candidate)) return candidate
  return safeExternalUrl(candidate)
}

export function safeInternalPath(value, fallback = '/home/poetry') {
  if (typeof value !== 'string') return fallback
  const candidate = value.trim()
  if (!/^\/(?!\/)[^\s\\]*$/.test(candidate)) return fallback
  return candidate
}
