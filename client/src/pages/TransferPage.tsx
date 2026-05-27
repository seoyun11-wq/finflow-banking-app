import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Send, Loader, AlertCircle } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import apiClient from '@/lib/api';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

interface Account {
  id: string;
  accountName: string;
  accountNumber: string;
  balance: number;
}

export default function TransferPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [fromAccountId, setFromAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isTransferring, setIsTransferring] = useState(false);

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    try {
      setIsLoading(true);
      const data = await apiClient.getAccounts();
      setAccounts(data);
      if (data.length > 0) {
        setFromAccountId(data[0].id);
        if (data.length > 1) {
          setToAccountId(data[1].id);
        }
      }
    } catch (error) {
      toast.error('Failed to load accounts');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fromAccountId || !toAccountId || !amount) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (fromAccountId === toAccountId) {
      toast.error('Cannot transfer to the same account');
      return;
    }

    const fromAccount = accounts.find(a => a.id === fromAccountId);
    if (fromAccount && parseFloat(amount) > fromAccount.balance) {
      toast.error('Insufficient funds');
      return;
    }

    try {
      setIsTransferring(true);
      await apiClient.transfer(fromAccountId, toAccountId, parseFloat(amount), description);
      toast.success('Transfer completed successfully!');
      setAmount('');
      setDescription('');
      await loadAccounts();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Transfer failed');
    } finally {
      setIsTransferring(false);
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

  const fromAccount = accounts.find(a => a.id === fromAccountId);

  return (
    <Layout>
      <motion.div
        className="max-w-2xl mx-auto space-y-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-3xl font-bold text-gray-900">Transfer Money</h1>

        <div className="card space-y-6">
          <form onSubmit={handleTransfer} className="space-y-6">
            {/* From Account */}
            <div>
              <label className="label-text">From Account</label>
              <select
                value={fromAccountId}
                onChange={(e) => setFromAccountId(e.target.value)}
                className="input-field"
              >
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.accountName} - {formatCurrency(account.balance)}
                  </option>
                ))}
              </select>
            </div>

            {/* To Account */}
            <div>
              <label className="label-text">To Account</label>
              <select
                value={toAccountId}
                onChange={(e) => setToAccountId(e.target.value)}
                className="input-field"
              >
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.accountName} - {formatCurrency(account.balance)}
                  </option>
                ))}
              </select>
            </div>

            {/* Amount */}
            <div>
              <label className="label-text">Amount</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 font-semibold">$</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="input-field pl-8"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  required
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="label-text">Description (Optional)</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input-field"
                placeholder="e.g., Rent payment"
              />
            </div>

            {/* Available Balance Warning */}
            {fromAccount && parseFloat(amount) > fromAccount.balance && (
              <motion.div
                className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
                <div>
                  <p className="font-semibold text-red-900">Insufficient Funds</p>
                  <p className="text-sm text-red-700">Available balance: {formatCurrency(fromAccount.balance)}</p>
                </div>
              </motion.div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isTransferring || !amount}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {isTransferring ? (
                <>
                  <Loader className="animate-spin" size={20} />
                  Processing...
                </>
              ) : (
                <>
                  <Send size={20} />
                  Send Money
                </>
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </Layout>
  );
}
