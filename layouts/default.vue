<script setup lang="ts">
const route = useRoute()

const pageTitle = computed(() => {
  const path = route.path
  if (path.startsWith('/login')) return 'Вход'
  if (path.startsWith('/register')) return 'Регистрация'
  if (path.startsWith('/my-tickets')) return 'Мои билеты'
  if (path.startsWith('/cinemas')) return 'Кинотеатры'
  return 'Фильмы'
})
</script>

<template>
  <div class="app-container">
    <div class="content-wrapper">
      <h1 class="page-title">
        {{ pageTitle }}
      </h1>
      <div class="main-box">
        <LayoutSidebar />
        <div class="page-content">
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.app-container {
  min-height: 100vh;
  background-color: #000;
  color: #fff;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 40px 20px;
  box-sizing: border-box;
}

.content-wrapper {
  width: 100%;
  max-width: 1100px;
  display: flex;
  flex-direction: column;
}

.page-title {
  font-size: 32px;
  margin-bottom: 20px;
  font-weight: normal;
  padding-left: 10px;
}

.main-box {
  display: flex;
  border: 1px solid #fff;
  height: auto;
  min-height: 800px;
  background: #000;
}

.page-content {
  flex: 1;
  position: relative;
  overflow: hidden;
}
</style>
