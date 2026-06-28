const express = require('express');
const {
  createLead,
  listLeads,
  getStats,
  getLead,
  updateLeadStatus,
  addNote,
  deleteLead,
} = require('../controllers/leadController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Public — called by the website's contact form
router.post('/', createLead);

// Admin only — order matters, /stats must be declared before /:id
router.get('/stats', requireAuth, getStats);
router.get('/', requireAuth, listLeads);
router.get('/:id', requireAuth, getLead);
router.patch('/:id', requireAuth, updateLeadStatus);
router.post('/:id/notes', requireAuth, addNote);
router.delete('/:id', requireAuth, deleteLead);

module.exports = router;
