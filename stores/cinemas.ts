import { defineStore } from 'pinia'
import { API_BASE_URL } from './auth'
import type { Movie } from './movies'

export interface Cinema {
  id: number
  name: string
  address: string
}

export interface MovieSession {
  id: number
  movieId: number
  cinemaId: number
  startTime: string
}

export const useCinemasStore = defineStore('cinemas', () => {
  const cinemas = ref<Cinema[]>([])
  const sessions = ref<MovieSession[]>([])
  const moviesMap = ref<Record<number, Movie>>({})

  const fetchCinemas = async () => {
    try {
      const data = await $fetch<Cinema[]>('/cinemas', {
        baseURL: API_BASE_URL,
      })
      cinemas.value = data
    }
    catch (e) {
      console.error('Ошибка загрузки кинотеатров:', e)
    }
  }

  const fetchCinemaSessions = async (cinemaId: string) => {
    try {
      const [sessionsData, moviesData] = await Promise.all([
        $fetch<MovieSession[]>(`/cinemas/${cinemaId}/sessions`, { baseURL: API_BASE_URL }),
        $fetch<Movie[]>('/movies', { baseURL: API_BASE_URL }),
      ])

      sessions.value = sessionsData
      moviesData.forEach((m) => {
        moviesMap.value[m.id] = m
      })
    }
    catch (e) {
      console.error('Ошибка загрузки расписания:', e)
      sessions.value = []
    }
  }

  return {
    cinemas,
    sessions,
    moviesMap,
    fetchCinemas,
    fetchCinemaSessions,
  }
})
