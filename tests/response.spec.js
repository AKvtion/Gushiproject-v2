import { describe, expect, it } from 'vitest'
import { normalizeList } from '@/utils/response'

describe('列表响应归一化', () => {
  it('解析 PageInfo 分页响应', () => {
    expect(normalizeList({ list: [{ id: 1 }, { id: 2 }], total: 42, pageNum: 1 })).toEqual({
      list: [{ id: 1 }, { id: 2 }],
      total: 42,
    })
  })

  it('解析按名称搜索的 data/total 响应', () => {
    expect(normalizeList({ data: [{ id: 3 }], total: 1 })).toEqual({
      list: [{ id: 3 }],
      total: 1,
    })
  })

  it('兼容空值、直接数组和嵌套包装', () => {
    expect(normalizeList(null)).toEqual({ list: [], total: 0 })
    expect(normalizeList([{ id: 1 }])).toEqual({ list: [{ id: 1 }], total: 1 })
    expect(normalizeList({ data: { list: [{ id: 9 }], total: 8 } })).toEqual({
      list: [{ id: 9 }],
      total: 8,
    })
  })
})
