export interface IMovie {
  id: number
  title: string
  description: string
  year: number
  lengthMinutes: number
  rating: number
  posterImage: string
  genre?: string
}

export interface IUser {
  username: string
  id?: number
}
