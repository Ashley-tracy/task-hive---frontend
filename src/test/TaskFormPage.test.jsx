
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import TaskFormPage from '../pages/TaskFormPage.jsx'

vi.mock('../api/mockTasks', () => ({
  mockCreateTask: vi.fn(),
  mockUpdateTask: vi.fn(),
  mockGetTaskById: vi.fn(),
}))

import {
  mockCreateTask,
  mockUpdateTask,
  mockGetTaskById,
} from '../api/mockTasks'

describe('TaskFormPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.setItem('authToken', 'token')
  })

  it('renders create mode and shows validation error when title is empty', async () => {
    render(
      <MemoryRouter initialEntries={['/tasks/new']}>
        <Routes>
          <Route path="/tasks/new" element={<TaskFormPage />} />
        </Routes>
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { name: 'Create New Task' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Create Task' }))

    expect(await screen.findByText('Title is required')).toBeInTheDocument()
    expect(mockCreateTask).not.toHaveBeenCalled()
  })

  it('creates a task and shows saving state then success', async () => {
    let resolveCreate
    mockCreateTask.mockImplementation(
      () => new Promise((resolve) => { resolveCreate = resolve })
    )

    render(
      <MemoryRouter initialEntries={['/tasks/new']}>
        <Routes>
          <Route path="/tasks/new" element={<TaskFormPage />} />
          <Route path="/tasks" element={<div>Tasks page</div>} />
        </Routes>
      </MemoryRouter>
    )

    fireEvent.change(screen.getByPlaceholderText('Task title'), {
      target: { value: 'New task' },
    })
    fireEvent.change(screen.getByPlaceholderText('Details...'), {
      target: { value: 'Some details' },
    })
    fireEvent.change(screen.getByDisplayValue('Medium'), {
      target: { value: 'high' },
    })
    fireEvent.change(screen.getByDisplayValue('To Do'), {
      target: { value: 'in_progress' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Create Task' }))

    expect(screen.getByRole('button', { name: 'Saving...' })).toBeDisabled()

    resolveCreate({ id: 1 })

    expect(await screen.findByText('Task created successfully!')).toBeInTheDocument()
    expect(mockCreateTask).toHaveBeenCalledWith({
      title: 'New task',
      description: 'Some details',
      due_date: '',
      priority: 'high',
      status: 'in_progress',
    })

    expect(
      await screen.findByText('Tasks page', {}, { timeout: 2000 })
    ).toBeInTheDocument()
  })

  it('shows an error when creating a task fails', async () => {
    mockCreateTask.mockRejectedValue(new Error('Create failed'))

    render(
      <MemoryRouter initialEntries={['/tasks/new']}>
        <Routes>
          <Route path="/tasks/new" element={<TaskFormPage />} />
        </Routes>
      </MemoryRouter>
    )

    fireEvent.change(screen.getByPlaceholderText('Task title'), {
      target: { value: 'Fail task' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Create Task' }))

    expect(await screen.findByText('Create failed')).toBeInTheDocument()
  })

  it('loads and updates an existing task in edit mode', async () => {
    mockGetTaskById.mockResolvedValue({
      title: 'Existing task',
      description: 'Old details',
      due_date: '2026-12-20',
      priority: 'medium',
      status: 'todo',
    })
    mockUpdateTask.mockResolvedValue({ id: 1 })

    render(
      <MemoryRouter initialEntries={['/tasks/1/edit']}>
        <Routes>
          <Route path="/tasks/:id/edit" element={<TaskFormPage />} />
          <Route path="/tasks" element={<div>Tasks page</div>} />
        </Routes>
      </MemoryRouter>
    )

    expect(await screen.findByDisplayValue('Existing task')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Edit Task' })).toBeInTheDocument()

    fireEvent.change(screen.getByDisplayValue('Existing task'), {
      target: { value: 'Updated task' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Update Task' }))

    expect(await screen.findByText('Task updated successfully!')).toBeInTheDocument()
    expect(mockUpdateTask).toHaveBeenCalledWith(
      '1',
      expect.objectContaining({ title: 'Updated task' })
    )

    expect(
      await screen.findByText('Tasks page', {}, { timeout: 2000 })
    ).toBeInTheDocument()
  })

  it('shows an error when loading the task fails in edit mode', async () => {
    mockGetTaskById.mockRejectedValue(new Error('Task not found'))

    render(
      <MemoryRouter initialEntries={['/tasks/99/edit']}>
        <Routes>
          <Route path="/tasks/:id/edit" element={<TaskFormPage />} />
        </Routes>
      </MemoryRouter>
    )

    expect(await screen.findByText('Task not found')).toBeInTheDocument()
  })

  it('shows an error when updating a task fails', async () => {
    mockGetTaskById.mockResolvedValue({
      title: 'Existing task',
      description: '',
      due_date: '',
      priority: 'medium',
      status: 'todo',
    })
    mockUpdateTask.mockRejectedValue(new Error('Update failed'))

    render(
      <MemoryRouter initialEntries={['/tasks/1/edit']}>
        <Routes>
          <Route path="/tasks/:id/edit" element={<TaskFormPage />} />
        </Routes>
      </MemoryRouter>
    )

    expect(await screen.findByDisplayValue('Existing task')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Update Task' }))

    expect(await screen.findByText('Update failed')).toBeInTheDocument()
  })
})
