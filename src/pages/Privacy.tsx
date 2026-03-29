import React from 'react';

export const Privacy = () => {
  return (
    <div className="min-h-screen bg-white py-12">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Privacy Policy</h1>
        
        <div className="prose prose-lg max-w-none space-y-6 text-gray-700">
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Information We Collect</h2>
            <p>We collect the following information:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Account information (name, email, password)</li>
              <li>Audio recordings and transcriptions from consultations</li>
              <li>Usage data (minutes used, features accessed)</li>
              <li>Payment information (processed securely by Stripe)</li>
            </ul>
            <p className="mt-4"><strong>Important:</strong> We do NOT capture or store patient names or identifiable information.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">2. How We Use Your Information</h2>
            <p>We use your information to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Provide transcription and clinical documentation services</li>
              <li>Process payments and manage subscriptions</li>
              <li>Improve our AI models and service quality</li>
              <li>Send service-related notifications and updates</li>
              <li>Comply with legal obligations</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Data Security</h2>
            <p>We implement industry-standard security measures including:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>End-to-end encryption for all data transmission</li>
              <li>Encrypted storage of all transcriptions and recordings</li>
              <li>Regular security audits and penetration testing</li>
              <li>Automatic transcript deletion based on your settings (max 30 days)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">4. GDPR Compliance</h2>
            <p>As a UK-based service, we comply with GDPR. You have the right to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Access your personal data</li>
              <li>Rectify inaccurate data</li>
              <li>Request deletion of your data</li>
              <li>Object to data processing</li>
              <li>Data portability</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Third-Party Services</h2>
            <p>We use the following third-party services:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Stripe for payment processing</li>
              <li>AI transcription services (Assembly AI / Deepgram)</li>
              <li>OpenAI for text formatting and document generation</li>
            </ul>
            <p className="mt-4">These services have their own privacy policies and security measures.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Data Retention</h2>
            <p>Transcripts are automatically deleted based on your settings (1-30 days). Account data is retained until you request deletion or close your account.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Contact Us</h2>
            <p>For privacy-related questions or to exercise your rights, contact:</p>
            <p className="mt-2">Data Protection Officer<br />Tech Future Solutions Ltd<br />London, United Kingdom<br />Email: support@savedoctorstime.com</p>
          </section>

          <p className="text-sm text-gray-500 mt-8">Last updated: October 2025</p>
        </div>
      </div>
    </div>
  );
};
