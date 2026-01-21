<script setup lang="ts">
import { useCinemasStore, type MovieSession } from '~/stores/cinemas'
import { API_BASE_URL } from '~/stores/auth'

const route = useRoute()
const cinemaId = route.params.id as string
const cinemasStore = useCinemasStore()

await useAsyncData(`cinema-${cinemaId}`, async () => {
  if (cinemasStore.cinemas.length === 0) {
    await cinemasStore.fetchCinemas()
  }
  await cinemasStore.fetchCinemaSessions(cinemaId)
  return true
})

const currentCinema = computed(() =>
  cinemasStore.cinemas.find(c => c.id === Number(cinemaId)),
)

const groupedSessions = computed(() => {
  const groups: Record<string, Record<number, MovieSession[]>> = {}

  const sorted = [...cinemasStore.sessions].sort((a, b) =>
    new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
  )

  for (const session of sorted) {
    const dateObj = new Date(session.startTime)
    const dateKey = dateObj.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })

    let dateGroup = groups[dateKey]
    if (!dateGroup) {
      dateGroup = {}
      groups[dateKey] = dateGroup
    }

    let movieSessions = dateGroup[session.movieId]
    if (!movieSessions) {
      movieSessions = []
      dateGroup[session.movieId] = movieSessions
    }

    movieSessions.push(session)
  }

  return groups
})

const getMovie = (id: number) => cinemasStore.moviesMap[id]
</script>

<template>
  <div class="cinema-details-page">
    <div class="content-wrapper">
      <h2 class="page-title">
        {{ currentCinema ? currentCinema.name : 'Загрузка...' }}
      </h2>

      <div
        v-if="Object.keys(groupedSessions).length === 0"
        class="empty-state"
      >
        В этом кинотеатре пока нет расписания.
      </div>

      <div class="schedule-container">
        <div
          v-for="(moviesInDate, date) in groupedSessions"
          :key="date"
          class="date-block"
        >
          <div class="date-header">
            {{ date }}
          </div>
          <div class="divider" />

          <div
            v-for="(sessions, movieId) in moviesInDate"
            :key="movieId"
            class="movie-row"
          >
            <div class="movie-info">
              <div class="poster-container">
                <img
                  v-if="getMovie(Number(movieId))?.posterImage"
                  :src="`${API_BASE_URL}${getMovie(Number(movieId))?.posterImage}`"
                  class="poster-img"
                  alt="poster"
                >
                <div
                  v-else
                  class="poster-placeholder"
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M21 4H3C1.89543 4 1 4.89543 1 6V18C1 19.1046 1.89543 20 3 20H21C22.1046 20 23 19.1046 23 18V6C23 4.89543 22.1046 4 21 4Z"
                      stroke="#666"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M7 4V20"
                      stroke="#666"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M17 4V20"
                      stroke="#666"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M2 12H22"
                      stroke="#666"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </div>
              </div>

              <div class="movie-title">
                {{ getMovie(Number(movieId))?.title || 'Загрузка...' }}
              </div>
            </div>

            <div class="sessions-times">
              <NuxtLink
                v-for="session in sessions"
                :key="session.id"
                :to="`/booking/${session.id}`"
                class="time-btn"
              >
                {{ formatTime(session.startTime) }}
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.cinema-details-page {
  padding: 30px;
  color: #fff;
  height: 100%;
  overflow-y: auto;
}

.content-wrapper {
  max-width: 900px;
  margin: 0 auto;
}

.page-title {
  text-align: center;
  font-size: 28px;
  margin-bottom: 50px;
  font-weight: normal;
}

.date-block {
  margin-bottom: 60px;
}

.date-header {
  font-size: 16px;
  color: #ccc;
  margin-bottom: 5px;
}

.divider {
  height: 1px;
  background-color: #fff;
  margin-bottom: 30px;
}

.movie-row {
  display: flex;
  align-items: center;
  margin-bottom: 40px;
  flex-wrap: wrap;
  gap: 20px;
}

.movie-info {
  display: flex;
  align-items: center;
  gap: 20px;
  width: 40%;
  min-width: 250px;
}

.poster-container {
  width: 50px;
  aspect-ratio: 2 / 3;
  border-radius: 6px;
  overflow: hidden;
  flex-shrink: 0;
  background-color: #1a1a1a;
  border: 1px solid #333;
}

.poster-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.poster-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.movie-title {
  font-size: 18px;
  line-height: 1.2;
}

.sessions-times {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
  flex: 1;
  justify-content: flex-start;
}

.time-btn {
  border: 1px solid #fff;
  border-radius: 4px;
  padding: 8px 20px;
  color: #fff;
  text-decoration: none;
  font-size: 15px;
  transition: all 0.2s;
  display: block;

  &:hover {
    background-color: #fff;
    color: #000;
  }
}

.empty-state {
  text-align: center;
  color: #666;
  font-size: 18px;
  margin-top: 50px;
}
</style>
