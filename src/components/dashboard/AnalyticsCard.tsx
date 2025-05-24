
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
  // Clone the icon to apply consistent sizing and add drop shadow
  const sizedIcon = React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement, {
    className: cn('w-5 h-5 drop-shadow-md', (icon as React.ReactElement).props.className) 
  }) : null;

  return (
    <Card className="shadow-xl border-none rounded-lg p-4 flex flex-col justify-between h-full bg-card">
      <div>
        <div className="flex items-start justify-between mb-2">
          <p 
            className="text-xs font-semibold uppercase tracking-wider" 
            style={{ color: 'hsl(var(--chart-5))' }}
          >
            {title}
          </p>
          {sizedIcon}
        </div>
        <div className="mt-1">
          <p 
            className="text-2xl font-bold" // Reduced from text-3xl
            style={{ color: 'hsl(var(--chart-4))' }}
          >
            {value}
          </p>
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
