import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Select, message } from 'antd';
import axios from 'axios';

function BudgetManagement({ visible, onCancel, categories }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [budgets, setBudgets] = useState({});

  const user = JSON.parse(localStorage.getItem("expense-tracker-user"));

  useEffect(() => {
    if (visible) {
      fetchBudgets();
    }
  }, [visible]);

  const fetchBudgets = async () => {
    try {
      const response = await axios.get('/api/budgets/get-budgets', {
        params: { userid: user._id }
      });
      
      // Convert array to object for easier access
      const budgetObj = {};
      response.data.forEach(budget => {
        budgetObj[budget.category] = budget;
      });
      setBudgets(budgetObj);
      
      // Set initial form values
      const initialValues = {};
      categories.forEach(category => {
        initialValues[category] = budgetObj[category]?.amount || '';
      });
      form.setFieldsValue(initialValues);
    } catch (error) {
      message.error('Failed to fetch budgets');
    }
  };

  const onFinish = async (values) => {
    setLoading(true);
    try {
      // Filter out empty values and convert to budget objects
      const budgetPromises = Object.entries(values)
        .filter(([_, amount]) => amount)
        .map(([category, amount]) => {
          return axios.post('/api/budgets/set-budget', {
            userid: user._id,
            category,
            amount: parseFloat(amount),
            period: 'monthly'
          });
        });

      await Promise.all(budgetPromises);
      message.success('Budgets updated successfully');
      onCancel();
    } catch (error) {
      message.error('Failed to update budgets');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Manage Category Budgets"
      visible={visible}
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={loading}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
      >
        {categories.map(category => (
          <Form.Item
            key={category}
            name={category}
            label={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 500 }}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </span>
                {budgets[category]?.amount && (
                  <span style={{ fontSize: '0.9em', color: '#666' }}>
                    Current: ${budgets[category].amount}
                  </span>
                )}
              </div>
            }
            rules={[
              {
                pattern: /^\d*\.?\d*$/,
                message: 'Please enter a valid amount'
              }
            ]}
          >
            <Input
              prefix="$"
              placeholder={`Set budget for ${category}`}
              type="number"
              min="0"
              step="0.01"
              style={{ width: '100%' }}
            />
          </Form.Item>
        ))}
      </Form>
    </Modal>
  );
}

export default BudgetManagement;