import axios from 'axios'
import Message from 'element-ui/lib/message'
import { getToken } from '@/utils/auth'

const configuredTimeout = Number(import.meta.env.VITE_API_TIMEOUT_MS)

const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: Number.isFinite(configuredTimeout) && configuredTimeout > 0 ? configuredTimeout : 15000,
})

let unauthorizedHandler = null

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null
}

function notifyUnauthorized() {
  if (unauthorizedHandler) unauthorizedHandler()
  Message.error('登录已过期，请重新登录')
}

service.interceptors.request.use(
  (config) => {
    const token = getToken()
    if (token) config.headers.token = token
    return config
  },
  (error) => Promise.reject(error)
)

service.interceptors.response.use(
  (response) => {
    const body = response.data

    // 普通 REST 响应（例如第三方接口）不做业务包装解包。
    if (!body || typeof body !== 'object' || !Object.prototype.hasOwnProperty.call(body, 'code')) {
      return body
    }

    if (Number(body.code) === 200) return body.data

    const error = new Error(body.message || '请求失败')
    error.code = body.code
    error.isBusinessError = true

    if (Number(body.code) === 401) {
      notifyUnauthorized()
    } else {
      Message.error(error.message)
    }
    return Promise.reject(error)
  },
  (error) => {
    if (axios.isCancel(error)) return Promise.reject(error)

    const status = error.response?.status
    if (status === 401) {
      notifyUnauthorized()
    } else if (error.code === 'ECONNABORTED' || /timeout/i.test(error.message || '')) {
      Message.error('请求超时，请稍后重试')
    } else if (!error.response) {
      Message.error('网络异常，请检查网络连接后重试')
    } else {
      Message.error(`请求失败（${status}）`)
    }
    return Promise.reject(error)
  }
)

export default service
