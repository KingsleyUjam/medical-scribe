import React from 'react';
import { Shield, Lock, Eye, FileCheck, Server, CheckCircle } from 'lucide-react';

export const Security = () => {
  const features = [
    { icon: Shield, title: 'GDPR Compliant', desc: 'Full compliance with UK GDPR and data protection regulations' },
    { icon: Lock, title: 'End-to-End Encryption', desc: 'AES-256 encryption for all data in transit and at rest' },
    { icon: Eye, title: 'No Patient Names', desc: 'System designed to never capture or store patient identifiable information' },
    { icon: FileCheck, title: 'NHS-Grade Security', desc: 'Meets NHS Digital security standards and best practices' },
    { icon: Server, title: 'UK Data Centers', desc: 'All data stored in secure UK-based data centers' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <Shield className="w-16 h-16 text-blue-600 mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Security & Compliance</h1>
          <p className="text-xl text-gray-600">Enterprise-grade security for your clinical data</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-white rounded-lg shadow-md p-6">
              <Icon className="w-12 h-12 text-blue-600 mb-4" />
              <h3 className="font-bold text-xl mb-2">{title}</h3>
              <p className="text-gray-600">{desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-bold mb-6">Our Security Commitments</h2>
          <div className="space-y-4">
            {[
              'Regular security audits and penetration testing',
              'ISO 27001 certified infrastructure',
              'Two-factor authentication for all accounts',
              'Automated backup and disaster recovery',
              'Real-time threat monitoring and detection',
              'Strict access controls and audit logging'
            ].map((item) => (
              <div key={item} className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                <span className="text-gray-700">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
