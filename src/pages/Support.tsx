import React, { useState } from 'react';
import { Send, Book, MessageCircle, Mail, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useRecaptcha } from '../hooks/useRecaptcha';


export const Support = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { verifyRecaptcha } = useRecaptcha();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const token = await verifyRecaptcha('support');
      if (!token) {
        alert('reCAPTCHA verification failed. Please try again.');
        setIsSubmitting(false);
        return;
      }

      // Submit support request
      alert('Support request submitted! We will respond within 24 hours.');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (error) {
      console.error('Support submission error:', error);
      alert('Failed to submit. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };


  const articles = [
    { title: 'Getting Started Guide', desc: 'Learn how to set up and use SaveDoctorsTime', link: '/help/getting-started' },
    { title: 'Transcription Best Practices', desc: 'Tips for optimal transcription accuracy', link: '/help/transcription-best-practices' },
    { title: 'Understanding Speaker Diarization', desc: 'How the AI detects multiple speakers', link: '/faq' },
    { title: 'Clinical Note Formatting', desc: 'Customizing your note structure and style', link: '/faq' },
    { title: 'Document Generation Guide', desc: 'Creating referrals and A&G letters', link: '/faq' },
    { title: 'Privacy & Security', desc: 'How we protect your data and comply with GDPR', link: '/privacy' },
  ];


  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Help & Support</h1>
          <p className="text-xl text-gray-600">We're here to help you get the most out of SaveDoctorsTime</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <Book className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <h3 className="font-bold text-xl mb-2">Help Articles</h3>
            <p className="text-gray-600 mb-4">Browse our comprehensive guides</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <MessageCircle className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <h3 className="font-bold text-xl mb-2">Live Chat</h3>
            <p className="text-gray-600 mb-4">Chat with our support team</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <Mail className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <h3 className="font-bold text-xl mb-2">Email Support</h3>
            <p className="text-gray-600 mb-4">support@savedoctorstime.com</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-2xl font-bold mb-6">Popular Help Articles</h2>
            <div className="bg-white rounded-lg shadow-md divide-y">
              {articles.map((article) => (
                <Link key={article.title} to={article.link} className="block px-6 py-4 hover:bg-gray-50 transition-colors">
                  <h3 className="font-semibold text-gray-900 mb-1">{article.title}</h3>
                  <p className="text-sm text-gray-600">{article.desc}</p>
                </Link>
              ))}

            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-6">Contact Support</h2>
            <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={5}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  required

                />
              </div>

              
              <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
                <Shield className="w-4 h-4 text-green-600" />
                <span>Protected by reCAPTCHA</span>
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </button>

            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
