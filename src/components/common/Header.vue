<template>
  <div class="header">
    <el-header>
      <div class="title">古诗文管理系统</div>
      <div>
        <el-dropdown>
          <span class="el-dropdown-link">
            {{ username }} <i class="el-icon-arrow-down el-icon--right"></i>
          </span>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item>
              <span class="logout-action" role="button" tabindex="0" @click="logout" @keyup.enter="logout">
                退出登录
              </span>
            </el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </div>
    </el-header>
  </div>
</template>

<script>
import { getUsername, clearSession } from '@/utils/auth'

export default {
  name: 'AppHeader',
  data() {
    return {
      username: '',
    }
  },
  created() {
    this.username = getUsername() || '管理员'
  },
  methods: {
    logout() {
      clearSession()
      this.$router.replace('/login').catch(() => {})
    },
  },
}
</script>

<style lang="scss" scoped>
.header {
  .el-header {
    background: #9d895e;
    color: #fff;
    line-height: 60px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    .title {
      width: 200px;
      font-size: 24px;
    }
    .el-dropdown-link {
      color: #fff;
      cursor: pointer;
    }
    .logout-action {
      display: block;
      width: 100%;
    }
  }
}
</style>
