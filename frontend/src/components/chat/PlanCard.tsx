import { Shield, CheckCircle, TrendingUp } from "lucide-react";

interface PlanCardProps {
  plan: {
    title: string;
    subtitle: string;
    coverage: string;
    premium: string;
    frequency: string;
    benefits: string[];
    tag?: string;
  };
}

export function PlanCard({ plan }: PlanCardProps) {
  return (
    <div className="mt-3 rounded-xl border border-border bg-card shadow-card overflow-hidden max-w-sm">
      {/* Card Header */}
      <div className="bg-secondary px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-secondary-foreground/10 flex items-center justify-center">
            <Shield size={14} className="text-primary-foreground" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-primary-foreground/70 uppercase tracking-wider">{plan.title}</p>
            <p className="text-sm font-semibold text-primary-foreground leading-tight">{plan.subtitle}</p>
          </div>
        </div>
        {plan.tag && (
          <span className="text-[10px] font-bold uppercase tracking-wider bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
            {plan.tag}
          </span>
        )}
      </div>

      {/* Coverage & Premium */}
      <div className="px-4 py-3 grid grid-cols-2 gap-3 border-b border-border">
        <div className="bg-muted rounded-lg p-2.5">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-medium">Sum Assured</p>
          <p className="text-base font-bold text-foreground mt-0.5">{plan.coverage}</p>
        </div>
        <div className="bg-primary/8 rounded-lg p-2.5">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-medium">Est. Premium</p>
          <p className="text-base font-bold text-primary mt-0.5">{plan.premium}</p>
          <p className="text-[10px] text-muted-foreground">{plan.frequency}</p>
        </div>
      </div>

      {/* Benefits */}
      <div className="px-4 py-3">
        <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Key Benefits</p>
        <ul className="space-y-1.5">
          {plan.benefits.map((benefit, i) => (
            <li key={i} className="flex items-center gap-2">
              <CheckCircle size={12} className="text-primary flex-shrink-0" />
              <span className="text-[12px] text-foreground">{benefit}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* CTA */}
      <div className="px-4 pb-3 flex gap-2">
        <button className="flex-1 py-2 rounded-lg bg-primary text-primary-foreground text-[12px] font-semibold hover:bg-primary-hover transition-colors shadow-orange">
          Get Quote
        </button>
        <button className="flex-1 py-2 rounded-lg border border-border text-foreground text-[12px] font-semibold hover:bg-muted transition-colors flex items-center justify-center gap-1">
          <TrendingUp size={12} />
          Compare
        </button>
      </div>
    </div>
  );
}
