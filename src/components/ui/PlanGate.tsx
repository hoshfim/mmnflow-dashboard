import { Link } from 'react-router-dom';
import { Lock, Zap, Building2 } from 'lucide-react';

const PLAN_LABELS: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  pro:      { label: 'Pro',      icon: <Zap size={14} />,       color: 'text-primary' },
  business: { label: 'Business', icon: <Building2 size={14} />, color: 'text-violet-400' },
};

interface PlanGateProps {
  /** The plan required to access this feature, e.g. "pro" */
  required: string;
  /** Short feature name shown in the prompt, e.g. "Liquidity forecasting" */
  feature?: string;
  /** If true, renders inline (card style) instead of full-page */
  inline?: boolean;
}

export function PlanGate({ required, feature, inline = false }: PlanGateProps) {
  const plan = PLAN_LABELS[required] ?? { label: required, icon: <Lock size={14} />, color: 'text-primary' };

  const content = (
    <div className="flex flex-col items-center text-center gap-4 py-10 px-6 max-w-sm mx-auto">
      <div className="w-14 h-14 rounded-2xl bg-base-300 border border-base-content/[0.08] flex items-center justify-center">
        <Lock size={22} className="text-base-content/30" />
      </div>
      <div>
        <h3 className="font-display font-bold text-base mb-1">
          {feature ? `${feature} requires` : 'Requires'}{' '}
          <span className={plan.color}>{plan.label}</span>
        </h3>
        <p className="text-sm text-base-content/50 leading-relaxed">
          Upgrade your plan to unlock this feature and get the most out of MMNFlow.
        </p>
      </div>
      <Link
        to="/billing"
        className="btn btn-primary btn-sm gap-2 rounded-full"
      >
        {plan.icon}
        Upgrade to {plan.label}
      </Link>
    </div>
  );

  if (inline) return content;

  return (
    <div className="card bg-base-200 border border-base-content/[0.06]">
      {content}
    </div>
  );
}
