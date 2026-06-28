const Lead = require('../models/Lead');

const STATUSES = ['new', 'contacted', 'converted'];

// POST /api/leads  (public — this is what a website contact form calls)
async function createLead(req, res, next) {
  try {
    const { name, email, phone, message, source } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required' });
    }

    const lead = await Lead.create({
      name,
      email,
      phone,
      message,
      source: source || 'Website Contact Form',
    });

    res.status(201).json({
      message: 'Thanks! We received your message and will be in touch shortly.',
      lead,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/leads?status=new&search=jane&sort=newest&page=1&limit=20  (admin)
async function listLeads(req, res, next) {
  try {
    const { status, search, sort = 'newest', page = 1, limit = 20 } = req.query;

    const query = {};

    if (status && STATUSES.includes(status)) {
      query.status = status;
    }

    if (search && search.trim()) {
      const term = search.trim();
      query.$or = [
        { name: { $regex: term, $options: 'i' } },
        { email: { $regex: term, $options: 'i' } },
      ];
    }

    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      name: { name: 1 },
    };

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);

    const [leads, total] = await Promise.all([
      Lead.find(query)
        .sort(sortMap[sort] || sortMap.newest)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Lead.countDocuments(query),
    ]);

    res.json({
      leads,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/leads/stats  (admin)
async function getStats(req, res, next) {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [byStatus, total, last7Days] = await Promise.all([
      Lead.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Lead.countDocuments(),
      Lead.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    ]);

    const counts = { new: 0, contacted: 0, converted: 0 };
    byStatus.forEach((row) => {
      counts[row._id] = row.count;
    });

    const conversionRate = total > 0 ? Math.round((counts.converted / total) * 1000) / 10 : 0;

    res.json({
      total,
      counts,
      last7Days,
      conversionRate,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/leads/:id  (admin)
async function getLead(req, res, next) {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }
    res.json({ lead });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/leads/:id  body: { status }  (admin)
async function updateLeadStatus(req, res, next) {
  try {
    const { status } = req.body;

    if (!STATUSES.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${STATUSES.join(', ')}` });
    }

    const lead = await Lead.findByIdAndUpdate(req.params.id, { status }, { new: true });

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    res.json({ lead });
  } catch (err) {
    next(err);
  }
}

// POST /api/leads/:id/notes  body: { text }  (admin)
async function addNote(req, res, next) {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Note text is required' });
    }

    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      { $push: { notes: { text: text.trim() } } },
      { new: true }
    );

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    res.status(201).json({ lead });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/leads/:id  (admin)
async function deleteLead(req, res, next) {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }
    res.json({ message: 'Lead deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createLead,
  listLeads,
  getStats,
  getLead,
  updateLeadStatus,
  addNote,
  deleteLead,
};
