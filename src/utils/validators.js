function asText(value) {
  return value === null || value === undefined ? '' : String(value)
}

export function nameRule(_rule, value, callback) {
  const name = asText(value)
  if (!name) {
    callback(new Error('请输入用户名'))
  } else if (!/^[A-Za-z0-9_]{4,20}$/.test(name)) {
    callback(new Error('用户名需为 4-20 位字母、数字或下划线'))
  } else {
    callback()
  }
}

// 仅用于新设置密码的场景；登录只要求非空，避免旧账号被前端规则锁在门外。
export function passwordRule(_rule, value, callback) {
  const password = asText(value)
  if (!password) {
    callback(new Error('请输入密码'))
  } else if (!/^(?=.*[A-Za-z])(?=.*\d)\S{8,32}$/.test(password)) {
    callback(new Error('密码需为 8-32 位，且至少包含字母和数字，不含空格'))
  } else {
    callback()
  }
}

export function phoneRule(_rule, value, callback) {
  const phone = asText(value).trim()
  if (!phone) {
    callback(new Error('请输入手机号'))
  } else if (!/^1[3-9]\d{9}$/.test(phone)) {
    callback(new Error('请输入正确的 11 位手机号'))
  } else {
    callback()
  }
}

export function emailRule(_rule, value, callback) {
  const email = asText(value).trim()
  if (!email) {
    callback(new Error('请输入邮箱'))
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    callback(new Error('请输入正确的邮箱地址'))
  } else {
    callback()
  }
}

export function integerRule(_rule, value, callback) {
  const text = asText(value).trim()
  if (!text) {
    callback(new Error('请输入排序值'))
  } else if (!/^(0|[1-9]\d*)$/.test(text) || Number(text) > 2147483647) {
    callback(new Error('排序值需为非负整数'))
  } else {
    callback()
  }
}

export function imageUrlRule(_rule, value, callback) {
  if (!safeValue(value, true)) {
    callback(new Error('请输入有效的图片地址（http/https 或站内路径）'))
  } else {
    callback()
  }
}

export function optionalHttpUrlRule(_rule, value, callback) {
  const text = asText(value).trim()
  if (!text) {
    callback()
    return
  }

  try {
    const parsed = new URL(text)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      callback()
      return
    }
  } catch {
    // 落到下面统一的错误提示。
  }
  callback(new Error('请输入以 http:// 或 https:// 开头的有效链接'))
}

function safeValue(value, imageOnly) {
  const text = asText(value).trim()
  if (!text) return ''
  if (imageOnly && /^\/(?!\/)[^\s\\]*$/.test(text)) return text

  try {
    const parsed = new URL(text)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? text : ''
  } catch {
    return ''
  }
}
