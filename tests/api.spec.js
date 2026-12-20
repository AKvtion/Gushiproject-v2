import { afterEach, describe, expect, it, vi } from 'vitest'
import service from '@/service'
import { carouselApi, poetryApi, userApi } from '@/api/crud'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('CRUD API 与真实后端契约一致', () => {
  it('古诗分页使用 pageNum/pageSize 请求 /gushi/queryAll', async () => {
    const get = vi.spyOn(service, 'get').mockResolvedValue({ list: [], total: 0 })
    await poetryApi.list({ pageNum: 2, pageSize: 10 })
    expect(get).toHaveBeenCalledWith('/gushi/queryAll', { params: { pageNum: 2, pageSize: 10 } })
  })

  it('用户搜索请求 /pUser/queryByName 而不是轮播图接口', async () => {
    const get = vi.spyOn(service, 'get').mockResolvedValue({ data: [], total: 0 })
    await userApi.search({ name: '张' })
    expect(get).toHaveBeenCalledWith('/pUser/queryByName', { params: { name: '张' } })
    expect(carouselApi.search).toBeUndefined()
  })

  it('新增用户把密码作为表单字段提交给 /pUser/add', async () => {
    const post = vi.spyOn(service, 'post').mockResolvedValue(true)
    await userApi.add({ username: 'tester', password: 'Abcdef12', status: '1' })
    const [url, body] = post.mock.calls[0]
    expect(url).toBe('/pUser/add')
    expect(body).toBeInstanceOf(URLSearchParams)
    expect(Object.fromEntries(body.entries())).toEqual({
      username: 'tester',
      password: 'Abcdef12',
      status: '1',
    })
  })

  it('删除时把主键放入查询参数', async () => {
    const del = vi.spyOn(service, 'delete').mockResolvedValue(true)
    await carouselApi.remove(12)
    expect(del).toHaveBeenCalledWith('/carousel/deleteById', { params: { id: 12 } })
  })
})
