import { defineStore } from 'pinia'
import { API_BASE_URL } from './auth'

export interface Movie {
  id: number
  title: string
  description: string
  year: number
  lengthMinutes: number
  posterImage: string
  rating: number
}

export const useMoviesStore = defineStore('movies', () => {
  const movies = ref<Movie[]>([])

  const fetchMovies = async () => {
    try {
      const data = await $fetch<Movie[]>('/movies', {
        baseURL: API_BASE_URL,
        method: 'GET',
      })
      movies.value = data
    }
    catch (error) {
      console.error('Ошибка при загрузке фильмов:', error)
    }
  }

  return {
    movies,
    fetchMovies,
  }
})
