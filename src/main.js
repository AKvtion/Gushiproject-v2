import Vue from 'vue'
import '@/plugins/element'
import 'font-awesome/css/font-awesome.min.css'
import '@/assets/css/reset.css'
import App from '@/App.vue'
import router from '@/router'
import { setUnauthorizedHandler } from '@/service'
import { clearSession } from '@/utils/auth'

Vue.config.productionTip = false

setUnauthorizedHandler(() => {
  clearSession()
  const current = router.currentRoute
  if (current.path === '/login') return

  const query = current.fullPath && current.fullPath !== '/' ? { redirect: current.fullPath } : {}
  router.replace({ path: '/login', query }).catch(() => {
    // 并发 401 时可能已经跳转，忽略重复导航。
  })
})

new Vue({
  router,
  render: (h) => h(App),
}).$mount('#app')
