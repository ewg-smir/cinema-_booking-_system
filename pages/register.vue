<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '~/stores/auth'
import type { FetchError } from 'ofetch'

const authStore = useAuthStore()
const router = useRouter()
const username = ref('')
const password = ref('')
const confirmPassword = ref('')

interface Errors {
  username: string
  password: string
  confirmPassword: string
}

const errors = ref<Errors>({
  username: '',
  password: '',
  confirmPassword: '',
})

const handleSubmit = async () => {
  errors.value = { username: '', password: '', confirmPassword: '' }

  if (!username.value) {
    errors.value.username = 'Введите логин'
  }
  else if (username.value.length < 8) {
    errors.value.username = 'Логин должен быть не менее 8 символов'
  }

  const hasUpperCase = /[A-ZА-Я]/.test(password.value)
  const hasNumber = /[0-9]/.test(password.value)

  if (!password.value) {
    errors.value.password = 'Введите пароль'
  }
  else if (password.value.length < 8) {
    errors.value.password = 'Пароль должен быть не менее 8 символов'
  }
  else if (!hasUpperCase || !hasNumber) {
    errors.value.password = 'Нужна минимум 1 заглавная буква и 1 цифра'
  }

  if (!confirmPassword.value) {
    errors.value.confirmPassword = 'Повторите пароль'
  }
  else if (password.value !== confirmPassword.value) {
    errors.value.confirmPassword = 'Пароли не совпадают'
  }

  if (errors.value.username || errors.value.password || errors.value.confirmPassword) return

  try {
    await authStore.register({
      username: username.value,
      password: password.value,
      passwordConfirmation: confirmPassword.value,
    })
    router.push('/my-tickets')
  }
  catch (error) {
    const fetchError = error as FetchError
    console.error(fetchError)

    const serverMessage = fetchError.data?.message
    const serverError = fetchError.data?.error

    if (serverMessage) {
      errors.value.username = serverMessage
    }
    else if (serverError) {
      errors.value.username = serverError
    }
    else {
      errors.value.username = 'Ошибка регистрации. Попробуйте другое имя.'
    }
  }
}
</script>

<template>
  <div class="register-container">
    <h2 class="form-title">
      Регистрация
    </h2>

    <form
      class="form"
      @submit.prevent="handleSubmit"
    >
      <div class="input-group">
        <label>Логин</label>
        <input
          v-model="username"
          type="text"
          placeholder="Введите логин"
          :class="{ 'error-input': errors.username }"
        >
        <span
          v-if="errors.username"
          class="error-text"
        >{{ errors.username }}</span>
      </div>

      <div class="input-group">
        <label>Пароль</label>
        <div class="password-wrapper">
          <input
            v-model="password"
            type="password"
            placeholder="Введите пароль"
            :class="{ 'error-input': errors.password }"
          >
          <div
            v-if="errors.password"
            class="error-icon-wrapper"
          >
            <span class="error-icon">!</span>
          </div>
        </div>
        <span
          v-if="errors.password"
          class="error-text"
        >{{ errors.password }}</span>
      </div>

      <div class="input-group">
        <label>Повторите пароль</label>
        <div class="password-wrapper">
          <input
            v-model="confirmPassword"
            type="password"
            placeholder="Повторите пароль"
            :class="{ 'error-input': errors.confirmPassword }"
          >
          <div
            v-if="errors.confirmPassword"
            class="error-icon-wrapper"
          >
            <span class="error-icon">!</span>
          </div>
        </div>
        <span
          v-if="errors.confirmPassword"
          class="error-text"
        >{{ errors.confirmPassword }}</span>
      </div>

      <button
        type="submit"
        class="btn-submit"
      >
        Зарегистрироваться
      </button>

      <div class="login-link">
        Уже есть аккаунт? <NuxtLink to="/login">Войти</NuxtLink>
      </div>
    </form>
  </div>
</template>

<style lang="scss" scoped>
.register-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.form-title {
  font-size: 24px;
  margin-bottom: 30px;
  font-weight: normal;
}

.form {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 500px;
}

.input-group {
  width: 220px;
  margin-bottom: 20px;
  text-align: left;
  min-height: 75px;

  label {
    display: block;
    font-size: 12px;
    color: #888;
    margin-bottom: 6px;
  }

  input {
    width: 100%;
    background: transparent;
    border: 1px solid #333;
    padding: 10px 12px;
    color: #fff;
    font-size: 14px;
    outline: none;
    transition: border-color 0.3s;

    &::placeholder {
      color: #555;
    }

    &:focus {
      border-color: #fff;
    }

    &.error-input {
      border-color: #E24A4A;
    }

    &:-webkit-autofill,
    &:-webkit-autofill:hover,
    &:-webkit-autofill:focus,
    &:-webkit-autofill:active {
        -webkit-box-shadow: 0 0 0 30px #000 inset !important;
        -webkit-text-fill-color: white !important;
        transition: background-color 5000s ease-in-out 0s;
    }
  }
}

.password-wrapper {
  position: relative;
}

.error-icon-wrapper {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.error-icon {
  width: 18px;
  height: 18px;
  border: 1px solid #E24A4A;
  border-radius: 50%;
  color: #E24A4A;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.error-text {
  color: #a53b3b;
  font-size: 11px;
  margin-top: 5px;
  display: block;
}

.btn-submit {
  display: block;
  background: transparent;
  border: 1px solid #fff;
  color: #fff;
  padding: 10px 25px;
  font-size: 14px;
  cursor: pointer;
  margin: 10px auto 25px auto;
  border-radius: 5px;
  transition: all 0.3s;

  &:hover {
    background: #fff;
    color: #000;
  }
}

.login-link {
  font-size: 16px;
  color: #ccc;
  text-align: center;
  width: 100%;

  a {
    color: #fff;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
}
</style>
