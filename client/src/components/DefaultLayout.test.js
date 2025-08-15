import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import DefaultLayout from './DefaultLayout';

// Mock useNavigate
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn()
}));

describe('DefaultLayout Component', () => {
  beforeEach(() => {
    localStorage.setItem('expense-tracker-user', JSON.stringify({ name: 'Test User' }));
  });

  afterEach(() => {
    localStorage.clear();
  });

  test('renders header with app name', () => {
    render(
      <BrowserRouter>
        <DefaultLayout>
          <div>Test Content</div>
        </DefaultLayout>
      </BrowserRouter>
    );
    
    expect(screen.getByText(/expense tracker/i)).toBeInTheDocument();
  });

  test('displays user name in profile button', () => {
    render(
      <BrowserRouter>
        <DefaultLayout>
          <div>Test Content</div>
        </DefaultLayout>
      </BrowserRouter>
    );
    
    expect(screen.getByText('Test User')).toBeInTheDocument();
  });

  test('renders child content', () => {
    render(
      <BrowserRouter>
        <DefaultLayout>
          <div>Test Content</div>
        </DefaultLayout>
      </BrowserRouter>
    );
    
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });
});