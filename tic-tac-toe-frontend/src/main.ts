import './assets/main.css'
import 'vue3-toastify/dist/index.css'

import { createApp } from 'vue'
import Vue3Toastify, { type ToastContainerOptions } from 'vue3-toastify'
import App from './App.vue'
import router from './router'
import store from './store'
import { i18n, setAppLocale } from './i18n'
import type { AppLocale } from './i18n'

const toastOptions: ToastContainerOptions = {
  position: 'bottom-left',
  autoClose: 4000,
  closeOnClick: true,
  pauseOnHover: true,
  limit: 4,
}

const app = createApp(App)

app.use(store)
app.use(router)
app.use(i18n)
app.use(Vue3Toastify, toastOptions)

setAppLocale(i18n.global.locale.value as AppLocale)

app.mount('#app')
