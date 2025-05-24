
import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card'; // Removed CardHeader, CardContent, CardTitle as we'll do custom layout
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
    className: cn('w-6 h-6', (icon as React.ReactElement).props.className) // Keep original classes for color etc.
  }) : null;

  return (
    <Card className="shadow-xl border-none rounded-lg p-4 flex flex-col justify-between h-full bg-card">
      <div>
        <div className="flex items-start justify-between mb-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          {sizedIcon}
        </div>
        <div>
          <p className="text-4xl font-bold" style={{ color: 'hsl(var(--chart-4))' }}>{value}</p>
        </div>
      </div>
      {description && (
        <div className="mt-2">
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      )}
    </Card>
  );
};

export default AnalyticsCard;
