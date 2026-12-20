<template>
  <div class="login register-page">
    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <span>古诗文后台 · 管理员注册</span>
      </div>
      <el-alert
        title="仅在已配置邀请、审批等后端保护措施时启用"
        type="warning"
        :closable="false"
        show-icon
      />
      <el-form
        ref="form"
        label-width="80px"
        :model="form"
        :rules="rules"
        @submit.native.prevent="submitRegister"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" autocomplete="username" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" autocomplete="new-password" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" native-type="submit" :loading="submitting">注册</el-button>
          <el-button @click="$router.replace('/login')">返回登录</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import { register } from '@/api/auth'
import { nameRule, passwordRule } from '@/utils/validators'

export default {
  name: 'RegisterPage',
  data() {
    return {
      submitting: false,
      form: {
        username: '',
        password: '',
      },
      rules: {
        username: [{ validator: nameRule, trigger: 'blur' }],
        password: [{ validator: passwordRule, trigger: 'blur' }],
      },
    }
  },
  methods: {
    submitRegister() {
      if (this.submitting || !this.$refs.form) return
      this.$refs.form.validate(async (valid) => {
        if (!valid) return

        this.submitting = true
        try {
          await register({ username: this.form.username, password: this.form.password })
          this.form.password = ''
          this.$message.success('注册成功，请登录')
          await this.$router.replace('/login')
        } catch {
          // 错误消息由请求拦截器统一展示。
        } finally {
          this.submitting = false
        }
      })
    },
  },
}
</script>

<style lang="scss">
.register-page {
  .el-alert {
    margin-bottom: 18px;
  }
}
</style>
