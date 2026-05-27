import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { formatCurrency, formatDate } from '@/lib/utils';
import apiClient from '@/lib/api';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

interface Transaction {
  id: string;
  transactionType: string;
  amount: number;
  description: string;
  merchantName: string;
  createdAt: string;
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      setIsLoading(true);
      const data = await apiClient.getTransactions(100);
      setTransactions(data);
    } catch (error) {
      toast.error('Failed to load transactions');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <motion.div
        className="space-y-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-3xl font-bold text-gray-900">Transaction History</h1>

        <div className="card">
          {transactions.length > 0 ? (
            <div className="space-y-3">
              {transactions.map((transaction) => (
                <motion.div
                  key={transaction.id}
                  className="flex justify-between items-center py-4 border-b border-gray-100 last:border-0"
                  whileHover={{ backgroundColor: '#f9fafb' }}
                >
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">
                      {transaction.merchantName || transaction.description}
                    </p>
                    <p className="text-sm text-gray-600">{formatDate(transaction.createdAt)}</p>
                  </div>
                  <p className={`font-bold text-lg ${
                    transaction.transactionType === 'deposit' || transaction.transactionType === 'payment'
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}>
                    {transaction.transactionType === 'deposit' || transaction.transactionType === 'payment' ? '+' : '-'}
                    {formatCurrency(transaction.amount)}
                  </p>
                </motion.div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600 text-center py-8">No transactions found</p>
          )}
        </div>
      </motion.div>
    </Layout>
  );
}
