require('dotenv').config();
const connectDB = require('../config/db');
const Lead = require('../models/Lead');

const sampleLeads = [
  {
    name: 'Aditi Sharma',
    email: 'aditi.sharma@example.com',
    phone: '+91 98765 43210',
    message: 'Interested in a quote for a 5-page business website.',
    source: 'Website Contact Form',
    status: 'new',
  },
  {
    name: 'Rohan Mehta',
    email: 'rohan.mehta@example.com',
    phone: '+91 91234 56780',
    message: 'Looking for ongoing social media management.',
    source: 'Instagram Bio Link',
    status: 'contacted',
    notes: [{ text: 'Called on Tuesday, sending proposal by Friday.' }],
  },
  {
    name: 'Priya Nair',
    email: 'priya.nair@example.com',
    phone: '+91 99887 66554',
    message: 'Need an e-commerce store for handmade jewelry.',
    source: 'Referral',
    status: 'converted',
    notes: [
      { text: 'Signed the contract on the 3rd.' },
      { text: 'Kickoff call scheduled for next Monday.' },
    ],
  },
  {
    name: 'Karthik Iyer',
    email: 'karthik.iyer@example.com',
    phone: '',
    message: 'Asked about pricing for a logo + brand kit.',
    source: 'Google Search',
    status: 'new',
  },
  {
    name: 'Sneha Reddy',
    email: 'sneha.reddy@example.com',
    phone: '+91 90909 80807',
    message: 'Wants a landing page for an upcoming product launch.',
    source: 'LinkedIn',
    status: 'contacted',
    notes: [{ text: 'Sent over two template options to review.' }],
  },
];

async function run() {
  await connectDB();
  await Lead.deleteMany({});
  await Lead.insertMany(sampleLeads);
  console.log(`Inserted ${sampleLeads.length} sample leads.`);
  process.exit(0);
}

run().catch((err) => {
  console.error('Failed to seed leads:', err.message);
  process.exit(1);
});
