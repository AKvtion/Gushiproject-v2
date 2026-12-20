export function buildRules(fields) {
  return fields.reduce((rules, field) => {
    const fieldRules = []

    if (field.required && !field.validator) {
      fieldRules.push({
        required: true,
        message: field.message || `请输入${field.label}`,
        trigger: field.trigger || 'blur',
      })
    }
    if (field.validator) {
      fieldRules.push({ validator: field.validator, trigger: field.trigger || 'blur' })
    }

    if (fieldRules.length) rules[field.prop] = fieldRules
    return rules
  }, {})
}

/**
 * 只提交当前表单声明的字段；编辑时不提交只在新增阶段可见的字段（例如密码）。
 */
export function buildPayload(form, fields, isEdit, rowKey) {
  const allowed = new Set(
    fields.filter((field) => !isEdit || field.showOnEdit !== false).map((field) => field.prop)
  )
  if (isEdit && form[rowKey] !== undefined && form[rowKey] !== null) {
    allowed.add(rowKey)
  }

  const payload = {}
  allowed.forEach((key) => {
    const value = form[key]
    if (value !== undefined && value !== null) payload[key] = value
  })
  return payload
}
