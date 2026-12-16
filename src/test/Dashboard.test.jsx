
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import Dashboard from '../pages/Dashboard.jsx'

function renderDashboard() {
  return render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/login" element={<div>Login page</div>} />
      </Routes>
    </MemoryRouter>
  )
}

describe('Dashboard page', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('shows the user name from localStorage and logs out', () => {
    localStorage.setItem('authToken', 'token')
    localStorage.setItem('authUser', JSON.stringify({ name: 'Avery' }))

    renderDashboard()

    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
    expect(screen.getByText('Avery')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Logout' }))

    expect(localStorage.getItem('authToken')).toBeNull()
    expect(localStorage.getItem('authUser')).toBeNull()
    expect(screen.getByText('Login page')).toBeInTheDocument()
  })

  it('falls back to User when authUser is missing', () => {
    renderDashboard()

    expect(screen.getByText('User')).toBeInTheDocument()
  })
})
