<script setup lang="ts">
import { useBookingsStore, type EnrichedBooking } from '~/stores/bookings'
import { useAuthStore } from '~/stores/auth'

const bookingsStore = useBookingsStore()
const authStore = useAuthStore()
const router = useRouter()

if (!authStore.isAuthenticated) {
  router.push('/login')
}

await useAsyncData('my-tickets-load', async () => {
  if (authStore.isAuthenticated) {
    await bookingsStore.fetchSettings()
    await bookingsStore.fetchEnrichedBookings()
  }
  return true
})

const now = ref(Date.now())
let timerInterval: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  timerInterval = setInterval(() => {
    now.value = Date.now()
  }, 1000)
})

onUnmounted(() => {
  if (timerInterval) {
    clearInterval(timerInterval)
  }
})

const getSecondsLeft = (booking: EnrichedBooking) => {
  if (!booking.bookedAt) return 0
  const bookedTime = new Date(booking.bookedAt).getTime()
  const deadline = bookedTime + (bookingsStore.paymentTimeoutSeconds * 1000)
  return Math.floor((deadline - now.value) / 1000)
}

const formatTimeLeft = (seconds: number) => {
  if (seconds <= 0) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

const unpaidBookings = computed(() => {
  return bookingsStore.bookings.filter((b) => {
    const timeLeft = getSecondsLeft(b)
    return !b.isPaid && timeLeft > 0
  })
})

const futureBookings = computed(() => {
  return bookingsStore.bookings.filter((b) => {
    const sessionTime = new Date(b.session.startTime).getTime()
    return b.isPaid && sessionTime > now.value
  })
})

const pastBookings = computed(() => {
  return bookingsStore.bookings.filter((b) => {
    const sessionTime = new Date(b.session.startTime).getTime()
    return b.isPaid && sessionTime <= now.value
  })
})
</script>

<template>
  <div class="tickets-page">
    <div class="tickets-container">
      <h2 class="page-title">
        Мои билеты
      </h2>

      <section
        v-if="unpaidBookings.length > 0"
        class="ticket-section"
      >
        <h3 class="section-title">
          Не оплаченные
        </h3>
        <div class="divider" />

        <div
          v-for="ticket in unpaidBookings"
          :key="ticket.id"
          class="ticket-card unpaid"
        >
          <div class="ticket-info">
            <div class="movie-col">
              <div class="movie-title">
                {{ ticket.movie.title }}
              </div>
              <div class="cinema-name">
                {{ ticket.cinema.name }}
              </div>
              <div class="session-date">
                {{ formatDate(ticket.session.startTime) }}
              </div>
            </div>

            <div class="seat-col">
              <div
                v-for="(seat, idx) in ticket.seats"
                :key="idx"
                class="seat-item"
              >
                Ряд {{ seat.row }}, место {{ seat.seat }}
              </div>
            </div>
          </div>

          <div class="ticket-actions">
            <div class="timer-block">
              <div class="timer">
                Осталось {{ formatTimeLeft(getSecondsLeft(ticket)) }}
              </div>

              <div class="buttons-row">
                <button
                  class="btn-pay"
                  @click="bookingsStore.payBooking(ticket.id)"
                >
                  Оплатить
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        v-if="futureBookings.length > 0"
        class="ticket-section"
      >
        <h3 class="section-title">
          Будущие
        </h3>
        <div class="divider" />

        <div
          v-for="ticket in futureBookings"
          :key="ticket.id"
          class="ticket-card"
        >
          <div class="ticket-info">
            <div class="movie-col">
              <div class="movie-title">
                {{ ticket.movie.title }}
              </div>
              <div class="cinema-name">
                {{ ticket.cinema.name }}
              </div>
              <div class="session-date">
                {{ formatDate(ticket.session.startTime) }}
              </div>
            </div>
            <div class="seat-col">
              <div
                v-for="(seat, idx) in ticket.seats"
                :key="idx"
                class="seat-item"
              >
                Ряд {{ seat.row }}, место {{ seat.seat }}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        v-if="pastBookings.length > 0"
        class="ticket-section"
      >
        <h3 class="section-title">
          Прошедшие
        </h3>
        <div class="divider" />

        <div
          v-for="ticket in pastBookings"
          :key="ticket.id"
          class="ticket-card past"
        >
          <div class="ticket-info">
            <div class="movie-col">
              <div class="movie-title">
                {{ ticket.movie.title }}
              </div>
              <div class="cinema-name">
                {{ ticket.cinema.name }}
              </div>
              <div class="session-date">
                {{ formatDate(ticket.session.startTime) }}
              </div>
            </div>
            <div class="seat-col">
              <div
                v-for="(seat, idx) in ticket.seats"
                :key="idx"
                class="seat-item"
              >
                Ряд {{ seat.row }}, место {{ seat.seat }}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div
        v-if="!unpaidBookings.length && !futureBookings.length && !pastBookings.length"
        class="empty-state"
      >
        У вас пока нет билетов.
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.tickets-page {
  padding: 30px;
  color: #fff;
  height: 100%;
  overflow-y: auto;
}

.tickets-container {
  max-width: 900px;
  margin: 0 auto;
}

.page-title {
  text-align: center;
  font-size: 28px;
  margin-bottom: 40px;
  font-weight: normal;
}

.ticket-section {
  margin-bottom: 50px;
}

.section-title {
  font-size: 14px;
  color: #888;
  margin-bottom: 10px;
  font-weight: normal;
}

.divider {
  height: 1px;
  background-color: #333;
  margin-bottom: 20px;
}

.ticket-card {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 30px;

  &.past {
    opacity: 0.6;
  }
}

.ticket-info {
  display: flex;
  gap: 50px;
}

.movie-col {
  width: 220px;
}

.movie-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 5px;
}

.cinema-name {
  color: #ccc;
  font-size: 14px;
  margin-bottom: 5px;
}

.session-date {
  color: #ccc;
  font-size: 14px;
}

.seat-col {
  font-size: 16px;
  padding-top: 2px;
}

.seat-item {
  margin-bottom: 4px;
}

.ticket-actions {
  display: flex;
  align-items: center;
}

.timer-block {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
}

.timer {
  font-size: 14px;
  color: #E24A4A;
}

.buttons-row {
  display: flex;
  gap: 10px;
}

.btn-pay {
  background: transparent;
  border: 1px solid #fff;
  color: #fff;
  padding: 8px 20px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;

  &:hover {
    background: #fff;
    color: #000;
  }
}

.empty-state {
  text-align: center;
  color: #666;
  margin-top: 50px;
}
</style>
