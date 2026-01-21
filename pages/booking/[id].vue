<script setup lang="ts">
import { useAuthStore, API_BASE_URL } from '~/stores/auth'

const route = useRoute()
const sessionId = route.params.id
const authStore = useAuthStore()
const router = useRouter()

interface BookedSeat {
  rowNumber: number
  seatNumber: number
}

interface SeatConfig {
  rows: number
  seatsPerRow: number
}

interface SessionDetails {
  id: number
  movieId: number
  cinemaId: number
  startTime: string
  seats: SeatConfig
  bookedSeats: BookedSeat[]
}

interface MovieDetails {
  id: number
  title: string
  posterImage: string
}

interface CinemaDetails {
  id: number
  name: string
}

const { data: session } = await useFetch<SessionDetails>(`/movieSessions/${sessionId}`, {
  baseURL: API_BASE_URL,
})

const { data: allMovies } = await useFetch<MovieDetails[]>('/movies', {
  baseURL: API_BASE_URL,
})

const { data: allCinemas } = await useFetch<CinemaDetails[]>('/cinemas', {
  baseURL: API_BASE_URL,
})

const movie = computed(() => {
  if (!allMovies.value || !session.value) return null
  return allMovies.value.find(m => m.id === session.value?.movieId)
})

const cinema = computed(() => {
  if (!allCinemas.value || !session.value) return null
  return allCinemas.value.find(c => c.id === session.value?.cinemaId)
})

const formattedDateTime = computed(() => {
  if (!session.value?.startTime) return '...'
  const date = new Date(session.value.startTime)
  const day = date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })
  const time = date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  return `${day}, ${time}`
})

const selectedSeats = ref<{ row: number, seat: number }[]>([])

const isOccupied = (row: number, seat: number) => {
  if (!session.value?.bookedSeats) return false
  return session.value.bookedSeats.some(s => s.rowNumber === row && s.seatNumber === seat)
}

const isSelected = (row: number, seat: number) => {
  return selectedSeats.value.some(s => s.row === row && s.seat === seat)
}

const toggleSeat = (row: number, seat: number) => {
  if (!authStore.isAuthenticated) return
  if (isOccupied(row, seat)) return

  if (isSelected(row, seat)) {
    selectedSeats.value = selectedSeats.value.filter(s => !(s.row === row && s.seat === seat))
  }
  else {
    selectedSeats.value.push({ row, seat })
  }
}

const isBooking = ref(false)

const handleBooking = async () => {
  if (!authStore.isAuthenticated) {
    router.push('/login')
    return
  }

  if (selectedSeats.value.length === 0) return

  isBooking.value = true
  try {
    const payload = {
      seats: selectedSeats.value.map(s => ({
        rowNumber: s.row,
        seatNumber: s.seat,
      })),
    }

    await $fetch(`/movieSessions/${sessionId}/bookings`, {
      baseURL: API_BASE_URL,
      method: 'POST',
      body: payload,
      headers: {
        Authorization: `Bearer ${authStore.token}`,
      },
    })

    router.push('/my-tickets')
  }
  catch (err) {
    console.error(err)
    alert('Ошибка бронирования. Попробуйте обновить страницу.')
  }
  finally {
    isBooking.value = false
  }
}
</script>

