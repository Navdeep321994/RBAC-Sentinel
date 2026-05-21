import express from 'express';
import { db } from '../db.js';
import { authenticateToken, checkPermission } from '../middleware/auth.js';
import { PERMISSIONS } from '../config.js';

const router = express.Router();

// Apply authentication to all resource endpoints
router.use(authenticateToken);

// 1. READ ALL resources
router.get('/', checkPermission(PERMISSIONS.READ_RESOURCE), (req, res) => {
  try {
    const list = db.resources.getAll();
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: 'Server Error', message: 'Failed to retrieve resources.' });
  }
});

// 2. READ SINGLE resource
router.get('/:id', checkPermission(PERMISSIONS.READ_RESOURCE), (req, res) => {
  const resource = db.resources.getById(req.params.id);
  if (!resource) {
    return res.status(404).json({ error: 'Not Found', message: 'Resource not found.' });
  }
  res.json(resource);
});

// 3. CREATE resource
router.post('/', checkPermission(PERMISSIONS.CREATE_RESOURCE), (req, res) => {
  const { title, description, status, category } = req.body;

  if (!title || !description) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Title and description are required fields.'
    });
  }

  try {
    // req.user.name is available due to authenticateToken
    const newResource = db.resources.create({ title, description, status, category }, req.user.name);
    res.status(201).json({
      message: 'Resource created successfully!',
      resource: newResource
    });
  } catch (error) {
    res.status(500).json({ error: 'Server Error', message: 'Failed to create resource.' });
  }
});

// 4. UPDATE resource
router.put('/:id', checkPermission(PERMISSIONS.UPDATE_RESOURCE), (req, res) => {
  const { title, description, status, category } = req.body;

  const resource = db.resources.getById(req.params.id);
  if (!resource) {
    return res.status(404).json({ error: 'Not Found', message: 'Resource not found.' });
  }

  try {
    const updatedResource = db.resources.update(req.params.id, { title, description, status, category });
    res.json({
      message: 'Resource updated successfully!',
      resource: updatedResource
    });
  } catch (error) {
    res.status(500).json({ error: 'Server Error', message: 'Failed to update resource.' });
  }
});

// 5. DELETE resource (Admin only)
router.delete('/:id', checkPermission(PERMISSIONS.DELETE_RESOURCE), (req, res) => {
  const resource = db.resources.getById(req.params.id);
  if (!resource) {
    return res.status(404).json({ error: 'Not Found', message: 'Resource not found.' });
  }

  try {
    const success = db.resources.delete(req.params.id);
    if (success) {
      res.json({
        message: 'Resource deleted successfully!',
        deletedId: req.params.id
      });
    } else {
      res.status(500).json({ error: 'Server Error', message: 'Failed to delete resource.' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Server Error', message: 'Failed to delete resource.' });
  }
});

export default router;
