import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { query, getOne, getAll, execute } from '../db.js';
import { authenticateToken, encryptSensitive, decryptSensitive } from '../auth.js';

const router = express.Router();

// Generate card number (last 4 digits only for display)
function generateCardNumber() {
  return Math.floor(Math.random() * 10000).toString().padStart(4, '0');
}

// Get all cards for user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const cards = await getAll(
      `SELECT id, user_id, account_id, card_type, card_network, card_number_last_four, cardholder_name,
              expiry_month, expiry_year, status, is_primary, daily_limit, monthly_limit, created_at
       FROM cards WHERE user_id = $1 ORDER BY is_primary DESC, created_at DESC`,
      [req.user.userId]
    );

    res.json(cards.map(card => ({
      id: card.id,
      userId: card.user_id,
      accountId: card.account_id,
      cardType: card.card_type,
      cardNetwork: card.card_network,
      cardNumberLastFour: card.card_number_last_four,
      cardholderName: card.cardholder_name,
      expiryMonth: card.expiry_month,
      expiryYear: card.expiry_year,
      status: card.status,
      isPrimary: card.is_primary,
      dailyLimit: parseFloat(card.daily_limit),
      monthlyLimit: parseFloat(card.monthly_limit),
      createdAt: card.created_at
    })));
  } catch (error) {
    console.error('Error fetching cards:', error);
    res.status(500).json({ error: 'Failed to fetch cards' });
  }
});

// Get single card
router.get('/:cardId', authenticateToken, async (req, res) => {
  try {
    const card = await getOne(
      `SELECT id, user_id, account_id, card_type, card_network, card_number_last_four, cardholder_name,
              expiry_month, expiry_year, status, is_primary, daily_limit, monthly_limit, created_at
       FROM cards WHERE id = $1 AND user_id = $2`,
      [req.params.cardId, req.user.userId]
    );

    if (!card) {
      return res.status(404).json({ error: 'Card not found' });
    }

    res.json({
      id: card.id,
      userId: card.user_id,
      accountId: card.account_id,
      cardType: card.card_type,
      cardNetwork: card.card_network,
      cardNumberLastFour: card.card_number_last_four,
      cardholderName: card.cardholder_name,
      expiryMonth: card.expiry_month,
      expiryYear: card.expiry_year,
      status: card.status,
      isPrimary: card.is_primary,
      dailyLimit: parseFloat(card.daily_limit),
      monthlyLimit: parseFloat(card.monthly_limit),
      createdAt: card.created_at
    });
  } catch (error) {
    console.error('Error fetching card:', error);
    res.status(500).json({ error: 'Failed to fetch card' });
  }
});

// Create new card
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { accountId, cardType, cardNetwork, cardholderName, expiryMonth, expiryYear } = req.body;

    if (!accountId || !cardType || !cardNetwork || !cardholderName || !expiryMonth || !expiryYear) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Verify account belongs to user
    const account = await getOne(
      'SELECT id FROM accounts WHERE id = $1 AND user_id = $2',
      [accountId, req.user.userId]
    );

    if (!account) {
      return res.status(403).json({ error: 'Unauthorized: Account not found' });
    }

    const cardId = uuidv4();
    const cardNumberLastFour = generateCardNumber();
    const encryptedCardNumber = encryptSensitive(`4532-1111-1111-${cardNumberLastFour}`);
    const encryptedCVV = encryptSensitive(Math.floor(Math.random() * 1000).toString().padStart(3, '0'));

    const result = await query(
      `INSERT INTO cards (id, user_id, account_id, card_type, card_network, card_number_last_four, 
                          card_number_encrypted, cardholder_name, expiry_month, expiry_year, cvv_encrypted, is_primary)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING id, user_id, account_id, card_type, card_network, card_number_last_four, cardholder_name,
                 expiry_month, expiry_year, status, is_primary, created_at`,
      [cardId, req.user.userId, accountId, cardType, cardNetwork, cardNumberLastFour, encryptedCardNumber,
       cardholderName, expiryMonth, expiryYear, encryptedCVV, false]
    );

    const card = result.rows[0];
    res.status(201).json({
      message: 'Card created successfully',
      card: {
        id: card.id,
        userId: card.user_id,
        accountId: card.account_id,
        cardType: card.card_type,
        cardNetwork: card.card_network,
        cardNumberLastFour: card.card_number_last_four,
        cardholderName: card.cardholder_name,
        expiryMonth: card.expiry_month,
        expiryYear: card.expiry_year,
        status: card.status,
        isPrimary: card.is_primary,
        createdAt: card.created_at
      }
    });
  } catch (error) {
    console.error('Error creating card:', error);
    res.status(500).json({ error: 'Failed to create card' });
  }
});

// Update card status
router.put('/:cardId/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;

    if (!status || !['active', 'blocked', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const result = await query(
      `UPDATE cards SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 AND user_id = $3
       RETURNING id, status, updated_at`,
      [status, req.params.cardId, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Card not found' });
    }

    res.json({
      message: 'Card status updated successfully',
      card: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating card:', error);
    res.status(500).json({ error: 'Failed to update card' });
  }
});

// Set primary card
router.put('/:cardId/primary', authenticateToken, async (req, res) => {
  try {
    // Remove primary status from all other cards
    await execute(
      'UPDATE cards SET is_primary = false WHERE user_id = $1',
      [req.user.userId]
    );

    // Set this card as primary
    const result = await query(
      `UPDATE cards SET is_primary = true, updated_at = CURRENT_TIMESTAMP
       WHERE id = $1 AND user_id = $2
       RETURNING id, is_primary`,
      [req.params.cardId, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Card not found' });
    }

    res.json({
      message: 'Primary card updated successfully',
      card: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating primary card:', error);
    res.status(500).json({ error: 'Failed to update primary card' });
  }
});

export default router;
