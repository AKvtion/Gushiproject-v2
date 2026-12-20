import service from '@/service'

function toFormData(data) {
  const form = new URLSearchParams()
  Object.keys(data).forEach((key) => {
    const value = data[key]
    if (value !== undefined && value !== null) form.append(key, String(value))
  })
  return form
}

/**
 * 与 GushiSpringboot 的增删改查接口约定保持一致。
 * 分页参数由后端 PageHelper 使用：pageNum、pageSize。
 */
export function createCrudApi(resource, { withSearch = true } = {}) {
  const base = `/${resource}`
  const api = {
    list(params) {
      return service.get(`${base}/queryAll`, { params })
    },
    add(data) {
      return service.post(`${base}/add`, toFormData(data))
    },
    update(data) {
      return service.put(`${base}/edit`, toFormData(data))
    },
    remove(id) {
      return service.delete(`${base}/deleteById`, { params: { id } })
    },
  }

  if (withSearch) {
    api.search = (params) => service.get(`${base}/queryByName`, { params })
  }
  return api
}

export const poetryApi = createCrudApi('gushi')
export const sentenceApi = createCrudApi('sentence')
export const carouselApi = createCrudApi('carousel', { withSearch: false })
export const userApi = createCrudApi('pUser')
