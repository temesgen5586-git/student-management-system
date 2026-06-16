import React, { useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import { useAuth } from '../../context/AuthContext';

const HelpSupport = () => {
  const { user } = useAuth();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    // In a real app, you'd send this to a support API endpoint.
    // For now, just show a success message.
    alert('Support request sent! We will get back to you soon.');
    setSubject('');
    setMessage('');
  };

  const faqs = [
    { q: 'How do I reset my password?', a: 'Go to the login page and click "Forgot Password".' },
    { q: 'How can I view my grades?', a: 'Navigate to the "My Grades" section in your dashboard.' },
    { q: 'Who can I contact for fee-related issues?', a: 'Contact the finance office at finance@example.com.' },
  ];

  return (
    <div>
      <PageHeader title="Help & Support" subtitle="Get assistance and find answers" icon="❓" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* FAQ Section */}
        <div className="lg:col-span-2">
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Frequently Asked Questions</h3>
            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <div key={index} className="border-b border-border pb-3 last:border-0">
                  <h4 className="font-medium">{faq.q}</h4>
                  <p className="text-sm text-muted-foreground mt-1">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div>
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Contact Support</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Your Email</label>
                <input
                  type="email"
                  className="input-field"
                  value={user?.email || ''}
                  readOnly
                  disabled
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Subject</label>
                <input
                  type="text"
                  className="input-field"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief subject"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Message</label>
                <textarea
                  className="input-field"
                  rows="4"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your issue..."
                  required
                />
              </div>
              <button type="submit" className="btn-primary w-full">
                Send Message
              </button>
            </form>
          </div>

          <div className="card mt-4">
            <h4 className="font-semibold mb-2">Quick Contacts</h4>
            <p className="text-sm">📧 support@example.com</p>
            <p className="text-sm">📞 +1 234 567 8900</p>
            <p className="text-sm">🕒 Mon–Fri, 9 AM – 5 PM</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpSupport;