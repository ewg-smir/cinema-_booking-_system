<script setup lang="ts">
import { useCinemasStore } from '~/stores/cinemas'

const cinemasStore = useCinemasStore()

await useAsyncData('cinemas-list', async () => {
  await cinemasStore.fetchCinemas()
  return true
})
</script>

<template>
  <div class="cinemas-page">
    <div class="content-wrapper">
      <h2 class="page-title">
        Кинотеатры
      </h2>

      <div class="cinemas-list">
        <div class="list-header">
          <div class="col-name">
            Кинотеатр
          </div>
          <div class="col-address">
            Адрес
          </div>
          <div class="col-action" />
        </div>

        <div class="divider" />

        <div
          v-for="cinema in cinemasStore.cinemas"
          :key="cinema.id"
          class="cinema-row"
        >
          <div class="col-name">
            {{ cinema.name }}
          </div>
          <div class="col-address">
            {{ cinema.address }}
          </div>
          <div class="col-action">
            <NuxtLink
              :to="`/cinemas/${cinema.id}`"
              class="btn-view"
            >
              Посмотреть сеансы
            </NuxtLink>
          </div>
        </div>

        <div
          v-if="cinemasStore.cinemas.length === 0"
          class="empty-state"
        >
          Список кинотеатров пуст.
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.cinemas-page {
  padding: 30px;
  color: #fff;
  height: 100%;
  overflow-y: auto;
}

.content-wrapper {
  max-width: 1000px;
  margin: 0 auto;
}

.page-title {
  font-size: 28px;
  margin-bottom: 40px;
  font-weight: normal;
}

.list-header {
  display: flex;
  padding: 10px 0;
  color: #888;
  font-size: 14px;
}

.divider {
  height: 1px;
  background-color: #fff;
  margin-bottom: 10px;
}

.cinema-row {
  display: flex;
  align-items: center;
  padding: 25px 0;
  border-bottom: 1px solid #333;

  &:last-child {
    border-bottom: none;
  }
}

.col-name {
  width: 30%;
  font-size: 18px;
  font-weight: bold;
}

.col-address {
  width: 50%;
  color: #ccc;
  font-size: 16px;
}

.col-action {
  width: 20%;
  display: flex;
  justify-content: flex-end;
}

.btn-view {
  background: transparent;
  border: 1px solid #fff;
  color: #fff;
  padding: 10px 20px;
  text-decoration: none;
  border-radius: 4px;
  font-size: 14px;
  transition: all 0.2s;
  white-space: nowrap;

  &:hover {
    background-color: #fff;
    color: #000;
  }
}

.empty-state {
  margin-top: 30px;
  text-align: center;
  color: #666;
}
</style>
