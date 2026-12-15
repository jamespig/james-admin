import { createApp, defineComponent, h, nextTick, ref } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Header from './Header.vue'

describe('Header', () => {
  const apps: ReturnType<typeof createApp>[] = []

  afterEach(() => {
    apps.forEach((app) => app.unmount())
    apps.length = 0
    document.body.innerHTML = ''
  })

  it('links the logo to the home route and emits logout only when shown', async () => {
    const onLogout = vi.fn()
    const showLogout = ref(false)
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/', component: { template: '<div />' } }],
    })
    await router.push('/')
    const app = createApp(
      defineComponent({
        setup: () => () =>
          h(Header, { showLogout: showLogout.value, onLogout }),
      }),
    )
    app.component(
      'UButton',
      defineComponent({
        setup:
          (_, { attrs, slots }) =>
          () =>
            h('button', attrs, slots.default?.()),
      }),
    )
    app.use(router)
    const element = document.createElement('div')
    document.body.append(element)
    app.mount(element)
    apps.push(app)

    expect(element.querySelector('a')?.getAttribute('href')).toBe('/')
    expect(element.querySelector('button')).toBeNull()
    showLogout.value = true
    await nextTick()
    element.querySelector('button')?.click()
    expect(onLogout).toHaveBeenCalledOnce()
  })
})
