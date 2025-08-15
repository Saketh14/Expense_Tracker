import React, { useState } from "react";
import { Form, Input, message, Modal, Select } from "antd";
import Spinner from "./Spinner";
import axios from "axios";
import ReceiptProcessor from "./ReceiptProcessor";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";

function AddEditTransaction({
    setShowAddEditTransactionModal,
    showAddEditTransactionModal,
    selectedItemForEdit,
    setSelectedItemForEdit,
    getTransactions,
}) {
    const [loading, setLoading] = useState(false);
    const [value, setValue] = useState("");
    const [open, setOpen] = useState(false);
    const [dialog, setDialog] = useState({title: '', content: ''});
    const [form] = Form.useForm();

    // Handle amount value change
    const handleChange = (event) => {
        setValue(event.target.value);
        if (event.target.value < 0) {
            setDialog({ title: 'Error', content: 'Value of amount cannot be negative' });
            setOpen(true);
            document.getElementById("myForm").reset();
        }
    };

    // Handle receipt processing
    const handleReceiptProcessed = async (receiptData) => {
        try {
            const user = JSON.parse(localStorage.getItem("expense-tracker-user"));
            setLoading(true);

            // Format and set form values from receipt data
            form.setFieldsValue({
                amount: receiptData.amount,
                type: 'expense',
                category: receiptData.category || 'food',
                reference: receiptData.reference || 'Receipt Upload',
                description: receiptData.description || 'Receipt transaction',
                date: receiptData.date ? receiptData.date.toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
            });

            message.success("Receipt processed successfully");
            setLoading(false);
        } catch (error) {
            console.error("Error processing receipt:", error);
            message.error("Failed to process receipt");
            setLoading(false);
        }
    };

    // Form submission handler
    const onFinish = async (values) => {
        const isValid = validateFormInput(values);
        if(!isValid) return;

        try {
            const user = JSON.parse(localStorage.getItem("expense-tracker-user"));
            setLoading(true);

            if (selectedItemForEdit) {
                await axios.post("/api/transactions/edit-transaction", {
                    payload: {
                        ...values,
                        userid: user._id,
                    },
                    transactionId: selectedItemForEdit._id,
                });
                message.success("Transaction Updated successfully");
            } else {
                await axios.post("/api/transactions/add-transaction", {
                    ...values,
                    userid: user._id,
                });
                message.success("Transaction added successfully");
            }

            getTransactions();
            setShowAddEditTransactionModal(false);
            setSelectedItemForEdit(null);
            form.resetFields();
        } catch (error) {
            message.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    // Form validation
    const validateFormInput = (values) => {
        const fields = Object.keys(values);
        const emptyFields = fields.filter((field) => values[field] === undefined || values[field] === '');
        if (emptyFields.length === 0) return true;

        const messagePostfix = emptyFields.length > 1 ? 'fields cannot be empty!' : 'field cannot be empty!';
        const message = `${emptyFields.map(capitalizeFirstLetter).join(', ')} ${messagePostfix}`;
        setDialog({ title: 'Validation Error', content: message });
        setOpen(true);
        return false;
    };

    const capitalizeFirstLetter = (string) => string.charAt(0).toUpperCase() + string.slice(1);

    const validateDate = (_, value) => {
        const pickedDate = new Date(value);
        const currentDate = new Date();
        return currentDate.valueOf() < pickedDate.valueOf() 
            ? Promise.reject(new Error('Not accepted')) 
            : Promise.resolve();
    };

    const resetDialog = () => {
        setOpen(false);
        setDialog({ title: '', content: '' });
    };

    // Custom dialog component
    const CustomDialog = ({ open, onClose, title, content }) => {
        return (
            <Dialog open={open} onClose={onClose}>
                <DialogTitle>{title}</DialogTitle>
                <DialogContent>
                    <DialogContentText>{content}</DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        );
    };

    return (
        <Modal
            title={selectedItemForEdit ? 'Edit Transaction' : 'Add Transaction'}
            visible={showAddEditTransactionModal}
            onCancel={() => {
                setShowAddEditTransactionModal(false);
                form.resetFields();
            }}
            footer={false}
        >
            <CustomDialog open={open} onClose={resetDialog} title={dialog.title} content={dialog.content} />
            {loading && <Spinner />}
            
            {/* Show receipt processor only for new transactions */}
            {!selectedItemForEdit && (
                <div style={{ marginBottom: '20px' }}>
                    <h4>Upload Receipt (Optional)</h4>
                    <ReceiptProcessor onReceiptProcessed={handleReceiptProcessed} />
                </div>
            )}

            {/* Transaction form */}
            <Form
                layout="vertical"
                className="transaction-form"
                onFinish={onFinish}
                initialValues={selectedItemForEdit}
                form={form}
                id="myForm"
            >
                <Form.Item 
                    label="Amount" 
                    name="amount" 
                    rules={[{ required: true, message: 'Please enter amount' }]}
                >
                    <Input type="number" onBlur={handleChange} />
                </Form.Item>

                <Form.Item 
                    label="Type" 
                    name="type"
                    rules={[{ required: true, message: 'Please select type' }]}
                >
                    <Select>
                        <Select.Option value="income">Income</Select.Option>
                        <Select.Option value="expense">Expense</Select.Option>
                    </Select>
                </Form.Item>

                <Form.Item 
                    label="Category" 
                    name="category"
                    rules={[{ required: true, message: 'Please select category' }]}
                >
                    <Select>
                        <Select.Option value="salary">Salary</Select.Option>
                        <Select.Option value="freelance">Freelance</Select.Option>
                        <Select.Option value="food">Food</Select.Option>
                        <Select.Option value="entertainment">Entertainment</Select.Option>
                        <Select.Option value="investment">Investment</Select.Option>
                        <Select.Option value="travel">Travel</Select.Option>
                        <Select.Option value="education">Education</Select.Option>
                        <Select.Option value="medical">Medical</Select.Option>
                        <Select.Option value="tax">Tax</Select.Option>
                    </Select>
                </Form.Item>

                <Form.Item 
                    label="Date" 
                    name="date"
                    rules={[
                        { required: true, message: 'Please select date' },
                        { validator: validateDate }
                    ]}
                >
                    <Input type="date" />
                </Form.Item>

                <Form.Item 
                    label="Reference" 
                    name="reference"
                    rules={[{ required: true, message: 'Please enter reference' }]}
                >
                    <Input type="text" />
                </Form.Item>

                <Form.Item 
                    label="Description" 
                    name="description"
                    rules={[{ required: true, message: 'Please enter description' }]}
                >
                    <Input type="text" />
                </Form.Item>

                <div className="d-flex justify-content-end">
                    <button className="primary" type="submit">
                        {selectedItemForEdit ? 'Update' : 'Save'}
                    </button>
                </div>
            </Form>
        </Modal>
    );
}

export default AddEditTransaction;