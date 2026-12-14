import { render, screen } from '@testing-library/react'
import App from '../App'

test('renders TaskHive', () => {
  render(<App />)
  expect(screen.getByText(/taskhive/i)).toBeInTheDocument()
})