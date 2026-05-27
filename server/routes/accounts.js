import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { query, getOne, getAll, execute } from '../db.js';
import { authenticateToken } from '../auth.js';

const router = express.Router();

// Generate account number
function generateAccountNumber() {
  return Math.random().toString().slice(2, 12);
}

// Generate routing number (ABA)
function generateRoutingNumber() {
  return Math.random().toString().slice(2, 11);
}

// Get all accounts for user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const accounts = await getAll(
      `SELECT id, user_id, account_type, account_number, routing_number, balance, available_balance,
              account_name, status, interest_rate, opened_at, created_at, updated_at
       FROM accounts WHERE user_id = $1 ORDER BY created_at DESC`,
      [req.user.userId]
    );

    res.json(accounts.map(acc => ({
      id: acc.id,
      userId: acc.user_id,
      accountType: acc.account_type,
      accountNumber: acc.account_number,
      routingNumber: acc.routing_number,
      balance: parseFloat(acc.balance),
      availableBalance: parseFloat(acc.available_balance),
      accountName: acc.account_name,
      status: acc.status,
      interestRate: parseFloat(acc.interest_rate),
      openedAt: acc.opened_at,
      createdAt: acc.created_at,
      updatedAt: acc.updated_at
    })));
  } catch (error) {
    console.error('Error fetching accounts:', error);
    res.status(500).json({ error: 'Failed to fetch accounts' });
  }
});

// Get single account
router.get('/:accountId', authenticateToken, async (req, res) => {
  try {
    const account = await getOne(
      `SELECT id, user_id, account_type, account_number, routing_number, balance, available_balance,
              account_name, status, interest_rate, opened_at, created_at, updated_at
       FROM accounts WHERE id = $1 AND user_id = $2`,
      [req.params.accountId, req.user.userId]
    );

    if (!account) {
      return res.status(404).json({ error: 'Account not found' });
    }

    res.json({
      id: account.id,
      userId: account.user_id,
      accountType: account.account_type,
      accountNumber: account.account_number,
      routingNumber: account.routing_number,
      balance: parseFloat(account.balance),
      availableBalance: parseFloat(account.available_balance),
      accountName: account.account_name,
      status: account.status,
      interestRate: parseFloat(account.interest_rate),
      openedAt: account.opened_at,
      createdAt: account.created_at,
      updatedAt: account.updated_at
    });
  } catch (error) {
    console.error('Error fetching account:', error);
    res.status(500).json({ error: 'Failed to fetch account' });
  }
});

// Create new account
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { accountType, accountName } = req.body;

    if (!accountType) {
      return res.status(400).json({ error: 'Account type required' });
    }

    const accountId = uuidv4();
    const accountNumber = generateAccountNumber();
    const routingNumber = generateRoutingNumber();

    const result = await query(
      `INSERT INTO accounts (id, user_id, account_type, account_number, routing_number, account_name, balance, available_balance)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, user_id, account_type, account_number, routing_number, balance, available_balance, account_name, created_at`,
      [accountId, req.user.userId, accountType, accountNumber, routingNumber, accountName || `${accountType.charAt(0).toUpperCase() + accountType.slice(1)} Account`, 0, 0]
    );

    const account = result.rows[0];
    res.status(201).json({
      message: 'Account created successfully',
      account: {
        id: account.id,
        userId: account.user_id,
        accountType: account.account_type,
        accountNumber: account.account_number,
        routingNumber: account.routing_number,
        balance: parseFloat(account.balance),
        availableBalance: parseFloat(account.available_balance),
        accountName: account.account_name,
        createdAt: account.created_at
      }
    });
  } catch (error) {
    console.error('Error creating account:', error);
    res.status(500).json({ error: 'Failed to create account' });
  }
});

// Update account
router.put('/:accountId', authenticateToken, async (req, res) => {
  try {
    const { accountName } = req.body;

    const result = await query(
      `UPDATE accounts SET account_name = COALESCE($1, account_name), updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 AND user_id = $3
       RETURNING id, user_id, account_type, account_number, balance, available_balance, account_name`,
      [accountName, req.params.accountId, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Account not found' });
    }

    const account = result.rows[0];
    res.json({
      message: 'Account updated successfully',
      account: {
        id: account.id,
        userId: account.user_id,
        accountType: account.account_type,
        accountNumber: account.account_number,
        balance: parseFloat(account.balance),
        availableBalance: parseFloat(account.available_balance),
        accountName: account.account_name
      }
    });
  } catch (error) {
    console.error('Error updating account:', error);
    res.status(500).json({ error: 'Failed to update account' });
  }
});

export default router;
