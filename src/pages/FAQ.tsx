import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How does the free trial work?',
      a: 'You get 1000 minutes of transcription over 14 days with all Pro features included. No credit card required to start.',
    },
    {
      q: 'What happens if I run out of minutes?',
      a: 'You will receive a warning when you have 30 minutes remaining. At 5 minutes remaining, you can enable auto-renew. Otherwise, you can upgrade or resubscribe at any time.',
    },
    {
      q: 'How accurate is the transcription?',
      a: 'Our AI achieves 95%+ accuracy with medical terminology. However, you should always review the output before clinical use.',
    },
    {
      q: 'Does it work with multiple speakers?',
      a: 'Yes! The system uses speaker diarization to detect and label different speakers (Doctor, Patient, Speaker 3, etc.) without capturing names.',
    },
    {
      q: 'Is my data secure and GDPR compliant?',
      a: 'Absolutely. We do not capture patient names, all data is encrypted, and transcripts auto-delete based on your settings (max 30 days).',
    },
    {
      q: 'Can I cancel anytime?',
      a: 'Yes, you can cancel your subscription at any time. Unused minutes do not roll over and expire at the end of the billing cycle.',
    },
    {
      q: 'What document types can be generated?',
      a: 'Pro tier users can generate referral letters, Advice & Guidance letters, discharge summaries, and clinic summaries.',
    },
    {
      q: 'How fast is document generation?',
      a: 'Clinical notes and documents are generated in 2-5 seconds after stopping transcription.',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h1>
          <p className="text-xl text-gray-600">Everything you need to know about SaveDoctorsTime</p>
        </div>

        <div className="bg-white rounded-lg shadow-lg">
          {faqs.map((faq, index) => (
            <div key={index} className="border-b last:border-b-0">
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
              >
                <span className="font-semibold text-gray-900">{faq.q}</span>
                {openIndex === index ? (
                  <ChevronUp className="w-5 h-5 text-blue-600 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                )}
              </button>
              {openIndex === index && (
                <div className="px-6 pb-4">
                  <p className="text-gray-700">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-12 text-center bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold mb-4">Still have questions?</h2>
          <p className="text-gray-600 mb-6">Our support team is here to help</p>
          <a href="/support" className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700">
            Contact Support
          </a>
        </div>
      </div>
    </div>
  );
};
