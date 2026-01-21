import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import MovieCard from '~/components/Movie/Card.vue'
import { formatDuration } from '~/utils'
import type { ComponentCustomProperties } from 'vue'

describe('Component: MovieCard', () => {
  it('рендерит информацию о фильме', () => {
    const mockMovie = {
      id: 1,
      title: 'Интерстеллар',
      description: 'Космос и всё такое',
      year: 2014,
      lengthMinutes: 169,
      posterImage: '/poster.jpg',
      rating: 9.0,
    }

    const wrapper = mount(MovieCard, {
      props: {
        movie: mockMovie,
      },
      global: {
        stubs: {
          NuxtLink: true,
        },
        config: {
          globalProperties: {
            formatDuration,
          } as unknown as ComponentCustomProperties,
        },
      },
    })

    expect(wrapper.text()).toContain('Интерстеллар')
    expect(wrapper.text()).toContain('9')
    expect(wrapper.text()).toContain('2:49')

    const img = wrapper.find('img')
    expect(img.attributes('src')).toContain('/poster.jpg')
  })
})
