import { defineStore } from 'pinia'
import { useAuthStore, API_BASE_URL } from './auth'

interface BookingApi {
  id: string
  userId: number
  movieSessionId: number
  bookedAt: string
  seats: {
    rowNumber: number
    seatNumber: number
  }[]
  isPaid: boolean
}

interface SessionApi {
  id: number
  movieId: number
  cinemaId: number
  startTime: string
}

interface MovieApi {
  id: number
  title: string
}

interface CinemaApi {
  id: number
  name: string
}

export interface EnrichedBooking {
  id: string
  bookedAt: string
  isPaid: boolean
  seats: { row: number, seat: number }[]
  session: {
    startTime: string
  }
  movie: {
    title: string
  }
  cinema: {
    name: string
  }
}

export const useBookingsStore = defineStore('bookings', () => {
  const bookings = ref<EnrichedBooking[]>([])
  const paymentTimeoutSeconds = ref(180)
  const authStore = useAuthStore()

  const fetchSettings = async () => {
    try {
      const data = await $fetch<{ paymentTimeout: number }>('/settings', { baseURL: API_BASE_URL })
      if (data?.paymentTimeout) paymentTimeoutSeconds.value = data.paymentTimeout
    }
    catch (e) {
      console.error(e)
    }
  }

  const fetchEnrichedBookings = async () => {
    if (!authStore.token) return

    try {
      const rawBookings = await $fetch<BookingApi[]>('/me/bookings', {
        baseURL: API_BASE_URL,
        headers: { Authorization: `Bearer ${authStore.token}` },
      })

      if (!rawBookings || !rawBookings.length) {
        bookings.value = []
        return
      }
      const [allMovies, allCinemas] = await Promise.all([
        $fetch<MovieApi[]>('/movies', { baseURL: API_BASE_URL }),
        $fetch<CinemaApi[]>('/cinemas', { baseURL: API_BASE_URL }),
      ])
      const uniqueSessionIds = [...new Set(rawBookings.map(b => b.movieSessionId))]
      const sessionsData = await Promise.all(
        uniqueSessionIds.map(id =>
          $fetch<SessionApi>(`/movieSessions/${id}`, { baseURL: API_BASE_URL })
            .catch(() => null),
        ),
      )

      const sessionsMap: Record<number, SessionApi> = {}
      sessionsData.forEach((s) => {
        if (s) sessionsMap[s.id] = s
      })
      bookings.value = rawBookings.map((booking) => {
        const session = sessionsMap[booking.movieSessionId]
        const movie = allMovies.find(m => m.id === session?.movieId)
        const cinema = allCinemas.find(c => c.id === session?.cinemaId)

        return {
          id: booking.id,
          bookedAt: booking.bookedAt,
          isPaid: booking.isPaid,
          seats: booking.seats.map(s => ({ row: s.rowNumber, seat: s.seatNumber })),
          session: {
            startTime: session ? session.startTime : '',
          },
          movie: {
            title: movie ? movie.title : 'Загрузка...',
          },
          cinema: {
            name: cinema ? cinema.name : 'Загрузка...',
          },
        }
      })
    }
    catch (e) {
      console.error('Ошибка загрузки билетов:', e)
    }
  }
  const payBooking = async (bookingId: string) => {
    try {
      await $fetch(`/bookings/${bookingId}/payments`, {
        baseURL: API_BASE_URL,
        method: 'POST',
        headers: { Authorization: `Bearer ${authStore.token}` },
      })
      await fetchEnrichedBookings()
    }
    catch (e) {
      console.error(e)
      alert('Ошибка при оплате. Возможно, время истекло.')
      await fetchEnrichedBookings()
    }
  }

  return {
    bookings,
    paymentTimeoutSeconds,
    fetchSettings,
    fetchEnrichedBookings,
    payBooking,
  }
})
