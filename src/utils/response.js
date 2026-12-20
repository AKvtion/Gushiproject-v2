/**
 * 后端两个列表接口的结构不同：
 * - queryAll 返回 PageHelper 的 PageInfo：{ list, total, ... }
 * - queryByName 返回 { data: [...], total }
 * 在 UI 层统一归一化为 { list, total }。
 */
export function normalizeList(payload) {
  let source = payload

  if (
    source &&
    !Array.isArray(source) &&
    typeof source === 'object' &&
    !Array.isArray(source.list) &&
    !Array.isArray(source.data) &&
    source.data &&
    typeof source.data === 'object'
  ) {
    source = source.data
  }

  if (Array.isArray(source)) {
    return { list: source, total: source.length }
  }

  if (!source || typeof source !== 'object') {
    return { list: [], total: 0 }
  }

  const list = Array.isArray(source.list)
    ? source.list
    : Array.isArray(source.data)
      ? source.data
      : []
  const parsedTotal = Number(source.total)
  const total = Number.isFinite(parsedTotal) && parsedTotal >= 0 ? parsedTotal : list.length

  return { list, total }
}
