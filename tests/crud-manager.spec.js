import Vue from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import '@/plugins/element'
import CrudManager from '@/components/common/CrudManager.vue'
import { carouselResource, userResource } from '@/config/resources'

let instances = []
const nextTick = () => Vue.nextTick()
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0))

function mountManager(resource) {
  const Component = Vue.extend(CrudManager)
  const vm = new Component({ propsData: { resource } }).$mount()
  document.body.appendChild(vm.$el)
  instances.push(vm)
  return vm
}

afterEach(() => {
  instances.forEach((vm) => {
    const element = vm.$el
    vm.$destroy()
    if (element && element.parentNode) element.parentNode.removeChild(element)
  })
  instances = []
  document.body.innerHTML = ''
})

function resourceWith(base, api) {
  return { ...base, api }
}

describe('CrudManager 组件行为', () => {
  it('首次加载使用服务端分页参数，用户列表不渲染密码哈希', async () => {
    const api = {
      list: vi.fn().mockResolvedValue({
        list: [
          {
            id: 7,
            username: 'tester',
            password: 'stored-hash',
            phone: '13800138000',
            email: 'tester@example.com',
            status: '1',
          },
        ],
        total: 1,
      }),
      search: vi.fn(),
      add: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    }
    const vm = mountManager(resourceWith(userResource, api))
    await flushPromises()

    expect(api.list).toHaveBeenCalledWith({ pageNum: 1, pageSize: 10 })
    expect(vm.rows).toHaveLength(1)
    expect(vm.$el.textContent).toContain('tester')
    expect(vm.$el.textContent).not.toContain('stored-hash')
    expect(vm.resource.columns.map((column) => column.prop)).not.toContain('password')
  })

  it('新增轮播图弹窗使用轮播图字段并能提交到正确的 API', async () => {
    const api = {
      list: vi.fn().mockResolvedValue({ list: [], total: 0 }),
      add: vi.fn().mockResolvedValue(true),
      update: vi.fn(),
      remove: vi.fn(),
    }
    const vm = mountManager(resourceWith(carouselResource, api))
    await flushPromises()

    vm.openCreate()
    await nextTick()
    expect(vm.form).toEqual({
      carouselId: null,
      carouselUrl: '',
      redirectUrl: '',
      carouselRank: '',
    })
    expect(vm.visibleFields.map((field) => field.prop)).toEqual([
      'carouselUrl',
      'redirectUrl',
      'carouselRank',
    ])

    vm.form.carouselUrl = 'https://example.com/banner.png'
    vm.form.redirectUrl = 'https://example.com/news'
    vm.form.carouselRank = '20'
    vm.submitForm()
    await flushPromises()
    await nextTick()
    await flushPromises()

    expect(api.add).toHaveBeenCalledWith({
      carouselUrl: 'https://example.com/banner.png',
      redirectUrl: 'https://example.com/news',
      carouselRank: '20',
    })
    expect(vm.dialogVisible).toBe(false)
    expect(api.list).toHaveBeenCalledTimes(2)
  })

  it('新增用户提交用户字段，编辑用户隐藏且不回传密码', async () => {
    const existingUser = {
      id: 8,
      username: 'tester',
      password: 'stored-hash',
      phone: '13800138000',
      email: 'tester@example.com',
      status: '1',
    }
    const api = {
      list: vi.fn().mockResolvedValue({ list: [existingUser], total: 1 }),
      search: vi.fn(),
      add: vi.fn().mockResolvedValue(true),
      update: vi.fn().mockResolvedValue(true),
      remove: vi.fn(),
    }
    const vm = mountManager(resourceWith(userResource, api))
    await flushPromises()

    vm.openCreate()
    await nextTick()
    expect(vm.form).toMatchObject({
      username: '',
      password: '',
      phone: '',
      email: '',
      status: '1',
    })
    vm.form.username = 'new_user'
    vm.form.password = 'Abcdef12'
    vm.form.phone = '13900139000'
    vm.form.email = 'new@example.com'
    vm.submitForm()
    await flushPromises()
    await nextTick()
    await flushPromises()
    expect(api.add).toHaveBeenCalledWith({
      username: 'new_user',
      password: 'Abcdef12',
      phone: '13900139000',
      email: 'new@example.com',
      status: '1',
    })

    vm.openEdit(existingUser)
    await nextTick()
    expect(vm.form.password).toBe('')
    expect(vm.visibleFields.map((field) => field.prop)).not.toContain('password')

    vm.form.email = 'changed@example.com'
    vm.submitForm()
    await flushPromises()
    await nextTick()
    await flushPromises()
    expect(api.update).toHaveBeenCalledTimes(1)
    const payload = api.update.mock.calls[0][0]
    expect(payload).toMatchObject({ id: 8, email: 'changed@example.com' })
    expect(payload).not.toHaveProperty('password')
  })

  it('按名称搜索调用 search 接口，并把结果按当前页大小展示', async () => {
    const rows = Array.from({ length: 12 }, (_, index) => ({
      id: index + 1,
      username: `tester${index + 1}`,
      status: '1',
    }))
    const api = {
      list: vi.fn().mockResolvedValue({ list: [], total: 0 }),
      search: vi.fn().mockResolvedValue({ data: rows, total: rows.length }),
      add: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    }
    const vm = mountManager(resourceWith(userResource, api))
    await flushPromises()

    vm.query.name = '  tester  '
    vm.runSearch()
    await flushPromises()

    expect(api.search).toHaveBeenCalledWith({ name: 'tester' })
    expect(vm.total).toBe(12)
    expect(vm.visibleRows).toHaveLength(10)

    vm.handleCurrentChange(2)
    await nextTick()
    expect(vm.visibleRows).toHaveLength(2)
    expect(vm.visibleRows[0].username).toBe('tester11')
  })
})
