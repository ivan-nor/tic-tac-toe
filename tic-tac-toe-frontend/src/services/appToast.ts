import { toast, type Id, type ToastOptions } from 'vue3-toastify'

export function showError(message: string, toastId?: Id) {
  const text = message.trim()
  if (!text) {
    return
  }
  const options: ToastOptions = {}
  if (toastId !== undefined) {
    options.toastId = toastId
  }
  toast.error(text, options)
}

export function firstFormError(
  errors: Partial<Record<string, string | undefined>>,
): string | null {
  for (const message of Object.values(errors)) {
    if (message?.trim()) {
      return message.trim()
    }
  }
  return null
}
