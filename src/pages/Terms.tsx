import React from 'react';

export const Terms = () => {
  return (
    <div className="min-h-screen bg-white py-12">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Terms of Service</h1>
        
        <div className="prose prose-lg max-w-none space-y-6 text-gray-700">
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Acceptance of Terms</h2>
            <p>By accessing and using SaveDoctorsTime ("the Service"), operated by Tech Future Solutions Ltd, you accept and agree to be bound by these Terms of Service.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Service Description</h2>
            <p>SaveDoctorsTime provides AI-powered transcription and clinical documentation services for healthcare professionals. The Service includes live transcription, speaker diarization, automated clinical note formatting, and document generation.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">3. User Responsibilities</h2>
            <p>You are responsible for:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Reviewing all AI-generated content for accuracy before clinical use</li>
              <li>Ensuring compliance with local healthcare regulations and data protection laws</li>
              <li>Maintaining the confidentiality of your account credentials</li>
              <li>Using the Service in accordance with professional medical standards</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">4. AI-Generated Content Disclaimer</h2>
            <p>The Service uses artificial intelligence to generate transcriptions and clinical notes. While we strive for accuracy, AI systems can make errors. You acknowledge that you are solely responsible for verifying the accuracy of all AI-generated content before use in clinical practice.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Subscription and Billing</h2>
            <p>Subscription fees are charged monthly or annually as selected. Minutes do not roll over and expire at the end of each billing cycle. You may cancel your subscription at any time.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Data Privacy</h2>
            <p>We are committed to protecting your data in accordance with GDPR and UK data protection laws. Patient names are not captured. Transcripts are automatically deleted based on your settings (maximum 30 days).</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Limitation of Liability</h2>
            <p>Tech Future Solutions Ltd shall not be liable for any clinical decisions made based on AI-generated content. The Service is provided "as is" without warranties of any kind.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Contact</h2>
            <p>For questions about these Terms, contact us at support@savedoctorstime.com</p>
            <p className="mt-2">Tech Future Solutions Ltd<br />London, United Kingdom</p>
          </section>

          <p className="text-sm text-gray-500 mt-8">Last updated: October 2025</p>
        </div>
      </div>
    </div>
  );
};
