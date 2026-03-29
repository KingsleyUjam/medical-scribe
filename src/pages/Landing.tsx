import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Brain, Shield, Zap, CheckCircle, Users, Lock } from 'lucide-react';

export const Landing = () => {
  const features = [
    { icon: Brain, title: 'AI-Powered', desc: 'Advanced AI transcription with speaker diarization' },
    { icon: Clock, title: 'Save Time', desc: 'Reduce documentation time by up to 70%' },
    { icon: Shield, title: 'Secure & Private', desc: 'GDPR compliant, no patient names captured' },
    { icon: Zap, title: 'Instant Generation', desc: 'Clinical notes ready in 2-5 seconds' },
  ];


  const testimonials = [
    { name: 'GP in London', role: 'General Practice', text: 'SaveDoctorsTime has transformed my practice. I can focus on patients instead of typing.' },
    { name: 'GP in Manchester', role: 'General Practice', text: 'The AI formatting is incredibly accurate. It understands medical terminology perfectly.' },
    { name: 'GP in Birmingham', role: 'General Practice', text: 'I save at least 2 hours every day. This tool is a game-changer for GPs.' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl font-bold mb-6">AI That Listens To Your Consultations And Writes The Notes</h1>
              <p className="text-xl mb-8 text-blue-100">AI-powered clinical scribe that transcribes, formats, and generates documentation in real-time.</p>
              <div className="flex gap-4">
                <Link to="/signup" className="px-8 py-4 bg-white text-blue-900 rounded-lg font-bold text-lg hover:bg-blue-50 transition-colors">
                  Start Free Trial
                </Link>
                <Link to="/dashboard" className="px-8 py-4 bg-green-500 text-white rounded-lg font-bold text-lg hover:bg-green-600 transition-colors">
                  Start Consultation
                </Link>
              </div>
              <div className="flex items-center gap-4 mt-6">
                <p className="text-sm text-blue-200">1000 minutes free over 14 days. No credit card required.</p>
                <div className="flex items-center gap-2 bg-blue-800 px-4 py-2 rounded-lg">
                  <Lock className="w-4 h-4 text-green-400" />
                  <span className="text-xs">GDPR Compliant & Secure</span>
                </div>
              </div>

            </div>
            <div className="relative">
              <img src="https://d64gsuwffb70l.cloudfront.net/68ec0199b7f1540fb7e8d220_1760297478370_5cef86b3.webp" alt="AI Medical Transcription" className="rounded-lg shadow-2xl" />
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-16 bg-blue-50">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Join Other GPs and Doctors Already Saving Time and Working More Efficiently</h2>
          <p className="text-xl text-gray-700">Trusted by hundreds of medical professionals across the UK</p>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12">Why Choose SaveDoctorsTime?</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="text-center p-6 rounded-lg hover:shadow-lg transition-shadow">
                <Icon className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                <h3 className="font-bold text-xl mb-2">{title}</h3>
                <p className="text-gray-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12">Trusted by GPs Across the UK</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t) => (
              <div key={t.name} className="bg-white p-6 rounded-lg shadow-md">
                <p className="text-gray-700 mb-4 italic">"{t.text}"</p>
                <div>
                  <p className="font-bold">{t.name}</p>
                  <p className="text-sm text-gray-600">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-blue-600 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Save Time?</h2>
          <p className="text-xl mb-8">Join hundreds of GPs already working more efficiently</p>
          <Link to="/signup" className="inline-block px-8 py-4 bg-white text-blue-600 rounded-lg font-bold text-lg hover:bg-blue-50 transition-colors">
            Start Your Free Trial
          </Link>
        </div>
      </section>
    </div>
  );
};