<template>
  <div class="booking-page">
    <div class="booking-content">
      <h2 class="page-title">
        Выбрать места
      </h2>

      <div
        v-if="movie && cinema && session"
        class="session-info"
      >
        <div class="info-row">
          <span class="label">Фильм:</span>
          <span class="value">{{ movie.title }}</span>
        </div>
        <div class="info-row">
          <span class="label">Кинотеатр:</span>
          <span class="value">{{ cinema.name }}</span>
        </div>
        <div class="info-row">
          <span class="label">Время:</span>
          <span class="value">{{ formattedDateTime }}</span>
        </div>
      </div>
      <div
        v-else
        class="loading-text"
      >
        Загрузка информации...
      </div>

      <div
        v-if="session?.seats"
        class="scheme-scroll-wrapper"
      >
        <div class="hall-scheme">
          <div class="hall-header">
            <div class="row-placeholder" />
            <div class="cols-numbers">
              <span
                v-for="col in session.seats.seatsPerRow"
                :key="col"
                class="col-num"
              >
                {{ col }}
              </span>
            </div>
          </div>

          <div class="rows-wrapper">
            <div
              v-for="row in session.seats.rows"
              :key="row"
              class="hall-row"
            >
              <div class="row-label">
                ряд {{ row }}
              </div>

              <div class="seats-row">
                <div
                  v-for="seat in session.seats.seatsPerRow"
                  :key="seat"
                  class="seat"
                  :class="{
                    occupied: isOccupied(row, seat),
                    selected: isSelected(row, seat),
                    clickable: authStore.isAuthenticated && !isOccupied(row, seat),
                  }"
                  @click="toggleSeat(row, seat)"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        v-else
        class="loading-text"
      >
        Загрузка схемы зала...
      </div>

      <div class="action-area">
        <button
          class="btn-book"
          :disabled="isBooking || (authStore.isAuthenticated && selectedSeats.length === 0)"
          @click="handleBooking"
        >
          <span v-if="!authStore.isAuthenticated">Войти, чтобы выбрать места</span>
          <span v-else-if="isBooking">Обработка...</span>
          <span v-else>Забронировать</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.booking-page {
  padding: 30px;
  color: #fff;
  height: 100%;
  display: flex;
  justify-content: center;
  overflow-y: auto;
}

.booking-content {
  width: 100%;
  max-width: 1000px;
  display: flex;
  flex-direction: column;
}

.page-title {
  text-align: center;
  font-size: 28px;
  margin-bottom: 30px;
  font-weight: normal;
}

.session-info {
  margin-bottom: 40px;
  font-size: 16px;
  line-height: 1.6;
}

.info-row {
  display: flex;
  gap: 10px;
}

.label {
  color: #888;
}

.value {
  color: #fff;
}

.loading-text {
  color: #666;
  text-align: center;
  margin-top: 50px;
}

.scheme-scroll-wrapper {
  width: 100%;
  overflow-x: auto;
  display: flex;
  padding-bottom: 15px;
  margin-bottom: 20px;
  &::-webkit-scrollbar {
    height: 10px;
  }
  &::-webkit-scrollbar-track {
    background: #1a1a1a;
    border-radius: 5px;
  }
  &::-webkit-scrollbar-thumb {
    background: #555;
    border-radius: 5px;
  }
}

.hall-scheme {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 40px;
  margin: 0 auto;
}

.hall-header {
  display: flex;
  padding-left: 0;
}

.row-placeholder {
  width: 60px;
  flex-shrink: 0;
}

.cols-numbers {
  display: flex;
  gap: 8px;
}

.col-num {
  width: 28px;
  text-align: center;
  color: #888;
  font-size: 12px;
}

.rows-wrapper {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.hall-row {
  display: flex;
  align-items: center;
}

.row-label {
  width: 60px;
  color: #888;
  font-size: 14px;
  flex-shrink: 0;
  text-align: left;
}

.seats-row {
  display: flex;
  gap: 8px;
}

.seat {
  width: 28px;
  height: 28px;
  border: 1px solid #fff;
  border-radius: 4px;
  box-sizing: border-box;
  transition: all 0.2s;
  flex-shrink: 0;

  &.clickable {
    cursor: pointer;
    &:hover {
      background-color: rgba(255, 255, 255, 0.2);
    }
  }

  &.occupied {
    background-color: #E24A4A;
    border-color: #E24A4A;
    opacity: 0.5;
  }

  &.selected {
    background-color: #2D9CDB;
    border-color: #2D9CDB;
  }
}

.action-area {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.btn-book {
  background: transparent;
  border: 1px solid #fff;
  color: #fff;
  padding: 12px 40px;
  font-size: 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;

  &:hover:not(:disabled) {
    background-color: #fff;
    color: #000;
  }

  &:disabled {
    border-color: #555;
    color: #555;
    cursor: not-allowed;
  }
}
</style>
