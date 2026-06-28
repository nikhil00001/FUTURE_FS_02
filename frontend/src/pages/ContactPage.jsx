import { useState } from 'react';
import api from '../api/client';
import '../styles/contact.css';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  function set(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/leads', { ...form, source: 'Website Contact Form' });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="contact-screen">
        <div className="contact-card success-card">
          <div className="success-icon">✓</div>
          <h2>Message sent!</h2>
          <p>Thanks for reaching out. We'll get back to you shortly.</p>
          <button
            className="btn btn-primary"
            style={{ marginTop: 20 }}
            onClick={() => { setSuccess(false); setForm({ name: '', email: '', phone: '', message: '' }); }}
          >
            Send another message
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="contact-screen">
      <div className="contact-card">
        <div className="contact-header">
          <h2>Get in touch</h2>
          <p>Fill in the form below and we'll respond within one business day.</p>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="cf-name">Full name *</label>
            <input
              id="cf-name"
              value={form.name}
              onChange={set('name')}
              required
              placeholder="Your name"
              autoFocus
            />
          </div>

          <div className="field">
            <label htmlFor="cf-email">Email address *</label>
            <input
              id="cf-email"
              type="email"
              value={form.email}
              onChange={set('email')}
              required
              placeholder="you@example.com"
            />
          </div>

          <div className="field">
            <label htmlFor="cf-phone">Phone number</label>
            <input
              id="cf-phone"
              value={form.phone}
              onChange={set('phone')}
              placeholder="+91 99999 00000"
            />
          </div>

          <div className="field">
            <label htmlFor="cf-msg">Your message *</label>
            <textarea
              id="cf-msg"
              value={form.message}
              onChange={set('message')}
              required
              rows={5}
              placeholder="Tell us what you need…"
            />
          </div>

          {error && <p className="error-text">{error}</p>}

          <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Sending…' : 'Send message'}
          </button>
        </form>
      </div>
    </div>
  );
}
