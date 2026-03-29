import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export const Pricing = () => {
  const [annual, setAnnual] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  const plans = [
    {
      name: 'Basic',
      monthlyPrice: 54.99,
      annualPrice: 49.99,
      priceId: annual ? 'price_1SHa9GELO7ZgT3BOfy5jOYk9' : 'price_1SHa5zELO7ZgT3BOTzJVf0mh',
      minutes: 4000,
      features: ['4000 minutes/month', 'Live transcription', 'Speaker diarization', 'Auto-formatted notes', 'Text & audio input', 'Email support'],
    },
    {
      name: 'Pro',
      monthlyPrice: 104.99,
      annualPrice: 99.99,
      priceId: annual ? 'price_1SHaCkELO7ZgT3BOnagiYArz' : 'price_1SHaAiELO7ZgT3BOhmt7HTnf',
      minutes: 10000,
      features: ['10000 minutes/month', 'All Basic features', 'Document generation', 'Referral letters', 'A&G letters', 'Discharge summaries', 'Priority support'],
      popular: true,
    },
  ];

  const handleSubscribe = async (priceId: string, planName: string) => {
    if (!user) {
      navigate('/signup');
      return;
    }

    setLoading(planName);
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout-session', {
        body: {
          priceId,
          successUrl: `${window.location.origin}/dashboard?success=true`,
          cancelUrl: `${window.location.origin}/pricing`,
        },
      });

      if (error) throw error;
      if (data.url) window.location.href = data.url;
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Failed to start checkout. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Simple, Transparent Pricing</h1>
          <p className="text-xl text-gray-600 mb-8">Choose the plan that fits your practice</p>
          
          <div className="inline-flex items-center bg-white rounded-lg p-1 shadow-sm">
            <button
              onClick={() => setAnnual(false)}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${!annual ? 'bg-blue-600 text-white' : 'text-gray-700'}`}
            >
              Monthly
            </button>
            <button
              onClick={() => setAnnual(true)}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${annual ? 'bg-blue-600 text-white' : 'text-gray-700'}`}
            >
              Annual <span className="text-green-600 text-sm ml-1">(Save 9%)</span>
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-12">
          <div className="bg-white rounded-lg shadow-lg p-8 border-2 border-green-500">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold mb-2">Free Trial</h3>
              <div className="text-4xl font-bold text-blue-600 mb-2">£0</div>
              <p className="text-gray-600">14 days • 1000 minutes</p>
            </div>
            <ul className="space-y-3 mb-8">
              <li className="flex items-start gap-2"><Check className="w-5 h-5 text-green-500 flex-shrink-0" /><span>All Pro features</span></li>
              <li className="flex items-start gap-2"><Check className="w-5 h-5 text-green-500 flex-shrink-0" /><span>No credit card required</span></li>
            </ul>
            <Link to="/signup" className="block w-full bg-green-600 text-white py-3 rounded-lg font-semibold text-center hover:bg-green-700">
              Start Free Trial
            </Link>
          </div>

          {plans.map((plan) => (
            <div key={plan.name} className={`bg-white rounded-lg shadow-lg p-8 ${plan.popular ? 'border-2 border-blue-500 relative' : ''}`}>
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                  Most Popular
                </div>
              )}
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <div className="text-4xl font-bold text-blue-600 mb-2">
                  £{annual ? plan.annualPrice : plan.monthlyPrice}
                </div>
                <p className="text-gray-600">per month</p>
              </div>
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              <button
                onClick={() => handleSubscribe(plan.priceId, plan.name)}
                disabled={loading === plan.name}
                className={`block w-full py-3 rounded-lg font-semibold text-center disabled:opacity-50 ${plan.popular ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-100 text-gray-900 hover:bg-gray-200'}`}
              >
                {loading === plan.name ? 'Loading...' : 'Get Started'}
              </button>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-700 mb-2">Minutes do not roll over and expire at the end of each billing cycle.</p>
          <p className="text-gray-700 font-semibold">Cancel anytime to upgrade or resubscribe anytime.</p>
        </div>

      </div>
    </div>
  );
};
