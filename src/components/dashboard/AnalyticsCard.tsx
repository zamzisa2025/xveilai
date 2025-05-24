
import * as React from 'react';
import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface AnalyticsCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  description?: string;
}

const AnalyticsCard = ({ title, value, icon, description }: AnalyticsCardProps) => {
  // Clone the icon to apply consistent sizing, color will come from the prop
  const sizedIcon = React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement, {
    className: cn('w-5 h-5', (icon as React.ReactElement).props.className) // Reduced icon size
  }) : null;

  return (
    <Card className="shadow-xl border-none rounded-lg p-4 flex flex-col justify-between h-full bg-card">
      <div>
        <div className="flex items-start justify-between mb-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</p> {/* Smaller, uppercase title */}
          {sizedIcon}
        </div>
        <div className="mt-1">
          <p className="text-3xl font-bold" style={{ color: 'hsl(var(--chart-4))' }}>{value}</p> {/* Prominent value */}
        </div>
      </div>
      {description && (
        <div className="mt-3">
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      )}
    </Card>
  );
};

export default AnalyticsCard;
