import { useEffect, useState } from 'react';
import { Check, Zap, Building2, Sparkles, ExternalLink, AlertCircle, Clock } from 'lucide-react';
import { billing } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import type { Subscription } from '@/types';

// ─── Plan config ──────────────────────────────────────────────────────────────

const VITE_STRIPE_PRICE_PRO      = import.meta.env.VITE_STRIPE_PRICE_PRO      ?? '';
const VITE_STRIPE_PRICE_BUSINESS = import.meta.env.VITE_STRIPE_PRICE_BUSINESS ?? '';

interface Plan {
  id:       'free' | 'pro' | 'business';
  name:     string;
  price:    string;
  period:   string;
  priceId:  string;
  icon:     React.ReactNode;
  color:    string;
  badge?:   string;
  features: string[];
}

const PLANS: Plan[] = [
  {
    id:      'free',
    name:    'Free',
    price:   '$0',
    period:  'forever',
    priceId: '',
    icon:    <Sparkles size={18} />,
    color:   'var(--fm-green)',
    features: [
      '1 store connection',
      '30-day data history',
      'Basic dashboard',
      'Community support',
    ],
  },
  {
    id:      'pro',
    name:    'Pro',
    price:   '$29',
    period:  'per month',
    priceId: VITE_STRIPE_PRICE_PRO,
    icon:    <Zap size={18} />,
    color:   'var(--fm-green)',
    badge:   'Most popular',
    features: [
      'Up to 3 store connections',
      '12-month data history',
      'All dashboard pages',
      'Liquidity forecasting',
      'CSV / PDF exports',
      'Email support',
    ],
  },
  {
    id:      'business',
    name:    'Business',
    price:   '$79',
    period:  'per month',
    priceId: VITE_STRIPE_PRICE_BUSINESS,
    icon:    <Building2 size={18} />,
    color:   '#a78bfa',
    features: [
      'Unlimited store connections',
      'Full data history',
      'Multi-user access (5 seats)',
      'API access',
      'White-label exports',
      'Priority support',
    ],
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: Subscription['status'] }) {
  const map: Record<string, { label: string; cls: string }> = {
    active:     { label: 'Active',     cls: 'badge-success' },
    trialing:   { label: 'Trial',      cls: 'badge-info' },
    past_due:   { label: 'Past due',   cls: 'badge-warning' },
    canceled:   { label: 'Canceled',   cls: 'badge-error' },
    incomplete: { label: 'Incomplete', cls: 'badge-warning' },
    free:       { label: 'Free plan',  cls: 'badge-ghost' },
  };
  const { label, cls } = map[status] ?? { label: status, cls: 'badge-ghost' };
  return <span className={`badge badge-sm ${cls}`}>{label}</span>;
}

