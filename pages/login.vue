<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '~/stores/auth'
import type { FetchError } from 'ofetch'

const authStore = useAuthStore()
const username = ref('')
const password = ref('')

interface Errors {
  username: string
  password: string
}

const errors = ref<Errors>({
  username: '',
  password: '',
})

const handleSubmit = async () => {
  errors.value = { username: '', password: '' }

  if (!username.value) errors.value.username = 'Введите логин'
  if (!password.value) errors.value.password = 'Введите пароль'

  if (errors.value.username || errors.value.password) return

  try {
    await authStore.login({
      username: username.value,
      password: password.value,
    })
  }
  catch (error) {
    const fetchError = error as FetchError
    console.error(fetchError)
    errors.value.password = 'Неверный логин или пароль. Проверьте данные.'
  }
}
</script>

<template>
  <div class="login-container">
    <h2 class="form-title">
      Вход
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

      <button
        type="submit"
        class="btn-submit"
      >
        Войти
      </button>

      <div class="register-link">
        Если у вас нет аккаунта <NuxtLink to="/register">зарегистрируйтесь</NuxtLink>
      </div>
    </form>
  </div>
</template>

<style lang="scss" scoped>
.login-container {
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
    border: 1px solid #fff;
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
  font-size: 12px;
  cursor: pointer;
  margin: 10px auto 25px auto;
  border-radius: 5px;
  transition: all 0.3s;

  &:hover {
    background: #fff;
    color: #000;
  }
}

.register-link {
  font-size: 16px;
  color: #ccc;
  text-align: center;
  white-space: nowrap;
  a {
    color: #fff;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
}
</style>
