import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router'
import '@/i18n'
import LoginPage from './LoginPage'

describe('LoginPage', () => {
  it('renders the login form fields', () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    )

    expect(screen.getAllByRole('textbox')).toHaveLength(1)
    expect(screen.getByLabelText(/./i, { selector: 'input[type="password"]' })).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeInTheDocument()
  })
})
