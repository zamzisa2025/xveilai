import type { ReactNode } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';

interface LinkCardProps {
  title: string;
  description?: string;
  link: string;
  icon?: ReactNode;
  categoryColor?: string; // e.g., 'bg-primary', 'bg-accent'
}

const LinkCard = ({ title, description, link, icon, categoryColor = 'bg-primary' }: LinkCardProps) => {
  return (
    <Card className="hover:shadow-xl transition-shadow duration-300 flex flex-col h-full">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between mb-2">
            {icon ? <div className={`p-2 rounded-full ${categoryColor} text-primary-foreground`}>{icon}</div> : <div className={`w-8 h-1 ${categoryColor} rounded-full`} />}
        </div>
        <CardTitle className="text-lg font-semibold text-foreground font-dmSans">{title}</CardTitle>
        {description && <CardDescription className="text-sm text-muted-foreground flex-grow">{description}</CardDescription>}
      </CardHeader>
      <CardContent className="mt-auto pt-0">
        <Button variant="outline" asChild className="w-full border-primary text-primary hover:bg-primary/10 hover:text-foreground">
          <a href={link} target="_blank" rel="noopener noreferrer">
            Open Link <ExternalLink className="ml-2 h-4 w-4" />
          </a>
        </Button>
      </CardContent>
    </Card>
  );
};

export default LinkCard;
