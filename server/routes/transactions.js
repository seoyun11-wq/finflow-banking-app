import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { query, getOne, getAll, execute, transaction } from '../db.js';
import { authenticateToken } from '../auth.js';

const router = express.Router();

// Get transactions for an account
router.get('/account/:accountId', authenticateToken, async (req, res) => {
  try {
    const { limit = 50, offset = 0 } = req.query;

    // Verify account belongs to user
    const account = await getOne(
      'SELECT id FROM accounts WHERE id = $1 AND user_id = $2',
      [req.params.accountId, req.user.userId]
    );

    if (!account) {
      return res.status(404).json({ error: 'Account not found' });
    }

    const transactions = await getAll(
      `SELECT id, from_account_id, to_account_id, from_user_id, to_user_id, transaction_type, amount,
              currency, description, merchant_name, merchant_category, status, reference_number, created_at
       FROM transactions 
       WHERE (from_account_id = $1 OR to_account_id = $1)
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [req.params.accountId, parseInt(limit), parseInt(offset)]
    );

    res.json(transactions.map(t => ({
      id: t.id,
      fromAccountId: t.from_account_id,
      toAccountId: t.to_account_id,
      fromUserId: t.from_user_id,
      toUserId: t.to_user_id,
      transactionType: t.transaction_type,
      amount: parseFloat(t.amount),
      currency: t.currency,
      description: t.description,
      merchantName: t.merchant_name,
      merchantCategory: t.merchant_category,
      status: t.status,
      referenceNumber: t.reference_number,
      createdAt: t.created_at
    })));
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// Get all transactions for user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { limit = 100, offset = 0 } = req.query;

    const transactions = await getAll(
      `SELECT t.id, t.from_account_id, t.to_account_id, t.from_user_id, t.to_user_id, t.transaction_type, 
              t.amount, t.currency, t.description, t.merchant_name, t.merchant_category, t.status, 
              t.reference_number, t.created_at,
              fa.account_number as from_account_number, ta.account_number as to_account_number
       FROM transactions t
       LEFT JOIN accounts fa ON t.from_account_id = fa.id
       LEFT JOIN accounts ta ON t.to_account_id = ta.id
       WHERE t.from_user_id = $1 OR t.to_user_id = $1
       ORDER BY t.created_at DESC
       LIMIT $2 OFFSET $3`,
      [req.user.userId, parseInt(limit), parseInt(offset)]
    );

    res.json(transactions.map(t => ({
      id: t.id,
      fromAccountId: t.from_account_id,
      toAccountId: t.to_account_id,
      fromUserId: t.from_user_id,
      toUserId: t.to_user_id,
      transactionType: t.transaction_type,
      amount: parseFloat(t.amount),
      currency: t.currency,
      description: t.description,
      merchantName: t.merchant_name,
      merchantCategory: t.merchant_category,
      status: t.status,
      referenceNumber: t.reference_number,
      createdAt: t.created_at,
      fromAccountNumber: t.from_account_number,
      toAccountNumber: t.to_account_number
    })));
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// Create transfer between accounts
router.post('/transfer', authenticateToken, async (req, res) => {
  try {
    const { fromAccountId, toAccountId, amount, description } = req.body;

    if (!fromAccountId || !toAccountId || !amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid transfer parameters' });
    }

    // Verify both accounts exist and from account belongs to user
    const fromAccount = await getOne(
      'SELECT id, user_id, balance FROM accounts WHERE id = $1',
      [fromAccountId]
    );

    if (!fromAccount || fromAccount.user_id !== req.user.userId) {
      return res.status(403).json({ error: 'Unauthorized: Cannot transfer from this account' });
    }

    if (parseFloat(fromAccount.balance) < amount) {
      return res.status(400).json({ error: 'Insufficient funds' });
    }

    const toAccount = await getOne('SELECT id FROM accounts WHERE id = $1', [toAccountId]);
    if (!toAccount) {
      return res.status(404).json({ error: 'Recipient account not found' });
    }

    // Execute transfer in transaction
    const result = await transaction(async (client) => {
      // Deduct from source account
      await client.query(
        'UPDATE accounts SET balance = balance - $1, available_balance = available_balance - $1 WHERE id = $2',
        [amount, fromAccountId]
      );

      // Add to destination account
      await client.query(
        'UPDATE accounts SET balance = balance + $1, available_balance = available_balance + $1 WHERE id = $2',
        [amount, toAccountId]
      );

      // Create transaction record
      const transactionId = uuidv4();
      const referenceNumber = `TRF-${Date.now()}`;

      const txResult = await client.query(
        `INSERT INTO transactions (id, from_account_id, to_account_id, from_user_id, to_user_id, 
                                   transaction_type, amount, currency, description, status, reference_number)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         RETURNING id, reference_number, created_at`,
        [transactionId, fromAccountId, toAccountId, req.user.userId, null, 'transfer', amount, 'USD', description, 'completed', referenceNumber]
      );

      return txResult.rows[0];
    });

    res.status(201).json({
      message: 'Transfer completed successfully',
      transaction: {
        id: result.id,
        referenceNumber: result.reference_number,
        amount,
        createdAt: result.created_at
      }
    });
  } catch (error) {
    console.error('Error processing transfer:', error);
    res.status(500).json({ error: 'Failed to process transfer' });
  }
});

// Record external transaction (for demo purposes)
router.post('/record', authenticateToken, async (req, res) => {
  try {
    const { accountId, transactionType, amount, description, merchantName, merchantCategory } = req.body;

    if (!accountId || !transactionType || !amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid transaction parameters' });
    }

    // Verify account belongs to user
    const account = await getOne(
      'SELECT id FROM accounts WHERE id = $1 AND user_id = $2',
      [accountId, req.user.userId]
    );

    if (!account) {
      return res.status(403).json({ error: 'Unauthorized: Account not found' });
    }

    const transactionId = uuidv4();
    const referenceNumber = `TXN-${Date.now()}`;

    // Update account balance based on transaction type
    if (transactionType === 'deposit' || transactionType === 'payment') {
      await execute(
        'UPDATE accounts SET balance = balance + $1, available_balance = available_balance + $1 WHERE id = $2',
        [amount, accountId]
      );
    } else if (transactionType === 'withdrawal' || transactionType === 'purchase') {
      await execute(
        'UPDATE accounts SET balance = balance - $1, available_balance = available_balance - $1 WHERE id = $2',
        [amount, accountId]
      );
    }

    // Create transaction record
    const result = await query(
      `INSERT INTO transactions (id, from_account_id, from_user_id, transaction_type, amount, currency, 
                                 description, merchant_name, merchant_category, status, reference_number)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING id, reference_number, created_at`,
      [transactionId, accountId, req.user.userId, transactionType, amount, 'USD', description, merchantName, merchantCategory, 'completed', referenceNumber]
    );

    res.status(201).json({
      message: 'Transaction recorded successfully',
      transaction: {
        id: result.rows[0].id,
        referenceNumber: result.rows[0].reference_number,
        amount,
        createdAt: result.rows[0].created_at
      }
    });
  } catch (error) {
    console.error('Error recording transaction:', error);
    res.status(500).json({ error: 'Failed to record transaction' });
  }
});

export default router;
