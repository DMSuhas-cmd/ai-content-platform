import React, { useState } from 'react';
import {
  Check,
  Zap,
  Sparkles,
  ShieldCheck,
  CreditCard,
  X,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';

const PricingPage = () => {
  const { user, upgradePlan } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const tiers = [
    {
      id: 'free',
      name: 'Starter Free',
      price: '$0',
      period: 'forever',
      description: 'Ideal for trying out the AI engine and small weekly copywriting tasks.',
      badge: 'Current Default',
      features: [
        '20 AI Generations per cycle',
        'Standard generation speed',
        'All 5 core content formats',
        'Export to Markdown & TXT',
        'Single user workspace',
      ],
      popular: false,
      buttonText: 'Current Plan',
    },
    {
      id: 'pro',
      name: 'Pro Creator',
      price: '$29',
      period: '/month',
      description: 'Designed for marketers, creators, and freelancers who generate daily content.',
      badge: 'Most Popular',
      features: [
        '200 AI Generations per cycle',
        'Google Gemini 1.5 Pro integration',
        'Priority high-speed latency',
        'All 7 tones of voice',
        'Full revision & history tracking',
        'Priority customer support',
      ],
      popular: true,
      buttonText: 'Upgrade to Pro',
    },
    {
      id: 'enterprise',
      name: 'Enterprise Unlimited',
      price: '$79',
      period: '/month',
      description: 'Uncapped power for agencies, marketing teams, and high-volume operations.',
      badge: 'Uncapped',
      features: [
        'Unlimited AI Generations',
        'Unlimited monthly word volume',
        'Custom brand voice training',
        'Team multi-seat management',
        'Dedicated account manager',
        '99.9% uptime enterprise SLA',
      ],
      popular: false,
      buttonText: 'Upgrade to Enterprise',
    },
  ];

  const handleOpenCheckout = (planId) => {
    if (user?.plan === planId) {
      setToast({
        message: `You are already subscribed to the ${planId.toUpperCase()} plan.`,
        type: 'success',
      });
      return;
    }
    setSelectedPlan(planId);
  };

  const handleConfirmUpgrade = async () => {
    if (!selectedPlan) return;
    setIsProcessing(true);

    try {
      await upgradePlan(selectedPlan);
      setToast({
        message: `🎉 Success! Your account has been upgraded to ${selectedPlan.toUpperCase()}!`,
        type: 'success',
      });
      setSelectedPlan(null);
    } catch (err) {
      console.error('Upgrade error:', err);
      setToast({
        message: err.response?.data?.message || 'Failed to update plan.',
        type: 'error',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />

      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200 mb-3">
          <Zap className="w-3.5 h-3.5 text-brand-600" />
          <span>Flexible Plans & Quotas</span>
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Supercharge Your Content Pipeline
        </h2>
        <p className="mt-3 text-sm text-slate-600">
          Scale your copywriting capacity with generous monthly quotas and priority AI access.
        </p>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {tiers.map((tier) => {
          const isCurrentPlan = (user?.plan || 'free') === tier.id;

          return (
            <div
              key={tier.id}
              className={`relative bg-white rounded-2xl p-6 sm:p-8 border flex flex-col justify-between transition-all duration-200 ${
                tier.popular
                  ? 'border-brand-500 shadow-md ring-2 ring-brand-500/20'
                  : 'border-slate-200/80 shadow-xs hover:border-slate-300'
              }`}
            >
              {tier.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[11px] font-bold bg-brand-600 text-white shadow-xs">
                  {tier.badge}
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-slate-900">{tier.name}</h3>
                  {isCurrentPlan && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Active Plan
                    </span>
                  )}
                </div>

                <div className="flex items-baseline gap-1 mb-3">
                  <span className="text-4xl font-extrabold text-slate-900">
                    {tier.price}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    {tier.period}
                  </span>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed mb-6">
                  {tier.description}
                </p>

                {/* Features List */}
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Included Benefits:
                  </p>
                  {tier.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-700">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-8 pt-4">
                <button
                  onClick={() => handleOpenCheckout(tier.id)}
                  disabled={isCurrentPlan}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold transition-all ${
                    isCurrentPlan
                      ? 'bg-slate-100 text-slate-400 cursor-default'
                      : tier.popular
                      ? 'bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-500/20'
                      : 'bg-slate-900 hover:bg-slate-800 text-white shadow-xs'
                  }`}
                >
                  {isCurrentPlan ? 'Active Plan' : tier.buttonText}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* SIMULATED CHECKOUT MODAL */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-brand-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Confirm Plan Subscription
                </h3>
              </div>
              <button
                onClick={() => setSelectedPlan(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Selected Tier:</span>
                <span className="font-bold text-slate-900 uppercase">
                  {selectedPlan} Plan
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Billing Interval:</span>
                <span className="font-semibold text-slate-700">Monthly</span>
              </div>
              <div className="flex justify-between items-center text-xs pt-2 border-t border-slate-200">
                <span className="font-bold text-slate-800">Total Due Today:</span>
                <span className="font-extrabold text-brand-600 text-sm">
                  {selectedPlan === 'pro' ? '$29.00' : '$79.00'}
                </span>
              </div>
            </div>

            {/* Simulated Payment Notice */}
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-800 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <p>
                <strong>Sandbox Sandbox Mode:</strong> Clicking Confirm will instantly activate your upgraded quota in the database without charging a real card.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmUpgrade}
                disabled={isProcessing}
                className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-xs disabled:opacity-60"
              >
                {isProcessing ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Processing Upgrade...</span>
                  </>
                ) : (
                  <>
                    <span>Confirm & Activate</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PricingPage;
