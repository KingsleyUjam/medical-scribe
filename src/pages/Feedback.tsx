import React, { useState } from 'react';
import { Star, Send, Shield } from 'lucide-react';
import { useRecaptcha } from '../hooks/useRecaptcha';

export const Feedback = () => {
  const [rating, setRating] = useState(0);
  const [category, setCategory] = useState('general');
  const [whatWorks, setWhatWorks] = useState('');
  const [improvements, setImprovements] = useState('');
  const [additionalComments, setAdditionalComments] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { verifyRecaptcha } = useRecaptcha();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const token = await verifyRecaptcha('feedback');
      if (!token) {
        alert('reCAPTCHA verification failed. Please try again.');
        setIsSubmitting(false);
        return;
      }

      alert('Thank you for your feedback! We appreciate your input.');
      setRating(0);
      setCategory('general');
      setWhatWorks('');
      setImprovements('');
      setAdditionalComments('');
    } catch (error) {
      console.error('Feedback submission error:', error);
      alert('Failed to submit feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12">
      <div className="max-w-3xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Share Your Feedback</h1>
          <p className="text-xl text-gray-600">Help us improve SaveDoctorsTime with your insights</p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">How would you rate your experience?</label>
              <div className="flex gap-2 justify-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} type="button" onClick={() => setRating(star)} className="focus:outline-none">
                    <Star className={`w-10 h-10 ${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Feedback Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500">
                <option value="general">General Feedback</option>
                <option value="feature">Feature Request</option>
                <option value="bug">Bug Report</option>
                <option value="accuracy">Transcription Accuracy</option>
                <option value="ui">User Interface</option>
                <option value="performance">Performance</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">What's working well?</label>
              <textarea value={whatWorks} onChange={(e) => setWhatWorks(e.target.value)} rows={4} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="Tell us what you like about SaveDoctorsTime..." required />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">What needs improvement?</label>
              <textarea value={improvements} onChange={(e) => setImprovements(e.target.value)} rows={4} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="What features or aspects could be better?" required />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Additional comments</label>
              <textarea value={additionalComments} onChange={(e) => setAdditionalComments(e.target.value)} rows={4} className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="Any other thoughts or suggestions?" />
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
              {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
            </button>

          </form>
        </div>

        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-semibold text-blue-900 mb-2">Why Your Feedback Matters</h3>
          <p className="text-blue-800 text-sm">We actively review all feedback to prioritize features, fix bugs, and improve the accuracy of our AI. Your insights directly shape the future of SaveDoctorsTime.</p>
        </div>
      </div>
    </div>
  );
};
