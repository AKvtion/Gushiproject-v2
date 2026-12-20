import { describe, expect, it } from 'vitest'
import { safeExternalUrl, safeImageUrl, safeInternalPath } from '@/utils/url'

describe('URL 白名单', () => {
  it('外链只允许 http/https', () => {
    expect(safeExternalUrl('https://example.com/path?q=1')).toBe('https://example.com/path?q=1')
    expect(safeExternalUrl('javascript:alert(1)')).toBe('')
    expect(safeExternalUrl('data:text/html,test')).toBe('')
    expect(safeExternalUrl(' /relative ')).toBe('')
  })

  it('图片允许 http/https 和站内绝对路径', () => {
    expect(safeImageUrl('http://localhost:8081/file/a.png')).toBe('http://localhost:8081/file/a.png')
    expect(safeImageUrl('/file/a.png')).toBe('/file/a.png')
    expect(safeImageUrl('//evil.example/a.png')).toBe('')
    expect(safeImageUrl('/\\evil.example')).toBe('')
  })

  it('登录后的回跳地址只能是站内路径', () => {
    expect(safeInternalPath('/home/user?page=2')).toBe('/home/user?page=2')
    expect(safeInternalPath('https://evil.example')).toBe('/home/poetry')
    expect(safeInternalPath('//evil.example')).toBe('/home/poetry')
    expect(safeInternalPath(undefined)).toBe('/home/poetry')
  })
})
