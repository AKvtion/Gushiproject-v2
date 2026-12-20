<template>
  <div class="login">
    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <span>古诗文后台管理系统</span>
      </div>
      <el-form
        ref="form"
        label-width="80px"
        :model="form"
        :rules="rules"
        @submit.native.prevent="submitLogin"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" autocomplete="username" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" autocomplete="current-password" />
        </el-form-item>
        <el-form-item>
          <el-button round type="primary" native-type="submit" :loading="submitting">登录</el-button>
          <el-button v-if="registrationEnabled" round type="success">
            <el-link :underline="false" href="/register" target="_self">注册</el-link>
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import { login } from '@/api/auth'
import { adminRegistrationEnabled } from '@/config/env'
import { saveSession } from '@/utils/auth'
import { safeInternalPath } from '@/utils/url'

export default {
  name: 'LoginPage',
  data() {
    return {
      registrationEnabled: adminRegistrationEnabled,
      submitting: false,
      form: {
        username: '',
        password: '',
      },
      rules: {
        username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
        password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
      },
    }
  },
  methods: {
    submitLogin() {
      if (this.submitting || !this.$refs.form) return
      this.$refs.form.validate(async (valid) => {
        if (!valid) return

        this.submitting = true
        try {
          const data = await login({ ...this.form })
          const token = data && data.token && data.token.tokenValue
          if (!token) {
            this.$message.error('登录响应缺少会话凭证，请联系管理员')
            return
          }

          saveSession({ token, username: data.username || this.form.username })
          this.form.password = ''
          this.$message.success('登录成功')
          const redirect = safeInternalPath(this.$route.query.redirect)
          await this.$router.replace(redirect)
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
.login {
  width: 100%;
  height: 100%;
  position: absolute;
  background: url('../assets/bg.png') center / cover no-repeat;
  overflow: auto;
  .el-card {
    background: #65768557;
  }
  .box-card {
    width: min(450px, calc(100vw - 32px));
    margin: 200px auto;
    color: #fff;
    .el-form .el-form-item__label {
      color: #fff;
    }
    .el-card__header {
      font-size: 34px;
    }
    .el-button {
      width: 80%;
      margin: 5px;
    }
    .el-link {
      color: #fff;
    }
  }
}
@media only screen and (max-width: 600px) {
  .login .box-card {
    margin: 80px auto;
  }
}
</style>
