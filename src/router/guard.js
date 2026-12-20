import { hasSession } from '@/utils/auth'
import { adminRegistrationEnabled } from '@/config/env'

export const HOME_PATH = '/home/poetry'

/**
 * 纯函数：返回 true 表示放行，返回路由位置表示重定向。
 * 前端守卫只用于导航体验，真正的权限校验必须由后端完成。
 */
export function resolveNavigation(to, { authenticated, registrationEnabled }) {
  const path = to.path || '/'

  if (path === '/login') return authenticated ? HOME_PATH : true

  if (path === '/register') {
    if (!registrationEnabled || authenticated) return authenticated ? HOME_PATH : '/login'
    return true
  }

  if (!authenticated) {
    const fullPath = to.fullPath && to.fullPath !== '/' ? to.fullPath : ''
    return fullPath ? { path: '/login', query: { redirect: fullPath } } : '/login'
  }

  return true
}

export function installRouterGuard(router, options = {}) {
  const isAuthenticated = options.isAuthenticated || hasSession
  const registrationEnabled =
    options.registrationEnabled === undefined ? adminRegistrationEnabled : options.registrationEnabled

  router.beforeEach((to, _from, next) => {
    const decision = resolveNavigation(to, {
      authenticated: Boolean(isAuthenticated()),
      registrationEnabled,
    })
    // 每条导航有且仅有一次 next 调用。
    if (decision === true) next()
    else next(decision)
  })
}
