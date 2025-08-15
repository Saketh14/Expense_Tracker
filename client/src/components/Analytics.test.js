import React from 'react';
import { render, screen } from '@testing-library/react';
import Analytics from './Analytics';

describe('Analytics Component', () => {
  const mockTransactions = [
    {
      amount: 1000,
      type: 'income',
      category: 'salary',
      date: '2024-01-01'
    },
    {
      amount: 500,
      type: 'expense',
      category: 'food',
      date: '2024-01-02'
    }
  ];

  test('renders total transactions correctly', () => {
    render(<Analytics transactions={mockTransactions} type="all" />);
    
    expect(screen.getByText(/total transactions : 2/i)).toBeInTheDocument();
    expect(screen.getByText(/income : 1/i)).toBeInTheDocument();
    expect(screen.getByText(/expense : 1/i)).toBeInTheDocument();
  });

  test('renders category analysis for both income and expense', () => {
    render(<Analytics transactions={mockTransactions} type="all" />);
    
    expect(screen.getByText(/income - category wise/i)).toBeInTheDocument();
    expect(screen.getByText(/expense - category wise/i)).toBeInTheDocument();
  });

  test('calculates turnover correctly', () => {
    render(<Analytics transactions={mockTransactions} type="all" />);
    
    expect(screen.getByText(/total turnover : 1500/i)).toBeInTheDocument();
    expect(screen.getByText(/income : 1000/i)).toBeInTheDocument();
    expect(screen.getByText(/expense : 500/i)).toBeInTheDocument();
  });
});