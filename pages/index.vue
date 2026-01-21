<script setup lang="ts">
import { useMoviesStore } from '~/stores/movies'

const moviesStore = useMoviesStore()
await useAsyncData('movies', async () => {
  await moviesStore.fetchMovies()
  return true
})
</script>

<template>
  <div class="movies-page">
    <div class="movies-grid">
      <MovieCard
        v-for="movie in moviesStore.movies"
        :key="movie.id"
        :movie="movie"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.movies-page {
  padding: 30px;
  height: 100%;
  overflow-y: auto;
}

.movies-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 30px;
}
</style>
