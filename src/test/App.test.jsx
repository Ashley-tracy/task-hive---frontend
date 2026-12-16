import { BrowserRouter } from 'react-router-dom'
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.jsx'
import { mockLogin, mockRegister, mockSocialLogin } from '../api/mockAuth.js'

vi.mock('../api/mockAuth.js', () => ({
  mockLogin: vi.fn(),
  mockRegister: vi.fn(),
  mockSocialLogin: vi.fn(),
}))

function renderApp(path = '/') {
  window.history.pushState({}, '', path)
  return render(
    <BrowserRouter>
      <App />
    </BrowserRouter>,
  )
}

describe('TaskHive routes', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('redirects to the login page by default', () => {
    renderApp()
    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument()
  })

  it('redirects away from the dashboard when signed out', () => {
    renderApp('/dashboard')
    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument()
  })

  it('logs in, shows the dashboard, and logs out', async () => {
    mockLogin.mockResolvedValue({ token: 'token', user: { name: 'Avery' } })
    renderApp('/login')

    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'avery@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('••••••••'), {
      target: { value: 'password' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }))

    expect(await screen.findByRole('heading', { name: /my tasks/i })).toBeInTheDocument()
    expect(screen.getByText('Avery')).toBeInTheDocument()
    expect(localStorage.getItem('authToken')).toBe('token')

    fireEvent.click(screen.getByRole('button', { name: 'Logout' }))
    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument()
  })

  it('shows a login error when credentials are rejected', async () => {
    mockLogin.mockRejectedValue(new Error('Invalid email or password'))
    renderApp('/login')

    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'wrong@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('••••••••'), {
      target: { value: 'wrong' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }))

    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument()
  })

  it('supports social login', async () => {
    mockSocialLogin.mockResolvedValue({ token: 'social-token', user: { name: 'Google User' } })
    renderApp('/login')

    fireEvent.click(screen.getByRole('button', { name: /continue with google/i }))

    expect(await screen.findByRole('heading', { name: /my tasks/i })).toBeInTheDocument()
    expect(screen.getByText('Google User')).toBeInTheDocument()
  })

  it('shows an error when social login fails', async () => {
    mockSocialLogin.mockRejectedValue(new Error('Social login failed'))
    renderApp('/login')

    fireEvent.click(screen.getByRole('button', { name: /continue with google/i }))

    expect(await screen.findByText('Social login failed')).toBeInTheDocument()
  })

  it('registers an account and returns to login', async () => {
    mockRegister.mockResolvedValue({ token: 'new-token', user: { name: 'Jane Doe' } })
    renderApp('/register')

    fireEvent.change(screen.getByPlaceholderText('Jane Doe'), {
      target: { value: 'Jane Doe' },
    })
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'jane@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('At least 6 characters'), {
      target: { value: 'password' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Register' }))

    expect(await screen.findByRole('heading', { name: /welcome back/i }, { timeout: 3000 }))
      .toBeInTheDocument()
    expect(mockRegister).toHaveBeenCalledWith({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'password',
    })
  })

  it('shows a registration error when the request fails', async () => {
    mockRegister.mockRejectedValue(new Error('Email is already registered'))
    renderApp('/register')

    fireEvent.change(screen.getByPlaceholderText('Jane Doe'), {
      target: { value: 'Jane Doe' },
    })
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'jane@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('At least 6 characters'), {
      target: { value: 'password' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Register' }))

    expect(await screen.findByText('Email is already registered')).toBeInTheDocument()
  })

  it('shows a fallback name for an authenticated dashboard user', () => {
    localStorage.setItem('authToken', 'token')
    renderApp('/dashboard')

    expect(screen.getByText('User')).toBeInTheDocument()
  })
})
