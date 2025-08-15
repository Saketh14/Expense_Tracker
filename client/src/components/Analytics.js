import { Progress, Card } from "antd";
import React, { useState, useEffect } from "react";
import axios from "axios";
import "../resources/analytics.css";

function Analytics({ transactions, type }) {
  const [budgets, setBudgets] = useState({});
  const user = JSON.parse(localStorage.getItem("expense-tracker-user"));

  const categories = [
    "salary",
    "entertainment",
    "freelance",
    "food",
    "travel",
    "investment",
    "education",
    "medical",
    "tax",
  ];

  useEffect(() => {
    fetchBudgets();
  }, []);

  const fetchBudgets = async () => {
    try {
      const response = await axios.get('/api/budgets/get-budgets', {
        params: { userid: user._id }
      });
      
      const budgetObj = {};
      response.data.forEach(budget => {
        budgetObj[budget.category] = budget.amount;
      });
      setBudgets(budgetObj);
    } catch (error) {
      console.error('Failed to fetch budgets:', error);
    }
  };

  // Calculate basic statistics
  const totalTransactions = transactions.length;
  const totalIncomeTransactions = transactions.filter(t => t.type === "income");
  const totalExpenseTransactions = transactions.filter(t => t.type === "expense");

  const totalTurnover = transactions.reduce((acc, t) => acc + t.amount, 0);
  const totalIncomeTurnover = totalIncomeTransactions.reduce((acc, t) => acc + t.amount, 0);
  const totalExpenseTurnover = totalExpenseTransactions.reduce((acc, t) => acc + t.amount, 0);

  const EmptyPlaceholder = ({ message }) => (
    <div className="empty-placeholder">{message}</div>
  );

  const CategoryWiseTransactionChart = ({ transactionType, totalTurnOver }) => {
    const categoryList = [];
    
    categories.forEach((category) => {
      const categoryTransactions = transactions.filter(t => 
        t.type === transactionType && t.category === category
      );
      
      const amount = categoryTransactions.reduce((acc, t) => acc + t.amount, 0);
      const budget = budgets[category] || 0;
      
      if (amount > 0 || (transactionType === 'expense' && budget > 0)) {
        categoryList.push(
          <Card className="budget-category-card" key={category}>
            <h5>{category.charAt(0).toUpperCase() + category.slice(1)}</h5>
            
            {/* Show category's share of total transactions */}
            <div className="category-share">
              <small>Share of Total {transactionType}</small>
              <Progress
                percent={((amount / totalTurnOver) * 100).toFixed(0)}
                strokeColor="#0B5AD9"
              />
            </div>
            
            {/* Show budget comparison for expenses */}
            {transactionType === 'expense' && budget > 0 && (
              <div className="budget-comparison">
                <div className="budget-header">
                  <small>Budget Utilization</small>
                  <small>${amount.toFixed(2)} / ${budget.toFixed(2)}</small>
                </div>
                <Progress
                  percent={Math.min((amount / budget) * 100, 100).toFixed(0)}
                  strokeColor={amount > budget ? '#ff4d4f' : '#52c41a'}
                  status={amount > budget ? 'exception' : 'normal'}
                />
                {amount > budget && (
                  <small className="budget-warning">
                    Over budget by ${(amount - budget).toFixed(2)}
                  </small>
                )}
              </div>
            )}
          </Card>
        );
      }
    });
    
    return categoryList.length > 0 ? (
      <div className="category-grid">{categoryList}</div>
    ) : (
      <EmptyPlaceholder message={`No ${transactionType} found for the selected duration and type`}/>
    );
  };

  return (
    <div className="analytics">
      {/* Summary Cards */}
      <div className="row">
        <div className="col-md-4 mt-3">
          <Card className="analytics-card">
            <h4>Total Transactions: {totalTransactions}</h4>
            <hr />
            <h5>Income: {totalIncomeTransactions.length}</h5>
            <h5>Expense: {totalExpenseTransactions.length}</h5>
            <div className="progress-bars">
              <Progress
                type="circle"
                percent={(totalIncomeTransactions.length / totalTransactions * 100) || 0}
                strokeColor="#5DD64F"
              />
              <Progress
                type="circle"
                percent={(totalExpenseTransactions.length / totalTransactions * 100) || 0}
                strokeColor="#E5572F"
              />
            </div>
          </Card>
        </div>

        <div className="col-md-4 mt-3">
          <Card className="analytics-card">
            <h4>Total Turnover: ${totalTurnover.toFixed(2)}</h4>
            <hr />
            <h5>Income: ${totalIncomeTurnover.toFixed(2)}</h5>
            <h5>Expense: ${totalExpenseTurnover.toFixed(2)}</h5>
            <div className="progress-bars">
              <Progress
                type="circle"
                percent={(totalIncomeTurnover / totalTurnover * 100) || 0}
                strokeColor="#5DD64F"
              />
              <Progress
                type="circle"
                percent={(totalExpenseTurnover / totalTurnover * 100) || 0}
                strokeColor="#E5572F"
              />
            </div>
          </Card>
        </div>
      </div>

      <hr />

      {/* Category Analysis */}
      <div className="row">
        {(type === 'all' || type === 'income') && (
          <div className="col-md-6">
            <Card className="category-analysis-card">
              <h4>Income - Category Wise</h4>
              <CategoryWiseTransactionChart
                transactionType="income"
                totalTurnOver={totalIncomeTurnover}
              />
            </Card>
          </div>
        )}

        {(type === 'all' || type === 'expense') && (
          <div className="col-md-6">
            <Card className="category-analysis-card">
              <h4>Expense - Category Wise</h4>
              <CategoryWiseTransactionChart
                transactionType="expense"
                totalTurnOver={totalExpenseTurnover}
              />
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

export default Analytics;