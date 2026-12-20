import { describe, expect, it } from 'vitest'
import {
  carouselResource,
  createCarouselForm,
  createPoetryForm,
  createSentenceForm,
  createUserForm,
  toEditableUser,
  userResource,
} from '@/config/resources'
import { buildPayload, buildRules } from '@/utils/crud'

describe('各资源的表单与字段配置', () => {
  it('古诗、诗句和轮播图新增表单包含自己模板需要的全部字段', () => {
    expect(Object.keys(createPoetryForm())).toEqual(
      expect.arrayContaining(['title', 'author', 'country', 'introduce', 'content', 'tslt', 'comment', 'appreciation'])
    )
    expect(Object.keys(createSentenceForm())).toEqual(
      expect.arrayContaining(['title', 'author', 'content', 'tslt'])
    )
    expect(Object.keys(createCarouselForm())).toEqual(
      expect.arrayContaining(['carouselUrl', 'redirectUrl', 'carouselRank'])
    )
    expect(createCarouselForm()).not.toHaveProperty('title')
  })

  it('轮播图不再暴露无意义的搜索接口', () => {
    expect(carouselResource.search).toBeNull()
    expect(carouselResource.api.search).toBeUndefined()
  })

  it('新增用户表单拥有正确的用户字段，而不是古诗字段', () => {
    const form = createUserForm()
    expect(form).toMatchObject({ username: '', password: '', phone: '', email: '', status: '1' })
    expect(form).not.toHaveProperty('appreciation')
    expect(userResource.fields.map((field) => field.prop)).toEqual([
      'username',
      'password',
      'phone',
      'email',
      'status',
    ])
  })

  it('用户列表不展示密码，编辑时也不回传或显示密码', () => {
    expect(userResource.columns.map((column) => column.prop)).not.toContain('password')

    const row = { id: 7, username: 'tester', password: 'stored-hash', phone: '13800138000', email: 'a@b.co', status: '1' }
    const editForm = toEditableUser(row)
    expect(editForm.password).toBe('')

    const visibleFields = userResource.fields.filter(
      (field) => field.showOnEdit !== false
    )
    const payload = buildPayload(editForm, visibleFields, true, userResource.rowKey)
    expect(payload).not.toHaveProperty('password')
    expect(payload).toMatchObject({ id: 7, username: 'tester', status: '1' })
  })

  it('必填和自定义校验会被转换为 Element UI rules', () => {
    const rules = buildRules([...userResource.fields, ...carouselResource.fields])
    expect(rules.username[0].validator).toBeTypeOf('function')
    expect(rules.password[0].validator).toBeTypeOf('function')
    expect(rules.status[0]).toMatchObject({ required: true, message: '请选择状态' })
    expect(rules.carouselRank[0].validator).toBeTypeOf('function')
  })
})
