import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '../pages/index.vue'
import LoginPage from '../pages/login.vue'
import { initializeSession, isAuthorized } from '../features/auth/session'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: HomePage },
    { path: '/login', component: LoginPage },
  ],
})

router.beforeEach(async (to) => {
  await initializeSession()
  if (to.path === '/login') return isAuthorized() ? '/' : true
  return isAuthorized() ? true : '/login'
})
