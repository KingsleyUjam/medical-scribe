import React from 'react';

export const Cookies = () => {
  return (
    <div className="min-h-screen bg-white py-12">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Cookie Policy</h1>
        
        <div className="prose prose-lg max-w-none space-y-6 text-gray-700">
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">1. What Are Cookies</h2>
            <p>Cookies are small text files stored on your device when you visit our website. They help us provide a better user experience and improve our services.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">2. How We Use Cookies</h2>
            <p>We use cookies for the following purposes:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Essential Cookies:</strong> Required for the website to function (authentication, session management)</li>
              <li><strong>Performance Cookies:</strong> Help us understand how users interact with our service</li>
              <li><strong>Functional Cookies:</strong> Remember your preferences and settings</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Types of Cookies We Use</h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-lg">Session Cookies</h3>
                <p>Temporary cookies that expire when you close your browser. Used for authentication and maintaining your session.</p>
              </div>
              <div>
                <h3 className="font-bold text-lg">Persistent Cookies</h3>
                <p>Remain on your device for a set period. Used to remember your login status and preferences.</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Third-Party Cookies</h2>
            <p>We may use third-party services that set their own cookies:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Stripe (payment processing)</li>
              <li>Analytics services (usage tracking)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Managing Cookies</h2>
            <p>You can control cookies through your browser settings. Note that disabling essential cookies may affect the functionality of our service.</p>
            <p className="mt-4">Most browsers allow you to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>View and delete cookies</li>
              <li>Block third-party cookies</li>
              <li>Block all cookies</li>
              <li>Delete cookies when closing the browser</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Updates to This Policy</h2>
            <p>We may update this Cookie Policy from time to time. Changes will be posted on this page with an updated revision date.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Contact</h2>
            <p>If you have questions about our use of cookies, contact us at support@savedoctorstime.com</p>
          </section>

          <p className="text-sm text-gray-500 mt-8">Last updated: October 2025</p>
        </div>
      </div>
    </div>
  );
};
