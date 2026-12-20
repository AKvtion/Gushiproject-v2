import Vue from 'vue'
import Router from 'vue-router'
import { adminRegistrationEnabled } from '@/config/env'
import { installRouterGuard } from './guard'

Vue.use(Router)

const routes = [
  {
    path: '/',
    redirect: '/home/poetry',
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/components/Login.vue'),
    meta: { title: '登录' },
  },
  ...(adminRegistrationEnabled
    ? [
        {
          path: '/register',
          name: 'Register',
          component: () => import('@/components/Register.vue'),
          meta: { title: '管理员注册' },
        },
      ]
    : []),
  {
    path: '/home',
    component: () => import('@/components/Home.vue'),
    redirect: '/home/poetry',
    children: [
      {
        path: 'poetry',
        name: 'PoetryList',
        component: () => import('@/components/poetry/poetryList.vue'),
        meta: { title: '古诗管理' },
      },
      {
        path: 'sentence',
        name: 'SentenceList',
        component: () => import('@/components/sentence/sentenceList.vue'),
        meta: { title: '诗句管理' },
      },
      {
        path: 'carousel',
        name: 'CarouselList',
        component: () => import('@/components/carousel/CarouselList.vue'),
        meta: { title: '轮播图管理' },
      },
      {
        path: 'CountryView',
        name: 'CountryView',
        component: () => import('@/components/dataAnalysis/CountryView.vue'),
        meta: { title: '数据概况' },
      },
      {
        path: 'user',
        name: 'UserList',
        component: () => import('@/components/user/UserList.vue'),
        meta: { title: '用户管理' },
      },
    ],
  },
  {
    path: '*',
    name: 'NotFound',
    component: () => import('@/components/NotFound.vue'),
    meta: { title: '页面未找到' },
  },
]

const router = new Router({
  mode: 'history',
  routes,
})

installRouterGuard(router)

export default router
