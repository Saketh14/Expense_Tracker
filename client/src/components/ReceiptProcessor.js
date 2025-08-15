import React, { useState } from 'react';
import { createWorker } from 'tesseract.js';
import { message, Upload } from 'antd';
import { InboxOutlined } from '@ant-design/icons';

const { Dragger } = Upload;

const ReceiptProcessor = ({ onReceiptProcessed }) => {
  const [processing, setProcessing] = useState(false);

  const formatReceiptFilename = (originalFile) => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const cleanOriginalName = originalFile.name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-');
    const extension = originalFile.name.split('.').pop();
    
    return `receipt-${timestamp}-${cleanOriginalName}`.substring(0, 100) + '.' + extension;
  };

  const processReceipt = async (file) => {
    setProcessing(true);
    
    try {
      // Rename file
      const renamedFile = new File([file], formatReceiptFilename(file), {
        type: file.type,
        lastModified: file.lastModified,
      });

      // Initialize worker
      const worker = await createWorker();
      await worker.loadLanguage('eng');
      await worker.initialize('eng');
      
      // Get image data
      const imageUrl = URL.createObjectURL(renamedFile);
      
      // Perform OCR
      const { data: { text } } = await worker.recognize(imageUrl);
      
      // Parse the text
      const transactionData = parseReceiptText(text);
      
      // Add filename to transaction data
      if (transactionData) {
        transactionData.receiptImage = renamedFile.name;
      }
      
      // Clean up
      await worker.terminate();
      URL.revokeObjectURL(imageUrl);
      
      if (transactionData) {
        onReceiptProcessed(transactionData);
        console.log(transactionData)
        message.success('Receipt processed successfully');
      } else {
        message.error('Could not extract required information from receipt');
      }
    } catch (err) {
      console.error('Receipt processing error:', err);
      message.error('Failed to process receipt');
    } finally {
      setProcessing(false);
    }
  };

  const parseReceiptText = (text) => {
    try {
      const lines = text.split('\n').map(line => line.trim());
      
      // Extract store name
      const storeName = lines[0] || 'Unknown Store';
      
      // Find total amount
      const totalLine = lines.find(line => 
        line.toLowerCase().includes('total') && 
        /\$?\d+\.\d{2}/.test(line)
      );
      const amount = totalLine ? 
        parseFloat(totalLine.match(/\$?(\d+\.\d{2})/)[1]) : 
        null;
      
      // Find date
      const dateLine = lines.find(line => 
        /\d{1,2}[-/]\d{1,2}[-/]\d{2,4}/.test(line)
      );
      const dateMatch = dateLine?.match(/\d{1,2}[-/]\d{1,2}[-/]\d{2,4}/);
      const date = dateMatch ? 
        new Date(dateMatch[0].replace(/[-/]/g, '/')) : 
        new Date();
      
      // Extract items
      const items = lines
        .filter(line => /\$?\d+\.\d{2}/.test(line) && !line.toLowerCase().includes('total'))
        .map(line => line.trim())
        .join(', ');

      if (amount) {
        return {
          amount,
          type: 'expense',
          category: 'groceries',
          reference: `Receipt from ${storeName}`,
          description: items || 'Grocery purchase',
          date
        };
      }
      return null;
    } catch (error) {
      console.error('Receipt parsing error:', error);
      return null;
    }
  };

  const uploadProps = {
    name: 'file',
    multiple: false,
    accept: 'image/*',
    showUploadList: false,
    beforeUpload: (file) => {
      processReceipt(file);
      return false; // Prevent default upload behavior
    },
    disabled: processing
  };

  return (
    <div style={{ margin: '20px 0' }}>
      <Dragger {...uploadProps}>
        <p className="ant-upload-drag-icon">
          <InboxOutlined />
        </p>
        <p className="ant-upload-text">
          {processing ? 'Processing receipt...' : 'Click or drag receipt to upload'}
        </p>
        <p className="ant-upload-hint">
          Supports common image formats (PNG, JPG, JPEG)
        </p>
      </Dragger>
    </div>
  );
};

export default ReceiptProcessor;