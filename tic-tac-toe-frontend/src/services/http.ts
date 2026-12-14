import axios from 'axios'
import { getBasicAuthHeader } from '@/store/auth.storage'

function resolveApiBaseUrl(): string {
  const fromEnv = import.meta.env.VITE_API_BASE_URL
  if (fromEnv != null && fromEnv !== '') return fromEnv
  if (fromEnv === '') return ''
  if (import.meta.env.DEV) return 'http://localhost:3000'
  return ''
}

export const http = axios.create({
  baseURL: resolveApiBaseUrl(),
  headers: { 'Content-Type': 'application/json' },
})

http.interceptors.request.use((config) => {
  const authorization = getBasicAuthHeader()
  if (authorization) {
    config.headers.Authorization = authorization
  }
  return config
})
