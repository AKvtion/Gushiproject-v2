import { describe, expect, it, vi } from 'vitest'
import { HOME_PATH, installRouterGuard, resolveNavigation } from '@/router/guard'

describe('路由守卫决策', () => {
  it('未登录访问受保护页面时跳到登录页并记录回跳地址', () => {
    expect(
      resolveNavigation(
        { path: '/home/user', fullPath: '/home/user?page=2' },
        { authenticated: false, registrationEnabled: false }
      )
    ).toEqual({ path: '/login', query: { redirect: '/home/user?page=2' } })
  })

  it('未登录可以访问登录页，已登录用户访问登录页会回首页', () => {
    expect(
      resolveNavigation({ path: '/login' }, { authenticated: false, registrationEnabled: false })
    ).toBe(true)
    expect(
      resolveNavigation({ path: '/login' }, { authenticated: true, registrationEnabled: false })
    ).toBe(HOME_PATH)
  })

  it('管理员注册默认关闭，只有显式启用才允许未登录访问', () => {
    expect(
      resolveNavigation({ path: '/register' }, { authenticated: false, registrationEnabled: false })
    ).toBe('/login')
    expect(
      resolveNavigation({ path: '/register' }, { authenticated: false, registrationEnabled: true })
    ).toBe(true)
    expect(
      resolveNavigation({ path: '/register' }, { authenticated: true, registrationEnabled: true })
    ).toBe(HOME_PATH)
  })

  it('已登录用户可以进入业务页面', () => {
    expect(
      resolveNavigation(
        { path: '/home/poetry', fullPath: '/home/poetry' },
        { authenticated: true, registrationEnabled: false }
      )
    ).toBe(true)
  })

  it('每条导航只调用一次 next', () => {
    const router = { beforeEach: vi.fn() }
    installRouterGuard(router, { isAuthenticated: () => false, registrationEnabled: false })
    const hook = router.beforeEach.mock.calls[0][0]
    const next = vi.fn()

    hook({ path: '/home/poetry', fullPath: '/home/poetry' }, { path: '/login' }, next)

    expect(next).toHaveBeenCalledTimes(1)
    expect(next).toHaveBeenCalledWith({ path: '/login', query: { redirect: '/home/poetry' } })
  })
})
