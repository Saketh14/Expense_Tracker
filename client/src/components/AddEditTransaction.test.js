import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AddEditTransaction from './AddEditTransaction';
import axios from 'axios';

jest.mock('axios');

describe('AddEditTransaction Component', () => {
  const mockProps = {
    setShowAddEditTransactionModal: jest.fn(),
    showAddEditTransactionModal: true,
    getTransactions: jest.fn(),
    setSelectedItemForEdit: jest.fn(),
  };

  beforeEach(() => {
    localStorage.setItem('expense-tracker-user', JSON.stringify({ _id: 'test-user-id' }));
  });

  afterEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  test('renders form fields correctly', () => {
    render(<AddEditTransaction {...mockProps} />);
    
    expect(screen.getByLabelText(/amount/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/type/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/category/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/reference/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
  });

  test('submits new transaction successfully', async () => {
    axios.post.mockResolvedValueOnce({ data: 'Success' });
    
    render(<AddEditTransaction {...mockProps} />);
    
    await userEvent.type(screen.getByLabelText(/amount/i), '100');
    await userEvent.selectOptions(screen.getByLabelText(/type/i), 'income');
    await userEvent.selectOptions(screen.getByLabelText(/category/i), 'salary');
    await userEvent.type(screen.getByLabelText(/date/i), '2024-01-01');
    await userEvent.type(screen.getByLabelText(/reference/i), 'Test ref');
    await userEvent.type(screen.getByLabelText(/description/i), 'Test desc');
    
    fireEvent.click(screen.getByText(/save/i));
    
    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith('/api/transactions/add-transaction', expect.any(Object));
      expect(mockProps.getTransactions).toHaveBeenCalled();
      expect(mockProps.setShowAddEditTransactionModal).toHaveBeenCalledWith(false);
    });
  });
});
