<template>
  <div class="menu">
    <el-aside width="200px">
      <el-menu
        router
        :default-active="$route.path"
        class="el-menu-vertical-demo"
        background-color="#715f3c"
        text-color="#fff"
        active-text-color="#ffd04b"
      >
        <el-submenu v-for="group in menuGroups" :key="group.index" :index="group.index">
          <template slot="title">
            <i :class="group.icon"></i>
            <span>{{ group.title }}</span>
          </template>
          <el-menu-item-group>
            <el-menu-item v-for="item in group.items" :key="item.path" :index="item.path">
              <i :class="item.icon"></i>
              {{ item.title }}
            </el-menu-item>
          </el-menu-item-group>
        </el-submenu>
      </el-menu>
    </el-aside>
  </div>
</template>

<script>
export default {
  name: 'AppMenu',
  data() {
    return {
      menuGroups: [
        {
          index: 'content',
          title: '文档管理',
          icon: 'fa fa-users',
          items: [
            { path: '/home/poetry', title: '古诗管理', icon: 'fa fa-list' },
            { path: '/home/sentence', title: '诗句管理', icon: 'fa fa-list-ul' },
            { path: '/home/carousel', title: '轮播图管理', icon: 'fa fa-align-center' },
          ],
        },
        {
          index: 'analytics',
          title: '数据分析',
          icon: 'fa fa-bar-chart',
          items: [{ path: '/home/CountryView', title: '数据概况', icon: 'fa fa-line-chart' }],
        },
        {
          index: 'account',
          title: '用户中心',
          icon: 'fa fa-user',
          items: [{ path: '/home/user', title: '用户管理', icon: 'fa fa-list-alt' }],
        },
      ],
    }
  },
}
</script>

<style lang="scss">
.menu {
  .el-aside {
    height: 100%;
    .el-menu {
      height: 100%;
      border-right: 0;
      .fa {
        margin-right: 10px;
      }
    }
    .el-submenu .el-menu-item {
      min-width: 0;
    }
  }
}
</style>
