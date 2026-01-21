import { describe, it, expect } from 'vitest'
import { formatDuration } from '~/utils'

describe('Utils: Форматирование', () => {
  it('formatDuration правильно переводит минуты в часы', () => {
    expect(formatDuration(65)).toBe('1:05')
    expect(formatDuration(120)).toBe('2:00')
    expect(formatDuration(45)).toBe('0:45')
  })

  it('formatDuration возвращает 0:00 для пустых значений', () => {
    expect(formatDuration(0)).toBe('0:00')
  })
})
