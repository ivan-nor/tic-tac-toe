<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useForm } from 'vee-validate'
import { loginSchema, registerSchema } from '@/validation/authSchemas'
import { useAuth } from '@/composables/useAuth'
import { firstFormError, showError } from '@/services/appToast'
import { getHttpErrorMessage } from '@/services/httpErrors'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

export type AuthFormMode = 'login' | 'register'

const props = defineProps<{
  mode: AuthFormMode
}>()

const router = useRouter()
const route = useRoute()
const { register: saveUser, login: signIn } = useAuth()
const showPassword = ref(false)

const validationSchema = computed(() =>
  props.mode === 'register' ? registerSchema : loginSchema,
)

const { defineField, errors, handleSubmit, isSubmitting, resetForm } = useForm({
  validationSchema,
  initialValues: {
    login: '',
    password: '',
    passwordConfirm: '',
  },
})

watch(
  () => props.mode,
  () => {
    resetForm({
      values: { login: '', password: '', passwordConfirm: '' },
    })
  },
)

const [login, loginAttrs] = defineField('login')
const [password, passwordAttrs] = defineField('password')
const [passwordConfirm, passwordConfirmAttrs] = defineField('passwordConfirm')

const onSubmit = handleSubmit(
  async (values) => {
    try {
      if (props.mode === 'register') {
        const created = await saveUser(values.login, values.password)
        if (!created) {
          showError(t('auth.duplicateLogin'))
          return
        }
        await router.push({ name: 'login' })
        return
      }
      const ok = await signIn(values.login, values.password)
      if (!ok) {
        showError(t('auth.invalidCredentials'))
        return
      }
      const redirect = route.query.redirect
      if (typeof redirect === 'string' && redirect.startsWith('/')) {
        await router.push(redirect)
      } else {
        await router.push({ path: '/games' })
      }
    } catch (error) {
      showError(getHttpErrorMessage(error))
    }
  },
  () => {
    const message = firstFormError(errors.value) ?? t('validation.checkForm')
    showError(message)
  },
)
</script>

<template>
  <div class="hero flex-1 bg-base-200">
    <div class="hero-content w-full max-w-lg px-4">
      <form class="w-full max-w-sm" novalidate @submit.prevent="onSubmit">
        <fieldset
          class="fieldset bg-base-100 border-base-300 rounded-box w-full border p-4 shadow-xl"
          :disabled="isSubmitting"
        >
          <legend class="fieldset-legend w-full text-center">
            <template v-if="mode === 'register'">{{ t('auth.registerTitle') }}</template>
            <template v-else>{{ t('auth.loginTitle') }}</template>
          </legend>

          <label class="label py-0" :for="`${mode}-login`">
            <span class="label-text">{{ t('auth.login') }}</span>
          </label>
          <input
            :id="`${mode}-login`"
            v-model="login"
            v-bind="loginAttrs"
            type="text"
            name="login"
            autocomplete="username"
            class="input input-bordered w-full"
            :class="{ 'input-error': errors.login }"
          />
          <p class="text-error min-h-4 text-xs" role="alert">
            <span :class="{ invisible: !errors.login }">{{ errors.login || '\u00a0' }}</span>
          </p>

          <div class="label w-full justify-between py-0">
            <label :for="`${mode}-password`">
              <span class="label-text">{{ t('auth.password') }}</span>
            </label>
            <label class="label cursor-pointer justify-end gap-1.5 py-0" :for="`${mode}-show-password`">
              <input
                :id="`${mode}-show-password`"
                v-model="showPassword"
                type="checkbox"
                class="checkbox checkbox-xs"
              />
              <span class="label-text-alt">{{ t('auth.showPassword') }}</span>
            </label>
          </div>
          <input
            :id="`${mode}-password`"
            v-model="password"
            v-bind="passwordAttrs"
            :type="showPassword ? 'text' : 'password'"
            name="password"
            :autocomplete="mode === 'register' ? 'new-password' : 'current-password'"
            class="input input-bordered w-full"
            :class="{ 'input-error': errors.password }"
          />
          <p class="text-error min-h-4 text-xs" role="alert">
            <span :class="{ invisible: !errors.password }">{{
              errors.password || '\u00a0'
            }}</span>
          </p>

          <template v-if="mode === 'register'">
            <label class="label py-0" :for="`${mode}-password-confirm`">
              <span class="label-text">{{ t('auth.passwordConfirm') }}</span>
            </label>
            <input
              :id="`${mode}-password-confirm`"
              v-model="passwordConfirm"
              v-bind="passwordConfirmAttrs"
              :type="showPassword ? 'text' : 'password'"
              name="passwordConfirm"
              autocomplete="new-password"
              class="input input-bordered w-full"
              :class="{ 'input-error': errors.passwordConfirm }"
            />
            <p class="text-error min-h-4 text-xs" role="alert">
              <span :class="{ invisible: !errors.passwordConfirm }">{{
                errors.passwordConfirm || '\u00a0'
              }}</span>
            </p>
          </template>

          <div class="mt-3 flex w-full flex-col gap-2">
            <button
              type="submit"
              class="btn btn-primary btn-block"
              :class="{ loading: isSubmitting }"
              :disabled="isSubmitting"
            >
              <template v-if="mode === 'register'">{{ t('auth.signUp') }}</template>
              <template v-else>{{ t('auth.signIn') }}</template>
            </button>
            <RouterLink
              v-if="mode === 'login'"
              to="/register"
              class="btn btn-outline btn-block"
            >
              {{ t('auth.signUp') }}
            </RouterLink>
            <RouterLink
              v-if="mode === 'register'"
              to="/login"
              class="btn btn-outline btn-block"
            >
              {{ t('auth.signIn') }}
            </RouterLink>
          </div>
        </fieldset>
      </form>
    </div>
  </div>
</template>