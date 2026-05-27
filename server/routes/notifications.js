import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { query, getOne, getAll, execute } from '../db.js';
import { authenticateToken } from '../auth.js';

const router = express.Router();

// Get all notifications for user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { unreadOnly = false, limit = 50, offset = 0 } = req.query;

    let whereClause = 'WHERE user_id = $1';
    let params = [req.user.userId];

    if (unreadOnly === 'true') {
      whereClause += ' AND is_read = false';
    }

    const notifications = await getAll(
      `SELECT id, user_id, title, message, notification_type, related_transaction_id, is_read, action_url, created_at, read_at
       FROM notifications ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, parseInt(limit), parseInt(offset)]
    );

    res.json(notifications.map(notif => ({
      id: notif.id,
      userId: notif.user_id,
      title: notif.title,
      message: notif.message,
      notificationType: notif.notification_type,
      relatedTransactionId: notif.related_transaction_id,
      isRead: notif.is_read,
      actionUrl: notif.action_url,
      createdAt: notif.created_at,
      readAt: notif.read_at
    })));
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

// Get unread count
router.get('/unread-count', authenticateToken, async (req, res) => {
  try {
    const result = await getOne(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = $1 AND is_read = false',
      [req.user.userId]
    );

    res.json({ unreadCount: parseInt(result.count) });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({ error: 'Failed to fetch unread count' });
  }
});

// Mark notification as read
router.put('/:notificationId/read', authenticateToken, async (req, res) => {
  try {
    const result = await query(
      `UPDATE notifications SET is_read = true, read_at = CURRENT_TIMESTAMP
       WHERE id = $1 AND user_id = $2
       RETURNING id, is_read, read_at`,
      [req.params.notificationId, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    res.json({
      message: 'Notification marked as read',
      notification: result.rows[0]
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ error: 'Failed to mark notification as read' });
  }
});

// Mark all notifications as read
router.put('/mark-all-read', authenticateToken, async (req, res) => {
  try {
    const result = await execute(
      'UPDATE notifications SET is_read = true, read_at = CURRENT_TIMESTAMP WHERE user_id = $1 AND is_read = false',
      [req.user.userId]
    );

    res.json({
      message: 'All notifications marked as read',
      updatedCount: result
    });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({ error: 'Failed to mark all notifications as read' });
  }
});

// Delete notification
router.delete('/:notificationId', authenticateToken, async (req, res) => {
  try {
    const result = await execute(
      'DELETE FROM notifications WHERE id = $1 AND user_id = $2',
      [req.params.notificationId, req.user.userId]
    );

    if (result === 0) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    res.json({ message: 'Notification deleted successfully' });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({ error: 'Failed to delete notification' });
  }
});

// Create notification (internal use)
export async function createNotification(userId, title, message, notificationType, relatedTransactionId = null, actionUrl = null) {
  try {
    const notificationId = uuidv4();
    await query(
      `INSERT INTO notifications (id, user_id, title, message, notification_type, related_transaction_id, action_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [notificationId, userId, title, message, notificationType, relatedTransactionId, actionUrl]
    );
    return notificationId;
  } catch (error) {
    console.error('Error creating notification:', error);
  }
}

export default router;
