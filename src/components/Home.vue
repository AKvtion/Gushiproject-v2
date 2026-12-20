<template>
  <div class="home">
    <AppHeader />
    <el-container class="content">
      <AppMenu />
      <el-container direction="vertical">
        <el-main>
          <Bread />
          <div class="cont">
            <router-view />
          </div>
        </el-main>
        <el-footer height="60px">
          <AppFooter />
        </el-footer>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import AppHeader from './common/Header.vue'
import AppFooter from './common/Footer.vue'
import AppMenu from './common/Menu.vue'
import Bread from './common/Breadcrumb.vue'

export default {
  name: 'Home',
  components: { AppHeader, AppFooter, AppMenu, Bread },
}
</script>

<style lang="scss" scoped>
.home {
  width: 100%;
  height: 100%;
  .content {
    position: absolute;
    top: 60px;
    right: 0;
    bottom: 0;
    left: 0;
    height: auto;
    .cont {
      margin: 20px 0;
    }
  }
}
</style>
