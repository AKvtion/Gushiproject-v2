import { poetryApi, sentenceApi, carouselApi, userApi } from '@/api/crud'
import {
  nameRule,
  passwordRule,
  phoneRule,
  emailRule,
  integerRule,
  imageUrlRule,
  optionalHttpUrlRule,
} from '@/utils/validators'

export const createPoetryForm = () => ({
  id: null,
  title: '',
  author: '',
  country: '',
  introduce: '',
  content: '',
  tslt: '',
  comment: '',
  appreciation: '',
})

export const createSentenceForm = () => ({
  id: null,
  title: '',
  author: '',
  content: '',
  tslt: '',
})

export const createCarouselForm = () => ({
  carouselId: null,
  carouselUrl: '',
  redirectUrl: '',
  carouselRank: '',
})

export const createUserForm = () => ({
  id: null,
  username: '',
  password: '',
  phone: '',
  email: '',
  status: '1',
})

/**
 * 后端仍会返回 password 哈希；前端编辑时主动丢弃，不展示也不回传。
 * 当前后端编辑接口不会重新哈希密码，因此这里不提供通过编辑表单改密码。
 */
export function toEditableUser(row) {
  const form = createUserForm()
  Object.keys(form).forEach((key) => {
    if (key !== 'password' && row[key] !== undefined && row[key] !== null) {
      form[key] = row[key]
    }
  })
  return form
}

const textRules = {
  required: true,
}

export const poetryResource = {
  entityName: '古诗',
  api: poetryApi,
  rowKey: 'id',
  dialogWidth: '900px',
  search: { prop: 'name', label: '作者', placeholder: '请输入作者查询' },
  columns: [
    { prop: 'title', label: '标题', minWidth: 120 },
    { prop: 'author', label: '作者', width: 100 },
    { prop: 'country', label: '朝代', width: 90 },
    { prop: 'introduce', label: '简介', minWidth: 180, showOverflowTooltip: true },
    { prop: 'content', label: '内容', minWidth: 220, showOverflowTooltip: true },
    { prop: 'tslt', label: '译文', minWidth: 180, showOverflowTooltip: true },
    { prop: 'comment', label: '注释', minWidth: 160, showOverflowTooltip: true },
    { prop: 'appreciation', label: '赏析', minWidth: 200, showOverflowTooltip: true },
  ],
  fields: [
    { prop: 'title', label: '标题', ...textRules },
    { prop: 'author', label: '作者', ...textRules },
    { prop: 'country', label: '朝代', ...textRules },
    { prop: 'introduce', label: '简介', type: 'textarea', ...textRules },
    { prop: 'content', label: '内容', type: 'textarea', ...textRules },
    { prop: 'tslt', label: '译文', type: 'textarea', ...textRules },
    { prop: 'comment', label: '注释', type: 'textarea', ...textRules },
    { prop: 'appreciation', label: '赏析', type: 'textarea', ...textRules },
  ],
  createForm: createPoetryForm,
  successMessages: { add: '新增古诗成功', edit: '修改古诗成功', remove: '删除古诗成功' },
}

export const sentenceResource = {
  entityName: '诗句',
  api: sentenceApi,
  rowKey: 'id',
  dialogWidth: '760px',
  search: { prop: 'name', label: '作者', placeholder: '请输入作者查询' },
  columns: [
    { prop: 'title', label: '标题', minWidth: 240, showOverflowTooltip: true },
    { prop: 'author', label: '作者', width: 110 },
    { prop: 'content', label: '内容', minWidth: 300, showOverflowTooltip: true },
    { prop: 'tslt', label: '解释', minWidth: 260, showOverflowTooltip: true },
  ],
  fields: [
    { prop: 'title', label: '标题', ...textRules },
    { prop: 'author', label: '作者', ...textRules },
    { prop: 'content', label: '内容', type: 'textarea', ...textRules },
    { prop: 'tslt', label: '解释', type: 'textarea', ...textRules },
  ],
  createForm: createSentenceForm,
  successMessages: { add: '新增诗句成功', edit: '修改诗句成功', remove: '删除诗句成功' },
}

export const carouselResource = {
  entityName: '轮播图',
  api: carouselApi,
  rowKey: 'carouselId',
  dialogWidth: '600px',
  search: null,
  columns: [
    { prop: 'carouselUrl', label: '轮播图', type: 'image', width: 200 },
    { prop: 'redirectUrl', label: '跳转链接', type: 'link', minWidth: 280 },
    { prop: 'carouselRank', label: '排序值', width: 140 },
  ],
  fields: [
    { prop: 'carouselUrl', label: '图片地址', validator: imageUrlRule, placeholder: 'https://… 或 /站内路径' },
    { prop: 'redirectUrl', label: '跳转链接', validator: optionalHttpUrlRule, placeholder: '可留空，仅支持 http/https' },
    { prop: 'carouselRank', label: '排序值', validator: integerRule, placeholder: '非负整数，越大越靠前' },
  ],
  createForm: createCarouselForm,
  successMessages: { add: '新增轮播图成功', edit: '修改轮播图成功', remove: '删除轮播图成功' },
}

export const userResource = {
  entityName: '用户',
  api: userApi,
  rowKey: 'id',
  dialogWidth: '600px',
  search: { prop: 'name', label: '用户名', placeholder: '请输入用户名查询' },
  columns: [
    { prop: 'username', label: '用户名', minWidth: 160 },
    { prop: 'phone', label: '手机号码', minWidth: 150 },
    { prop: 'email', label: '邮箱', minWidth: 220 },
    {
      prop: 'status',
      label: '状态',
      width: 100,
      formatter: (value) => ({ '1': '正常', '0': '停用' }[String(value)] || value || '-'),
    },
  ],
  fields: [
    { prop: 'username', label: '用户名', validator: nameRule, autocomplete: 'off' },
    {
      prop: 'password',
      label: '密码',
      type: 'password',
      validator: passwordRule,
      showOnEdit: false,
      autocomplete: 'new-password',
      placeholder: '8-32 位，至少包含字母和数字',
    },
    { prop: 'phone', label: '手机号码', validator: phoneRule, autocomplete: 'off' },
    { prop: 'email', label: '邮箱', validator: emailRule, autocomplete: 'off' },
    {
      prop: 'status',
      label: '状态',
      type: 'select',
      required: true,
      message: '请选择状态',
      trigger: 'change',
      options: [
        { label: '正常', value: '1' },
        { label: '停用', value: '0' },
      ],
    },
  ],
  createForm: createUserForm,
  toEditForm: toEditableUser,
  successMessages: { add: '新增用户成功', edit: '修改用户成功', remove: '删除用户成功' },
}
