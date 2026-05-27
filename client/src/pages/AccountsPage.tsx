import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Plus, Loader } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import apiClient from '@/lib/api';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

interface Account {
  id: string;
  accountType: string;
  accountNumber: string;
  balance: number;
  availableBalance: number;
  accountName: string;
  interestRate: number;
}

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newAccountType, setNewAccountType] = useState('checking');

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    try {
      setIsLoading(true);
      const data = await apiClient.getAccounts();
      setAccounts(data);
    } catch (error) {
      toast.error('Failed to load accounts');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateAccount = async () => {
    try {
      await apiClient.createAccount(newAccountType);
      toast.success('Account created successfully');
      setShowCreateForm(false);
      setNewAccountType('checking');
      await loadAccounts();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create account');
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
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Your Accounts</h1>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} />
            New Account
          </button>
        </div>

        {showCreateForm && (
          <motion.div
            className="card space-y-4"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3 className="font-bold text-lg">Create New Account</h3>
            <div>
              <label className="label-text">Account Type</label>
              <select
                value={newAccountType}
                onChange={(e) => setNewAccountType(e.target.value)}
                className="input-field"
              >
                <option value="checking">Checking</option>
                <option value="savings">Savings</option>
                <option value="money_market">Money Market</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button onClick={handleCreateAccount} className="btn-primary flex-1">
                Create
              </button>
              <button
                onClick={() => setShowCreateForm(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {accounts.map((account) => (
            <motion.div
              key={account.id}
              className="card"
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-sm text-gray-600">{account.accountName}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {account.accountNumber.slice(-4) ? `•••• ${account.accountNumber.slice(-4)}` : 'N/A'}
                  </p>
                </div>
                <span className="text-xs font-semibold text-white bg-primary px-3 py-1 rounded-full">
                  {account.accountType}
                </span>
              </div>
              <div className="border-t border-gray-200 pt-4 space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Available Balance</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(account.balance)}</p>
                </div>
                {account.interestRate > 0 && (
                  <div>
                    <p className="text-sm text-gray-600">Interest Rate</p>
                    <p className="font-semibold text-green-600">{account.interestRate}% APY</p>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </Layout>
  );
}
