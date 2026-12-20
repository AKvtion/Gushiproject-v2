import { afterEach, describe, expect, it, vi } from 'vitest'
import Message from 'element-ui/lib/message'
import service, { setUnauthorizedHandler } from '@/service'

function adapterWith(body) {
  return (config) =>
    Promise.resolve({
      data: body,
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    })
}

afterEach(() => {
  setUnauthorizedHandler(null)
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('请求与响应拦截器', () => {
  it('自动携带 token，并解包 code=200 的 data', async () => {
    localStorage.setItem('token', 'test-token')
    let seenToken
    const result = await service.get('/demo', {
      adapter: (config) => {
        seenToken = config.headers.token
        return adapterWith({ code: 200, message: 'Success', data: { list: [], total: 0 } })(config)
      },
    })
    expect(seenToken).toBe('test-token')
    expect(result).toEqual({ list: [], total: 0 })
  })

  it('业务错误 code!=200 时提示后端消息并 reject', async () => {
    const error = vi.spyOn(Message, 'error').mockImplementation(() => {})
    await expect(
      service.get('/demo', { adapter: adapterWith({ code: 400, message: '用户名或密码错误' }) })
    ).rejects.toThrow('用户名或密码错误')
    expect(error).toHaveBeenCalledWith('用户名或密码错误')
  })

  it('业务 401 时调用未授权处理器并提示重新登录', async () => {
    const handler = vi.fn()
    const error = vi.spyOn(Message, 'error').mockImplementation(() => {})
    setUnauthorizedHandler(handler)
    await expect(
      service.get('/demo', { adapter: adapterWith({ code: 401, message: '未登录' }) })
    ).rejects.toThrow('未登录')
    expect(handler).toHaveBeenCalledTimes(1)
    expect(error).toHaveBeenCalledWith('登录已过期，请重新登录')
  })

  it('网络错误转换为用户可读提示', async () => {
    const error = vi.spyOn(Message, 'error').mockImplementation(() => {})
    const adapter = () => Promise.reject(Object.assign(new Error('Network Error'), { code: 'ERR_NETWORK' }))
    await expect(service.get('/demo', { adapter })).rejects.toThrow('Network Error')
    expect(error).toHaveBeenCalledWith('网络异常，请检查网络连接后重试')
  })
})
