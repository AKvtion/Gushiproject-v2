import { describe, expect, it } from 'vitest'
import {
  emailRule,
  imageUrlRule,
  integerRule,
  nameRule,
  optionalHttpUrlRule,
  passwordRule,
  phoneRule,
} from '@/utils/validators'

function check(rule, value) {
  let result
  rule({}, value, (error) => {
    result = error || null
  })
  return result
}

describe('表单校验规则', () => {
  it('用户名校验与提示保持一致', () => {
    expect(check(nameRule, 'user_01')).toBeNull()
    expect(check(nameRule, '')).toBeInstanceOf(Error)
    expect(check(nameRule, 'ab')).toBeInstanceOf(Error)
    expect(check(nameRule, '中文用户名')).toBeInstanceOf(Error)
  })

  it('新密码要求 8-32 位且同时包含字母和数字', () => {
    expect(check(passwordRule, 'Abcdef12')).toBeNull()
    expect(check(passwordRule, 'Abcdef1!')).toBeNull()
    expect(check(passwordRule, 'abcdefgh')).toBeInstanceOf(Error)
    expect(check(passwordRule, '12345678')).toBeInstanceOf(Error)
    expect(check(passwordRule, 'Ab1')).toBeInstanceOf(Error)
    expect(check(passwordRule, 'Abc def12')).toBeInstanceOf(Error)
  })

  it('手机号和邮箱校验格式', () => {
    expect(check(phoneRule, '13800138000')).toBeNull()
    expect(check(phoneRule, '12800138000')).toBeInstanceOf(Error)
    expect(check(emailRule, 'user@example.com')).toBeNull()
    expect(check(emailRule, 'not-an-email')).toBeInstanceOf(Error)
  })

  it('排序值只接受非负整数', () => {
    expect(check(integerRule, '0')).toBeNull()
    expect(check(integerRule, 200)).toBeNull()
    expect(check(integerRule, '-1')).toBeInstanceOf(Error)
    expect(check(integerRule, '1.5')).toBeInstanceOf(Error)
    expect(check(integerRule, 'abc')).toBeInstanceOf(Error)
    expect(check(integerRule, '2147483648')).toBeInstanceOf(Error)
  })

  it('图片和跳转链接只允许安全协议', () => {
    expect(check(imageUrlRule, 'https://example.com/a.png')).toBeNull()
    expect(check(imageUrlRule, '/file/a.png')).toBeNull()
    expect(check(imageUrlRule, 'javascript:alert(1)')).toBeInstanceOf(Error)
    expect(check(imageUrlRule, '//evil.example/a.png')).toBeInstanceOf(Error)
    expect(check(optionalHttpUrlRule, '')).toBeNull()
    expect(check(optionalHttpUrlRule, 'http://example.com')).toBeNull()
    expect(check(optionalHttpUrlRule, 'javascript:alert(1)')).toBeInstanceOf(Error)
    expect(check(optionalHttpUrlRule, 'ftp://example.com')).toBeInstanceOf(Error)
  })
})
