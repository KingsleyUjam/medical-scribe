import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const TranscriptionBestPractices = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <Link to="/support" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to Support
        </Link>
        
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-6">Transcription Best Practices</h1>
          
          <div className="prose max-w-none">
            <p className="text-gray-700 mb-4">Follow these best practices to achieve optimal transcription accuracy with SaveDoctorsTime.</p>
            
            <h3 className="text-xl font-semibold mt-6 mb-3">Audio Quality</h3>
            <ul className="list-disc pl-6 text-gray-700 mb-4">
              <li>Use a quality microphone or recording device</li>
              <li>Minimize background noise during consultations</li>
              <li>Position microphone 6-12 inches from speakers</li>
              <li>Avoid recording in echo-prone rooms</li>
            </ul>
            
            <h3 className="text-xl font-semibold mt-6 mb-3">Speaking Technique</h3>
            <ul className="list-disc pl-6 text-gray-700 mb-4">
              <li>Speak clearly and at a moderate pace</li>
              <li>Avoid speaking over each other</li>
              <li>Pronounce medical terms carefully</li>
              <li>Pause briefly between major topics</li>
            </ul>
            
            <h3 className="text-xl font-semibold mt-6 mb-3">File Upload Guidelines</h3>
            <ul className="list-disc pl-6 text-gray-700 mb-4">
              <li>Supported formats: MP3, WAV, M4A, FLAC</li>
              <li>Maximum file size: 500MB</li>
              <li>Recommended sample rate: 16kHz or higher</li>
              <li>Mono or stereo recordings both supported</li>
            </ul>
            
            <h3 className="text-xl font-semibold mt-6 mb-3">Accuracy Tips</h3>
            <ul className="list-disc pl-6 text-gray-700 mb-4">
              <li>Review transcripts immediately after generation</li>
              <li>Correct any misheard medical terminology</li>
              <li>Use the feedback form to report recurring errors</li>
              <li>The AI learns from corrections to improve over time</li>
            </ul>
            
            <h3 className="text-xl font-semibold mt-6 mb-3">Privacy Considerations</h3>
            <p className="text-gray-700 mb-4">Our system does not capture or store patient names. Speaker labels use generic identifiers (Doctor, Patient, Speaker 3) to maintain GDPR compliance.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
