<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

const authStore = useAuthStore()
</script>

<template>
  <aside class="sidebar">
    <nav class="menu sticky-menu">
      <NuxtLink
        to="/"
        class="menu-item"
      >
        Фильмы
      </NuxtLink>

      <NuxtLink
        to="/cinemas"
        class="menu-item"
      >
        Кинотеатры
      </NuxtLink>

      <NuxtLink
        v-if="authStore.isAuthenticated"
        to="/my-tickets"
        class="menu-item"
      >
        Мои билеты
      </NuxtLink>

      <template v-if="!authStore.isAuthenticated">
        <NuxtLink
          to="/login"
          class="menu-item"
        >
          Вход
        </NuxtLink>
        <NuxtLink
          to="/register"
          class="menu-item"
        >
          Регистрация
        </NuxtLink>
      </template>

      <div
        v-else
        class="menu-item"
        @click="authStore.logout"
      >
        Выход
      </div>
    </nav>
  </aside>
</template>

<style lang="scss" scoped>
.sidebar {
  width: 200px;
  border-right: 1px solid #fff;
  flex-shrink: 0;
  background-color: #000;
}

.sticky-menu {
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  padding-top: 30px;
}

.menu-item {
  display: block;
  width: 100%;
  box-sizing: border-box;
  padding: 12px 25px;
  color: #fff;
  text-decoration: none;
  font-size: 16px;
  transition: background-color 0.2s;
  border-top: 1px solid transparent;
  border-bottom: 1px solid transparent;
  cursor: pointer;

  &:hover {
    background-color: rgba(255, 255, 255, 0.1);
    border-top: 1px solid #757575;
    border-bottom: 1px solid #757575;
  }

  &.router-link-active {
    background-color: #333;
    color: #fff;
    border-top: 1px solid #757575;
    border-bottom: 1px solid #757575;
  }
}
</style>
