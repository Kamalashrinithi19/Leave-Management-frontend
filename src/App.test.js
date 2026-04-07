import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { AppDataProvider } from './context/AppDataContext';

test('renders login page heading', () => {
  render(
    <MemoryRouter>
      <AuthProvider>
        <AppDataProvider>
          <App />
        </AppDataProvider>
      </AuthProvider>
    </MemoryRouter>
  );

  expect(screen.getByText(/access your dashboard/i)).toBeInTheDocument();
});
