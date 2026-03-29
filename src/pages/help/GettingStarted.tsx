import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const GettingStarted = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <Link to="/support" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to Support
        </Link>
        
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-6">Getting Started Guide</h1>
          
          <div className="prose max-w-none">
            <h2 className="text-2xl font-bold mt-6 mb-4">Welcome to SaveDoctorsTime</h2>
            <p className="text-gray-700 mb-4">This guide will help you get started with SaveDoctorsTime and make the most of your AI clinical scribe.</p>
            
            <h3 className="text-xl font-semibold mt-6 mb-3">Step 1: Sign Up for Free Trial</h3>
            <p className="text-gray-700 mb-4">Create your account and get instant access to 1000 minutes over 14 days. No credit card required.</p>
            
            <h3 className="text-xl font-semibold mt-6 mb-3">Step 2: Start Your First Consultation</h3>
            <p className="text-gray-700 mb-4">Click "Start Consultation" from the dashboard. Choose between live transcription or audio file upload.</p>
            
            <h3 className="text-xl font-semibold mt-6 mb-3">Step 3: Select Input Mode</h3>
            <ul className="list-disc pl-6 text-gray-700 mb-4">
              <li><strong>Live Transcription:</strong> Real-time transcription during consultations</li>
              <li><strong>Audio Upload:</strong> Upload recorded consultation files</li>
              <li><strong>Text Input:</strong> Paste or type consultation notes</li>
            </ul>
            
            <h3 className="text-xl font-semibold mt-6 mb-3">Step 4: Review and Format</h3>
            <p className="text-gray-700 mb-4">Once transcription is complete, review the output and click "Format Note" to generate a structured clinical note.</p>
            
            <h3 className="text-xl font-semibold mt-6 mb-3">Step 5: Generate Documents</h3>
            <p className="text-gray-700 mb-4">Pro users can generate referral letters, A&G letters, and discharge summaries directly from the formatted note.</p>
            
            <h3 className="text-xl font-semibold mt-6 mb-3">Tips for Success</h3>
            <ul className="list-disc pl-6 text-gray-700 mb-4">
              <li>Ensure good audio quality for best transcription accuracy</li>
              <li>Speak clearly and at a moderate pace</li>
              <li>Review transcripts before finalizing clinical notes</li>
              <li>Use the feedback form to report any accuracy issues</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
