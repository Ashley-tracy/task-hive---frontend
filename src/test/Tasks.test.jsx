
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Tasks from '../pages/Tasks.jsx'

vi.mock('../api/mockTasks', () => ({
  mockGetTasks: vi.fn(),
  mockDeleteTask: vi.fn(),
}))

import { mockGetTasks, mockDeleteTask } from '../api/mockTasks'

const sampleTasks = [
  {
    id: 1,
    title: 'Design login page',
    description: 'Create responsive login UI',
    status: 'in_progress',
    priority: 'high',
    due_date: '2026-12-20',
  },
  {
    id: 2,
    title: 'Write README',
    description: '',
    status: 'unknown_status',
    priority: 'unknown_priority',
    due_date: '',
  },
]

describe('Tasks page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.setItem('authToken', 'token')
    vi.spyOn(window, 'confirm').mockReturnValue(true)
  })

  it('shows loading then renders tasks with fallbacks', async () => {
    mockGetTasks.mockResolvedValue(sampleTasks)

    render(
      <MemoryRouter>
        <Tasks />
      </MemoryRouter>
    )

    expect(screen.getByText('Loading tasks...')).toBeInTheDocument()

    expect(await screen.findByText('Design login page')).toBeInTheDocument()
    expect(screen.getByText('Write README')).toBeInTheDocument()
    expect(screen.getByText('No description')).toBeInTheDocument()
    expect(screen.getByText('Due: N/A')).toBeInTheDocument()
    expect(screen.getAllByText(/in progress/i).length).toBeGreaterThanOrEqual(2)
  })

  it('shows empty state when no tasks are returned', async () => {
    mockGetTasks.mockResolvedValue([])

    render(
      <MemoryRouter>
        <Tasks />
      </MemoryRouter>
    )

    expect(await screen.findByText('No tasks found.')).toBeInTheDocument()
  })

  it('shows error banner when loading tasks fails', async () => {
    mockGetTasks.mockRejectedValue(new Error('Failed to load tasks'))

    render(
      <MemoryRouter>
        <Tasks />
      </MemoryRouter>
    )

    expect(await screen.findByText('Failed to load tasks')).toBeInTheDocument()
  })

  it('reloads tasks when search, status, and priority change', async () => {
    mockGetTasks.mockResolvedValue(sampleTasks)

    render(
      <MemoryRouter>
        <Tasks />
      </MemoryRouter>
    )

    await screen.findByText('Design login page')

    fireEvent.change(screen.getByPlaceholderText('Search title or description...'), {
      target: { value: 'login' },
    })
    await waitFor(() =>
      expect(mockGetTasks).toHaveBeenLastCalledWith({
        search: 'login',
        status: '',
        priority: '',
      })
    )

    const selects = screen.getAllByRole('combobox')
    fireEvent.change(selects[0], { target: { value: 'done' } })
    await waitFor(() =>
      expect(mockGetTasks).toHaveBeenLastCalledWith({
        search: 'login',
        status: 'done',
        priority: '',
      })
    )

    fireEvent.change(selects[1], { target: { value: 'high' } })
    await waitFor(() =>
      expect(mockGetTasks).toHaveBeenLastCalledWith({
        search: 'login',
        status: 'done',
        priority: 'high',
      })
    )
  })

  it('shows message passed in router location state', async () => {
    mockGetTasks.mockResolvedValue([])

    render(
      <MemoryRouter
        initialEntries={[
          { pathname: '/tasks', state: { message: 'Task created successfully' } },
        ]}
      >
        <Tasks />
      </MemoryRouter>
    )

    expect(await screen.findByText('Task created successfully')).toBeInTheDocument()
  })

  it('does not delete when confirm is cancelled', async () => {
    window.confirm.mockReturnValue(false)
    mockGetTasks.mockResolvedValue(sampleTasks)

    render(
      <MemoryRouter>
        <Tasks />
      </MemoryRouter>
    )

    await screen.findByText('Design login page')
    fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[0])

    expect(mockDeleteTask).not.toHaveBeenCalled()
  })

  it('deletes a task when confirmed', async () => {
    mockGetTasks
      .mockResolvedValueOnce(sampleTasks)
      .mockResolvedValueOnce([sampleTasks[1]])
    mockDeleteTask.mockResolvedValue({})

    render(
      <MemoryRouter>
        <Tasks />
      </MemoryRouter>
    )

    await screen.findByText('Design login page')
    fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[0])

    await waitFor(() => expect(mockDeleteTask).toHaveBeenCalledWith(1))
    expect(await screen.findByText('Task deleted successfully')).toBeInTheDocument()
  })

  it('shows error when reloading tasks after delete fails', async () => {
    mockGetTasks
      .mockResolvedValueOnce(sampleTasks)
      .mockRejectedValueOnce(new Error('Reload failed'))
    mockDeleteTask.mockResolvedValue({})

    render(
      <MemoryRouter>
        <Tasks />
      </MemoryRouter>
    )

    await screen.findByText('Design login page')
    fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[0])

    expect(await screen.findByText('Reload failed')).toBeInTheDocument()
  })

  it('shows error when delete fails', async () => {
    mockGetTasks.mockResolvedValue(sampleTasks)
    mockDeleteTask.mockRejectedValue(new Error('Delete failed'))

    render(
      <MemoryRouter>
        <Tasks />
      </MemoryRouter>
    )

    await screen.findByText('Design login page')
    fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[0])

    expect(await screen.findByText('Delete failed')).toBeInTheDocument()
  })
})