function fmt(iso: string | null) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function BillingPage() {
  const [sub,      setSub]      = useState<Subscription | null>(null);
  const [loading,  setLoading]  = useState(true);
  const [actingOn, setActingOn] = useState<string | null>(null);
  const [error,    setError]    = useState('');

  useEffect(() => {
    billing.subscription()
      .then(r => setSub(r.subscription))
      .catch(() => setError('Failed to load billing info.'))
      .finally(() => setLoading(false));
  }, []);

  async function handleUpgrade(plan: Plan) {
    if (!plan.priceId) return;
    setActingOn(plan.id);
    setError('');
    try {
      const origin     = window.location.origin;
      const successUrl = `${origin}/billing?success=1`;
      const cancelUrl  = `${origin}/billing`;
      const { url } = await billing.checkout(plan.priceId, successUrl, cancelUrl);
      window.location.href = url;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Checkout failed. Please try again.');
      setActingOn(null);
    }
  }

  async function handlePortal() {
    setActingOn('portal');
    setError('');
    try {
      const { url } = await billing.portal(window.location.origin + '/billing');
      window.location.href = url;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not open billing portal.');
      setActingOn(null);
    }
  }

  const currentPlan = sub?.plan ?? 'free';

  // Show success banner when redirected back from Stripe
  const params       = new URLSearchParams(window.location.search);
  const justUpgraded = params.get('success') === '1';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-extrabold tracking-tight">Billing</h1>
        <p className="text-sm text-base-content/50 mt-1">Manage your subscription and payment details.</p>
      </div>

      {/* Success banner */}
      {justUpgraded && (
        <div className="alert alert-success text-sm py-3">
          <Check size={16} />
          <span>Your plan has been upgraded! It may take a moment to reflect below.</span>
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div className="alert alert-error text-sm py-3">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Current plan card */}
      {loading ? (
        <div className="card bg-base-200 border border-base-content/[0.06] p-6">
          <div className="flex items-center gap-3">
            <span className="loading loading-spinner loading-sm text-primary" />
            <span className="text-sm text-base-content/40">Loading subscription…</span>
          </div>
        </div>
      ) : sub && (
        <div className="card bg-base-200 border border-base-content/[0.06]">
          <div className="card-body gap-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="font-display font-bold text-lg capitalize">{sub.plan} Plan</h2>
                  <StatusBadge status={sub.status} />
                </div>
                {sub.currentPeriodEnd && (
                  <div className="flex items-center gap-1.5 text-sm text-base-content/50">
                    <Clock size={13} />
                    {sub.cancelAtPeriodEnd
                      ? <span>Cancels on {fmt(sub.currentPeriodEnd)}</span>
                      : <span>Renews on {fmt(sub.currentPeriodEnd)}</span>
                    }
                  </div>
                )}
              </div>

              {sub.plan !== 'free' && (
                <Button
                  onClick={handlePortal}
                  loading={actingOn === 'portal'}
                  className="btn-sm btn-outline gap-1.5"
                >
                  <ExternalLink size={13} />
                  Manage billing
                </Button>
              )}
            </div>

            {sub.status === 'past_due' && (
              <div className="alert alert-warning text-xs py-2">
                <AlertCircle size={14} />
                <span>Your last payment failed. Please update your payment method to keep access.</span>
                <Button onClick={handlePortal} loading={actingOn === 'portal'} className="btn-xs btn-warning ml-auto">
                  Update payment
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Plans */}
      <div>
        <h2 className="text-base font-display font-bold mb-4">Plans</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PLANS.map((plan) => {
            const isCurrent = plan.id === currentPlan;
            const isDowngrade = (
              (currentPlan === 'business' && plan.id !== 'business') ||
              (currentPlan === 'pro'      && plan.id === 'free')
            );

            return (
              <div
                key={plan.id}
                className={`card border transition-all ${
                  isCurrent
                    ? 'bg-base-200 border-primary/40 shadow-sm'
                    : 'bg-base-200 border-base-content/[0.06] hover:border-base-content/20'
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="badge badge-primary badge-sm font-semibold px-3">{plan.badge}</span>
                  </div>
                )}

                <div className="card-body gap-4 pt-6">
                  {/* Plan header */}
                  <div className="flex items-center gap-2">
                    <span style={{ color: plan.color }}>{plan.icon}</span>
                    <span className="font-display font-bold text-sm">{plan.name}</span>
                    {isCurrent && <span className="badge badge-ghost badge-xs ml-auto">Current</span>}
                  </div>

                  {/* Price */}
                  <div>
                    <span className="text-3xl font-display font-extrabold tracking-tight">{plan.price}</span>
                    <span className="text-xs text-base-content/40 ml-1.5">{plan.period}</span>
                  </div>

                  {/* Features */}
                  <ul className="space-y-2 flex-1">
                    {plan.features.map(f => (
                      <li key={f} className="flex items-start gap-2 text-sm text-base-content/70">
                        <Check size={13} className="mt-0.5 flex-shrink-0 text-success" />
                        {f}
                      </li>
                    ))}
                  </ul>

                  {/* CTA */}
                  <div className="pt-2">
                    {isCurrent ? (
                      <button className="btn btn-block btn-disabled btn-sm" disabled>
                        Current plan
                      </button>
                    ) : plan.id === 'free' ? (
                      <button
                        className="btn btn-block btn-outline btn-sm"
                        onClick={handlePortal}
                        disabled={!!actingOn || loading}
                      >
                        {isDowngrade ? 'Downgrade via portal' : 'Get started free'}
                      </button>
                    ) : (
                      <Button
                        onClick={() => handleUpgrade(plan)}
                        loading={actingOn === plan.id}
                        className={`btn-block btn-sm ${
                          plan.id === 'pro' ? 'btn-primary' : 'btn-outline'
                        }`}
                        disabled={!!actingOn || loading || isDowngrade}
                      >
                        {isDowngrade ? 'Downgrade via portal' : `Upgrade to ${plan.name}`}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* FAQ */}
      <div className="card bg-base-200 border border-base-content/[0.06]">
        <div className="card-body gap-3">
          <h3 className="font-display font-bold text-sm">Billing FAQ</h3>
          <div className="space-y-3 text-sm text-base-content/60">
            <p><span className="text-base-content/80 font-medium">Can I cancel anytime?</span> — Yes. Cancel from the billing portal and you keep access until the end of your billing period.</p>
            <p><span className="text-base-content/80 font-medium">How do I switch plans?</span> — Upgrade directly here. To downgrade, use the billing portal — your new rate takes effect at the next renewal.</p>
            <p><span className="text-base-content/80 font-medium">What payment methods are accepted?</span> — All major credit and debit cards via Stripe. No PayPal at this time.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
