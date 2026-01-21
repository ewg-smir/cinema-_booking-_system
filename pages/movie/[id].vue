<script setup lang="ts">
import { useMoviesStore } from '~/stores/movies'
import { API_BASE_URL } from '~/stores/auth'

const route = useRoute()
const movieId = route.params.id
const moviesStore = useMoviesStore()

const movie = computed(() => moviesStore.movies.find(m => m.id === Number(movieId)))

if (!moviesStore.movies.length) {
  await useAsyncData('movies-load', async () => {
    await moviesStore.fetchMovies()
    return true
  })
}

interface SessionApi {
  id: number
  movieId: number
  cinemaId: number
  startTime: string
}

interface CinemaApi {
  id: number
  name: string
  description?: string
}

const { data: sessions } = await useFetch<SessionApi[]>(`/movies/${movieId}/sessions`, {
  baseURL: API_BASE_URL,
})

const { data: cinemas } = await useFetch<CinemaApi[]>('/cinemas', {
  baseURL: API_BASE_URL,
})

const groupedSessions = computed(() => {
  if (!sessions.value || !cinemas.value) return {}

  const groups: Record<string, Record<string, { id: number, time: string }[]>> = {}

  const cinemaMap = cinemas.value.reduce((acc, cinema) => {
    acc[cinema.id] = cinema.name
    return acc
  }, {} as Record<number, string>)

  sessions.value.forEach((session) => {
    const dateObj = new Date(session.startTime)
    const dateKey = dateObj.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })
    const timeKey = dateObj.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })

    const cinemaName = cinemaMap[session.cinemaId] || 'Неизвестный кинотеатр'

    if (!groups[dateKey]) groups[dateKey] = {}
    if (!groups[dateKey][cinemaName]) groups[dateKey][cinemaName] = []

    groups[dateKey][cinemaName].push({
      id: session.id,
      time: timeKey,
    })
  })

  return groups
})
</script>

<template>
  <div class="movie-page">
    <NuxtLink
      to="/"
      class="back-link"
    >
      ← Назад к фильмам
    </NuxtLink>

    <div
      v-if="movie"
      class="content-wrapper"
    >
      <div class="movie-header">
        <div class="poster-container">
          <img
            :src="`${API_BASE_URL}${movie.posterImage}`"
            :alt="movie.title"
            class="poster"
          >
        </div>

        <div class="movie-info">
          <h1 class="title">
            {{ movie.title }}
          </h1>
          <p class="description">
            {{ movie.description }}
          </p>

          <div class="params">
            <div class="param-row">
              <span class="label">Год:</span>
              <span class="value">{{ movie.year }}</span>
            </div>
            <div class="param-row">
              <span class="label">Длительность:</span>
              <span class="value">{{ formatDuration(movie.lengthMinutes) }}</span>
            </div>
            <div class="param-row">
              <span class="label">Рейтинг:</span>
              <span class="value rating">{{ movie.rating }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="schedule-section">
        <template v-if="Object.keys(groupedSessions).length > 0">
          <div
            v-for="(cinemasMap, date) in groupedSessions"
            :key="date"
            class="date-group"
          >
            <h3 class="date-title">
              {{ date }}
            </h3>
            <div class="divider" />

            <div
              v-for="(times, cinemaName) in cinemasMap"
              :key="cinemaName"
              class="cinema-row"
            >
              <div class="cinema-name">
                {{ cinemaName }}
              </div>

              <div class="times-grid">
                <NuxtLink
                  v-for="session in times"
                  :key="session.id"
                  :to="`/booking/${session.id}`"
                  class="time-btn"
                >
                  {{ session.time }}
                </NuxtLink>
              </div>
            </div>
          </div>
        </template>

        <div
          v-else
          class="no-sessions"
        >
          К сожалению, на этот фильм пока нет расписания.
        </div>
      </div>
    </div>
    <div
      v-else
      class="loading"
    >
      Загрузка информации о фильме...
    </div>
  </div>
</template>

<style lang="scss" scoped>
.movie-page {
  padding: 30px;
  color: #fff;
  height: 100%;
  overflow-y: auto;
}

.back-link {
  display: inline-block;
  margin-bottom: 25px;
  color: #888;
  text-decoration: none;
  font-size: 14px;
  transition: color 0.2s;

  &:hover {
    color: #fff;
  }
}

.movie-header {
  display: flex;
  gap: 40px;
  margin-bottom: 50px;
}

.poster-container {
  width: 240px;
  flex-shrink: 0;

  .poster {
    width: 100%;
    border-radius: 12px;
    box-shadow: 0 5px 20px rgba(0,0,0,0.5);
  }
}

.title {
  font-size: 36px;
  margin: 0 0 20px 0;
  line-height: 1.2;
}

.description {
  color: #ccc;
  font-size: 16px;
  line-height: 1.6;
  margin-bottom: 30px;
  max-width: 700px;
}

.params {
  display: flex;
  flex-direction: column;
  gap: 12px;
  font-size: 15px;
}

.param-row {
  display: flex;
  align-items: center;
}

.label {
  color: #888;
  width: 150px;
}

.rating {
  color: #E24A4A;
  font-weight: bold;
  font-size: 18px;
}

.schedule-section {
  border-top: 1px solid #333;
  padding-top: 30px;
}

.date-group {
  margin-bottom: 40px;
}

.date-title {
  font-size: 16px;
  color: #888;
  margin-bottom: 15px;
}

.divider {
  height: 1px;
  background-color: #333;
  margin-bottom: 20px;
}

.cinema-row {
  display: flex;
  align-items: flex-start;
  margin-bottom: 25px;
}

.cinema-name {
  width: 200px;
  font-size: 18px;
  margin-right: 20px;
  flex-shrink: 0;
}

.times-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.time-btn {
  background: transparent;
  border: 1px solid #fff;
  color: #fff;
  padding: 10px 20px;
  border-radius: 8px;
  text-decoration: none;
  font-size: 16px;
  transition: all 0.2s;

  &:hover {
    background: #fff;
    color: #000;
  }
}

.no-sessions {
  text-align: center;
  padding: 50px;
  color: #666;
  font-size: 18px;
}
</style>
