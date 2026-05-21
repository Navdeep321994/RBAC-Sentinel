import express from 'express';
import { db } from '../db.js';
import { authenticateToken, checkPermission } from '../middleware/auth.js';
import { PERMISSIONS, ROLES } from '../config.js';

const router = express.Router();

// Apply authentication to all user management endpoints
router.use(authenticateToken);
router.use(checkPermission(PERMISSIONS.MANAGE_USERS));

// Get all users
router.get('/', (req, res) => {
  try {
    const list = db.users.getAll();
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: 'Server Error', message: 'Failed to retrieve users.' });
  }
});

// Update a user's role
router.put('/:id/role', (req, res) => {
  const { role } = req.body;
  const targetUserId = req.params.id;

  if (!role || !Object.values(ROLES).includes(role)) {
    return res.status(400).json({
      error: 'Validation Error',
      message: `Invalid role specified. Must be one of: ${Object.values(ROLES).join(', ')}`
    });
  }

  // Prevent admin from changing their own role (self-demotion protection)
  if (req.user.id === targetUserId) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'You cannot change your own role to prevent self-demotion or lockout.'
    });
  }

  const user = db.users.getById(targetUserId);
  if (!user) {
    return res.status(404).json({
      error: 'Not Found',
      message: 'User not found.'
    });
  }

  try {
    const updatedUser = db.users.updateRole(targetUserId, role);
    res.json({
      message: `User role updated to ${role} successfully!`,
      user: updatedUser
    });
  } catch (error) {
    res.status(500).json({ error: 'Server Error', message: 'Failed to update user role.' });
  }
});

// Delete a user
router.delete('/:id', (req, res) => {
  const targetUserId = req.params.id;

  // Prevent admin from deleting themselves
  if (req.user.id === targetUserId) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'You cannot delete your own admin account.'
    });
  }

  // Prevent deletion of seeded system accounts (Sarah, John, Jane)
  const systemAccounts = ['u1', 'u2', 'u3'];
  if (systemAccounts.includes(targetUserId)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Seeded system demo accounts cannot be deleted to preserve the sandbox environment.'
    });
  }

  const user = db.users.getById(targetUserId);
  if (!user) {
    return res.status(404).json({
      error: 'Not Found',
      message: 'User not found.'
    });
  }

  try {
    const success = db.users.delete(targetUserId);
    if (success) {
      res.json({
        message: 'User account deleted successfully!',
        deletedId: targetUserId
      });
    } else {
      res.status(500).json({ error: 'Server Error', message: 'Failed to delete user.' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Server Error', message: 'Failed to delete user.' });
  }
});

export default router;
