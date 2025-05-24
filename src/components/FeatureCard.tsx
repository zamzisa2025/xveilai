
import type { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface FeatureCardProps {
  icon: ReactNode;
  title: string;
  description: string;
  borderColor?: string;
}

const FeatureCard = ({ icon, title, description, borderColor }: FeatureCardProps) => {
  return (
    <Card className={cn(
      "text-center shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out border-l-4",
      borderColor
    )}>
      <CardHeader className="items-center">
        {icon}
        <CardTitle className="text-xl font-semibold text-primary font-dmSans">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
};

export default FeatureCard;
