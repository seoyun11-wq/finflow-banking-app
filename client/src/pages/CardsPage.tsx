import React, { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { CreditCard, Lock, Plus, Loader } from 'lucide-react';
import apiClient from '@/lib/api';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

interface Card {
  id: string;
  cardType: string;
  cardNetwork: string;
  cardNumberLastFour: string;
  cardholderName: string;
  expiryMonth: number;
  expiryYear: number;
  status: string;
  isPrimary: boolean;
}

interface Account {
  id: string;
  accountName: string;
}

export default function CardsPage() {
  const [cards, setCards] = useState<Card[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    accountId: '',
    cardType: 'debit',
    cardNetwork: 'visa',
    cardholderName: '',
    expiryMonth: new Date().getMonth() + 1,
    expiryYear: new Date().getFullYear() + 3,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [cardsData, accountsData] = await Promise.all([
        apiClient.getCards(),
        apiClient.getAccounts(),
      ]);
      setCards(cardsData);
      setAccounts(accountsData);
      if (accountsData.length > 0 && !formData.accountId) {
        setFormData(prev => ({ ...prev, accountId: accountsData[0].id }));
      }
    } catch (error) {
      toast.error('Failed to load cards');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.accountId || !formData.cardholderName) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setIsCreating(true);
      await apiClient.createCard(
        formData.accountId,
        formData.cardType,
        formData.cardNetwork,
        formData.cardholderName,
        formData.expiryMonth,
        formData.expiryYear
      );
      toast.success('Card created successfully');
      setShowCreateForm(false);
      setFormData({
        accountId: accounts[0]?.id || '',
        cardType: 'debit',
        cardNetwork: 'visa',
        cardholderName: '',
        expiryMonth: new Date().getMonth() + 1,
        expiryYear: new Date().getFullYear() + 3,
      });
      await loadData();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create card');
    } finally {
      setIsCreating(false);
    }
  };

  const getCardColor = (network: string) => {
    const colors: { [key: string]: string } = {
      visa: 'from-blue-600 to-blue-400',
      mastercard: 'from-red-600 to-orange-400',
      amex: 'from-green-600 to-emerald-400',
      discover: 'from-orange-600 to-yellow-400',
    };
    return colors[network.toLowerCase()] || 'from-gray-600 to-gray-400';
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
          <h1 className="text-3xl font-bold text-gray-900">Your Cards</h1>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} />
            New Card
          </button>
        </div>

        {showCreateForm && (
          <motion.div
            className="card space-y-4"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3 className="font-bold text-lg">Create New Card</h3>
            <form onSubmit={handleCreateCard} className="space-y-4">
              <div>
                <label className="label-text">Account</label>
                <select
                  value={formData.accountId}
                  onChange={(e) => setFormData(prev => ({ ...prev, accountId: e.target.value }))}
                  className="input-field"
                  required
                >
                  {accounts.map((account) => (
                    <option key={account.id} value={account.id}>
                      {account.accountName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-text">Card Type</label>
                  <select
                    value={formData.cardType}
                    onChange={(e) => setFormData(prev => ({ ...prev, cardType: e.target.value }))}
                    className="input-field"
                  >
                    <option value="debit">Debit</option>
                    <option value="credit">Credit</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">Network</label>
                  <select
                    value={formData.cardNetwork}
                    onChange={(e) => setFormData(prev => ({ ...prev, cardNetwork: e.target.value }))}
                    className="input-field"
                  >
                    <option value="visa">Visa</option>
                    <option value="mastercard">Mastercard</option>
                    <option value="amex">American Express</option>
                    <option value="discover">Discover</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="label-text">Cardholder Name</label>
                <input
                  type="text"
                  value={formData.cardholderName}
                  onChange={(e) => setFormData(prev => ({ ...prev, cardholderName: e.target.value }))}
                  className="input-field"
                  placeholder="John Doe"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-text">Expiry Month</label>
                  <select
                    value={formData.expiryMonth}
                    onChange={(e) => setFormData(prev => ({ ...prev, expiryMonth: parseInt(e.target.value) }))}
                    className="input-field"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
                      <option key={month} value={month}>
                        {month.toString().padStart(2, '0')}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label-text">Expiry Year</label>
                  <select
                    value={formData.expiryYear}
                    onChange={(e) => setFormData(prev => ({ ...prev, expiryYear: parseInt(e.target.value) }))}
                    className="input-field"
                  >
                    {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() + i).map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-2">
                <button type="submit" disabled={isCreating} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  {isCreating ? (
                    <>
                      <Loader className="animate-spin" size={20} />
                      Creating...
                    </>
                  ) : (
                    'Create Card'
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card) => (
            <motion.div
              key={card.id}
              className={`bg-gradient-to-br ${getCardColor(card.cardNetwork)} rounded-2xl p-6 text-white shadow-lg relative overflow-hidden`}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
            >
              {/* Card Background Pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 right-0 w-40 h-40 bg-white rounded-full -mr-20 -mt-20"></div>
              </div>

              <div className="relative z-10">
                <div className="flex justify-between items-start mb-12">
                  <div>
                    <p className="text-sm opacity-75">Card Number</p>
                    <p className="text-xl font-mono tracking-widest">•••• •••• •••• {card.cardNumberLastFour}</p>
                  </div>
                  <CreditCard size={32} className="opacity-75" />
                </div>

                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-xs opacity-75">Card Holder</p>
                    <p className="font-semibold">{card.cardholderName}</p>
                  </div>
                  <div>
                    <p className="text-xs opacity-75">Expires</p>
                    <p className="font-semibold">
                      {card.expiryMonth.toString().padStart(2, '0')}/{card.expiryYear.toString().slice(-2)}
                    </p>
                  </div>
                </div>

                {card.isPrimary && (
                  <div className="mt-4 inline-block bg-white/20 px-3 py-1 rounded-full text-xs font-semibold">
                    Primary Card
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {cards.length === 0 && !showCreateForm && (
          <div className="card text-center py-12">
            <Lock size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 mb-4">No cards yet</p>
            <button
              onClick={() => setShowCreateForm(true)}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Plus size={20} />
              Create Your First Card
            </button>
          </div>
        )}
      </motion.div>
    </Layout>
  );
}
