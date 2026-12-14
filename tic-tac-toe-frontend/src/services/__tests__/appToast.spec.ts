import { describe, it, expect, vi, beforeEach } from 'vitest'
import { toast } from 'vue3-toastify'
import { firstFormError, showError } from '../appToast'

vi.mock('vue3-toastify', () => ({
  toast: {
    error: vi.fn<(message: string, options?: { toastId?: string }) => void>(),
  },
}))

describe('appToast', () => {
  beforeEach(() => {
    vi.mocked(toast.error).mockClear()
  })

  it('showError: пустая строка — без toast', () => {
    showError('   ')
    expect(toast.error).not.toHaveBeenCalled()
  })

  it('showError: текст и toastId', () => {
    showError('  Ошибка  ', 'id-1')
    expect(toast.error).toHaveBeenCalledWith('Ошибка', { toastId: 'id-1' })
  })

  it('firstFormError: первое непустое поле', () => {
    expect(firstFormError({ a: '', b: '  ', c: 'Нужен логин' })).toBe('Нужен логин')
    expect(firstFormError({})).toBeNull()
  })
})