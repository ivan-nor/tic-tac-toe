import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter, RouterLink } from 'vue-router'
import AuthRequiredPanel from '../AuthRequiredPanel.vue'

describe('AuthRequiredPanel (FI-23)', () => {
  it('без redirect — ссылка входа на /login', () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/', component: { template: '<div />' } }],
    })

    const wrapper = mount(AuthRequiredPanel, {
      global: { plugins: [router] },
    })

    const signIn = wrapper.findAllComponents(RouterLink).find((link) =>
      link.text().includes('Войти'),
    )
    expect(signIn).toBeDefined()
    expect(signIn!.props('to')).toEqual({ path: '/login' })
  })

  it('с redirect — ссылка входа содержит query redirect', () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/', component: { template: '<div />' } }],
    })

    const wrapper = mount(AuthRequiredPanel, {
      props: { redirect: '/games' },
      global: { plugins: [router] },
    })

    const signIn = wrapper.findAllComponents(RouterLink).find((link) =>
      link.text().includes('Войти'),
    )
    expect(signIn!.props('to')).toEqual({
      path: '/login',
      query: { redirect: '/games' },
    })
  })

  it('внешний redirect — query redirect не добавляется', () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/', component: { template: '<div />' } }],
    })

    const wrapper = mount(AuthRequiredPanel, {
      props: { redirect: 'https://evil.example' },
      global: { plugins: [router] },
    })

    const signIn = wrapper.findAllComponents(RouterLink).find((link) =>
      link.text().includes('Войти'),
    )
    expect(signIn!.props('to')).toEqual({ path: '/login' })
  })
})