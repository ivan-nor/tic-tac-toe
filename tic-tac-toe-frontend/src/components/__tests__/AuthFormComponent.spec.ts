import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import AuthFormComponent from '../AuthFormComponent.vue'
import store from '@/store'

describe('AuthFormComponent', () => {
  it('smoke: login и register рендерят форму', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/login', component: { template: '<div />' } },
        { path: '/register', component: { template: '<div />' } },
      ],
    })
    await router.push('/login')
    await router.isReady()

    const login = mount(AuthFormComponent, {
      props: { mode: 'login' },
      global: { plugins: [store, router] },
    })
    expect(login.find('legend').text()).toContain('Вход')
    expect(login.find('#login-login').exists()).toBe(true)

    const register = mount(AuthFormComponent, {
      props: { mode: 'register' },
      global: { plugins: [store, router] },
    })
    expect(register.find('legend').text()).toContain('Регистрация')
    expect(register.find('#register-password-confirm').exists()).toBe(true)
  })
})
