import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import { CreditCard, TrendingUp, Send, Eye, EyeOff, Plus } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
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
}

interface Transaction {
  id: string;
  transactionType: string;
  amount: number;
  description: string;
  merchantName: string;
  createdAt: string;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showBalances, setShowBalances] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [totalBalance, setTotalBalance] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [accountsData, transactionsData] = await Promise.all([
        apiClient.getAccounts(),
        apiClient.getTransactions(10),
      ]);

      setAccounts(accountsData);
      setTransactions(transactionsData);

      const total = accountsData.reduce((sum: number, acc: Account) => sum + acc.balance, 0);
      setTotalBalance(total);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.3 },
    },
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
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        {/* Welcome Header */}
        <motion.div variants={itemVariants}>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.firstName}!
          </h1>
          <p className="text-gray-600 mt-2">Here's your financial overview</p>
        </motion.div>

        {/* Total Balance Card */}
        <motion.div
          className="bg-gradient-to-br from-primary to-secondary rounded-2xl shadow-lg p-8 text-white"
          variants={itemVariants}
        >
          <div className="flex justify-between items-start mb-12">
            <div>
              <p className="text-blue-100 text-sm mb-2">Total Balance</p>
              <div className="flex items-center gap-4">
                <h2 className="text-4xl font-bold">
                  {showBalances ? formatCurrency(totalBalance) : '••••••'}
                </h2>
                <button
                  onClick={() => setShowBalances(!showBalances)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  {showBalances ? <Eye size={24} /> : <EyeOff size={24} />}
                </button>
              </div>
            </div>
            <CreditCard size={40} className="text-cyan-400" />
          </div>
          <div className="flex justify-between text-sm">
            <div>
              <p className="text-blue-100">Account Type</p>
              <p className="font-semibold">Premium</p>
            </div>
            <div>
              <p className="text-blue-100">Member Since</p>
              <p className="font-semibold">{formatDate(user?.createdAt || new Date().toISOString())}</p>
            </div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div className="grid grid-cols-1 md:grid-cols-4 gap-4" variants={itemVariants}>
          <a
            href="/transfer"
            className="card flex items-center gap-4 hover:shadow-lg transition-all cursor-pointer"
          >
            <div className="p-3 bg-blue-100 rounded-lg">
              <Send className="text-primary" size={24} />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Transfer</p>
              <p className="text-sm text-gray-600">Send money</p>
            </div>
          </a>

          <a
            href="/cards"
            className="card flex items-center gap-4 hover:shadow-lg transition-all cursor-pointer"
          >
            <div className="p-3 bg-green-100 rounded-lg">
              <CreditCard className="text-green-600" size={24} />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Cards</p>
              <p className="text-sm text-gray-600">Manage cards</p>
            </div>
          </a>

          <a
            href="/accounts"
            className="card flex items-center gap-4 hover:shadow-lg transition-all cursor-pointer"
          >
            <div className="p-3 bg-purple-100 rounded-lg">
              <Plus className="text-purple-600" size={24} />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Accounts</p>
              <p className="text-sm text-gray-600">View accounts</p>
            </div>
          </a>

          <a
            href="/transactions"
            className="card flex items-center gap-4 hover:shadow-lg transition-all cursor-pointer"
          >
            <div className="p-3 bg-orange-100 rounded-lg">
              <TrendingUp className="text-orange-600" size={24} />
            </div>
            <div>
              <p className="font-semibold text-gray-900">History</p>
              <p className="text-sm text-gray-600">View history</p>
            </div>
          </a>
        </motion.div>

        {/* Accounts Overview */}
        <motion.div className="space-y-4" variants={itemVariants}>
          <h3 className="text-2xl font-bold text-gray-900">Your Accounts</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                <div className="border-t border-gray-200 pt-4">
                  <p className="text-sm text-gray-600 mb-1">Available Balance</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {showBalances ? formatCurrency(account.balance) : '••••••'}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Recent Transactions */}
        <motion.div className="space-y-4" variants={itemVariants}>
          <div className="flex justify-between items-center">
            <h3 className="text-2xl font-bold text-gray-900">Recent Transactions</h3>
            <a href="/transactions" className="text-primary hover:underline text-sm font-semibold">
              View All
            </a>
          </div>
          <div className="card space-y-3">
            {transactions.length > 0 ? (
              transactions.slice(0, 5).map((transaction) => (
                <div key={transaction.id} className="flex justify-between items-center py-3 border-b border-gray-100 last:border-0">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{transaction.merchantName || transaction.description}</p>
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
                </div>
              ))
            ) : (
              <p className="text-gray-600 text-center py-8">No transactions yet</p>
            )}
          </div>
        </motion.div>
      </motion.div>
    </Layout>
  );
}
