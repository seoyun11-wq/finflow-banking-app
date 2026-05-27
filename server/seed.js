import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import { query, execute } from './db.js';
import { hashPassword } from './auth.js';

dotenv.config();

const DEMO_USERS = [
  {
    email: 'demo@finflow.com',
    password: 'DemoPassword123!',
    firstName: 'John',
    lastName: 'Anderson',
    phone: '555-0101'
  },
  {
    email: 'sarah@finflow.com',
    password: 'DemoPassword123!',
    firstName: 'Sarah',
    lastName: 'Mitchell',
    phone: '555-0102'
  },
  {
    email: 'michael@finflow.com',
    password: 'DemoPassword123!',
    firstName: 'Michael',
    lastName: 'Chen',
    phone: '555-0103'
  }
];

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...\n');

    // Clear existing data
    console.log('Clearing existing data...');
    await execute('DELETE FROM notifications');
    await execute('DELETE FROM security_alerts');
    await execute('DELETE FROM transfers');
    await execute('DELETE FROM transactions');
    await execute('DELETE FROM cards');
    await execute('DELETE FROM accounts');
    await execute('DELETE FROM users');
    console.log('✓ Cleared existing data\n');

    // Create demo users and their accounts
    for (const userData of DEMO_USERS) {
      console.log(`Creating user: ${userData.email}`);
      const userId = uuidv4();
      const passwordHash = await hashPassword(userData.password);

      await query(
        `INSERT INTO users (id, email, password_hash, first_name, last_name, phone, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [userId, userData.email, passwordHash, userData.firstName, userData.lastName, userData.phone, 'active']
      );

      // Create checking account
      const checkingAccountId = uuidv4();
      const checkingAccountNumber = Math.random().toString().slice(2, 12);
      const checkingRoutingNumber = Math.random().toString().slice(2, 11);

      await query(
        `INSERT INTO accounts (id, user_id, account_type, account_number, routing_number, account_name, balance, available_balance, interest_rate)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [checkingAccountId, userId, 'checking', checkingAccountNumber, checkingRoutingNumber, 'Checking Account', 5250.50, 5250.50, 0.01]
      );

      // Create savings account
      const savingsAccountId = uuidv4();
      const savingsAccountNumber = Math.random().toString().slice(2, 12);
      const savingsRoutingNumber = Math.random().toString().slice(2, 11);

      await query(
        `INSERT INTO accounts (id, user_id, account_type, account_number, routing_number, account_name, balance, available_balance, interest_rate)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [savingsAccountId, userId, 'savings', savingsAccountNumber, savingsRoutingNumber, 'Savings Account', 15000.00, 15000.00, 0.45]
      );

      console.log(`  ✓ Created checking account: ${checkingAccountNumber}`);
      console.log(`  ✓ Created savings account: ${savingsAccountNumber}`);

      // Create debit card
      const debitCardId = uuidv4();
      const debitCardLastFour = Math.floor(Math.random() * 10000).toString().padStart(4, '0');

      await query(
        `INSERT INTO cards (id, user_id, account_id, card_type, card_network, card_number_last_four, card_number_encrypted, 
                            cardholder_name, expiry_month, expiry_year, cvv_encrypted, status, is_primary)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
        [debitCardId, userId, checkingAccountId, 'debit', 'visa', debitCardLastFour, 
         Buffer.from(`4532-1111-1111-${debitCardLastFour}`).toString('base64'),
         `${userData.firstName} ${userData.lastName}`, 12, 2026, 
         Buffer.from('123').toString('base64'), 'active', true]
      );

      console.log(`  ✓ Created debit card ending in ${debitCardLastFour}`);

      // Create credit card
      const creditCardId = uuidv4();
      const creditCardLastFour = Math.floor(Math.random() * 10000).toString().padStart(4, '0');

      await query(
        `INSERT INTO cards (id, user_id, account_id, card_type, card_network, card_number_last_four, card_number_encrypted, 
                            cardholder_name, expiry_month, expiry_year, cvv_encrypted, status, is_primary, daily_limit, monthly_limit)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
        [creditCardId, userId, checkingAccountId, 'credit', 'mastercard', creditCardLastFour, 
         Buffer.from(`5412-1111-1111-${creditCardLastFour}`).toString('base64'),
         `${userData.firstName} ${userData.lastName}`, 8, 2025, 
         Buffer.from('456').toString('base64'), 'active', false, 3000.00, 25000.00]
      );

      console.log(`  ✓ Created credit card ending in ${creditCardLastFour}`);

      // Create sample transactions
      const merchants = [
        { name: 'Starbucks Coffee', category: 'food_beverage', amount: 5.75 },
        { name: 'Amazon.com', category: 'shopping', amount: 89.99 },
        { name: 'Shell Gas Station', category: 'gas', amount: 52.30 },
        { name: 'Whole Foods Market', category: 'groceries', amount: 127.45 },
        { name: 'Netflix Subscription', category: 'entertainment', amount: 15.99 },
        { name: 'Uber', category: 'transportation', amount: 24.50 },
        { name: 'Target', category: 'shopping', amount: 156.78 },
        { name: 'Chipotle', category: 'food_beverage', amount: 12.45 }
      ];

      for (const merchant of merchants) {
        const transactionId = uuidv4();
        const referenceNumber = `TXN-${Date.now()}-${Math.random().toString().slice(2, 8)}`;

        await query(
          `INSERT INTO transactions (id, from_account_id, from_user_id, transaction_type, amount, currency, 
                                     description, merchant_name, merchant_category, status, reference_number)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
          [transactionId, checkingAccountId, userId, 'purchase', merchant.amount, 'USD', 
           `Purchase at ${merchant.name}`, merchant.name, merchant.category, 'completed', referenceNumber]
        );
      }

      console.log(`  ✓ Created 8 sample transactions`);

      // Create notifications
      const notificationId1 = uuidv4();
      await query(
        `INSERT INTO notifications (id, user_id, title, message, notification_type, is_read)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [notificationId1, userId, 'Welcome to FinFlow', 'Your account has been successfully created. Start managing your finances with ease.', 'alert', false]
      );

      const notificationId2 = uuidv4();
      await query(
        `INSERT INTO notifications (id, user_id, title, message, notification_type, is_read)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [notificationId2, userId, 'Large Transaction Alert', 'A purchase of $156.78 was made at Target. If this wasn\'t you, please contact us immediately.', 'security', true]
      );

      console.log(`  ✓ Created notifications\n`);
    }

    console.log('✅ Database seeding completed successfully!');
    console.log('\nDemo Credentials:');
    console.log('─────────────────────────────────────');
    DEMO_USERS.forEach(user => {
      console.log(`Email: ${user.email}`);
      console.log(`Password: ${user.password}`);
      console.log('');
    });
    console.log('─────────────────────────────────────');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
}

seedDatabase();
