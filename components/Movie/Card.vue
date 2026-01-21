<script setup lang="ts">
import { API_BASE_URL } from '~/stores/auth'
import type { Movie } from '~/stores/movies'

defineProps<{
  movie: Movie
}>()
</script>

<template>
  <div class="movie-card">
    <div class="poster-wrapper">
      <img
        :src="`${API_BASE_URL}${movie.posterImage}`"
        :alt="movie.title"
        class="poster-image"
        style="width: 100%; height: 100%; object-fit: cover;"
      >
      <div class="rating-badge">
        {{ movie.rating }}
      </div>
    </div>

    <div class="card-content">
      <h3 class="movie-title">
        {{ movie.title }}
      </h3>

      <div class="meta-info">
        <span class="duration">{{ formatDuration(movie.lengthMinutes) }}</span>
      </div>

      <NuxtLink
        :to="`/movie/${movie.id}`"
        class="btn-sessions"
      >
        Посмотреть сеансы
      </NuxtLink>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.movie-card {
  background-color: #1a1a1a;
  border-radius: 8px;
  overflow: hidden;
  transition: transform 0.3s;
  display: flex;
  flex-direction: column;
  height: 100%;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 20px rgba(0,0,0,0.5);
  }
}

.poster-wrapper {
  position: relative;
  aspect-ratio: 2 / 3;
  width: 100%;

  .poster-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.rating-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  background-color: #E24A4A;
  color: #fff;
  padding: 4px 8px;
  border-radius: 4px;
  font-weight: bold;
  font-size: 14px;
}

.card-content {
  padding: 15px;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

.movie-title {
  margin: 0 0 10px 0;
  font-size: 18px;
  font-weight: bold;
  color: #fff;
}

.meta-info {
  display: flex;
  gap: 15px;
  font-size: 14px;
  color: #888;
  margin-bottom: 15px;
}

.btn-sessions {
  margin-top: auto;
  display: block;
  text-align: center;
  border: 1px solid #fff;
  color: #fff;
  text-decoration: none;
  padding: 8px 0;
  border-radius: 4px;
  transition: all 0.2s;

  &:hover {
    background-color: #fff;
    color: #000;
  }
}
</style>
