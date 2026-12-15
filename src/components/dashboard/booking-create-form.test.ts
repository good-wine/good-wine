// @vitest-environment jsdom
import { createElement, type ComponentType, type ReactNode } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { getServices } from '@/config/catalog'
import { TProvider } from '@/i18n/TProvider'

const itServices = getServices('it')
import { BookingCreateForm } from './booking-create-form'

vi.mock('next/link', () => ({ default: 'a' }))

const appointment = itServices.find((service) => service.slug === 'chat-conoscitiva')

if (!appointment) throw new Error('The chat-conoscitiva service fixture is missing.')

const serviceOptions = [{ ...appointment, priceLabel: 'Gratuita' }]

const LocalizedProvider = TProvider as ComponentType<{
  locale: 'it'
  children?: ReactNode
}>

function renderForm(props: Parameters<typeof BookingCreateForm>[0]) {
  return render(
    createElement(LocalizedProvider, { locale: 'it' }, createElement(BookingCreateForm, props)),
  )
}

describe('BookingCreateForm', () => {
  it('offers a prefilled contact path when an appointment has no available slots', () => {
    renderForm({ services: serviceOptions, slots: [] })

    expect(
      screen.getByRole('button', { name: 'Conferma prenotazione' }).hasAttribute('disabled'),
    ).toBe(true)
    expect(
      screen
        .getByRole('link', { name: 'contattami per trovare un’alternativa' })
        .getAttribute('href'),
    ).toBe('/it/contatti?servizio=chat-conoscitiva')
  })

  it('enables booking only after an available appointment slot is selected', () => {
    renderForm({
      services: serviceOptions,
      slots: [{ id: 'slot-1', label: 'Lunedì 10:00', durationMinutes: 30 }],
    })

    const submit = screen.getByRole('button', { name: 'Conferma prenotazione' })
    expect(submit.hasAttribute('disabled')).toBe(true)

    fireEvent.change(screen.getByLabelText('Orario disponibile'), {
      target: { value: 'slot-1' },
    })

    expect(submit.hasAttribute('disabled')).toBe(false)
  })
})
