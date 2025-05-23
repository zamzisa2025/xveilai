'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LinkCard from '@/components/LinkCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Brain, Bot, MessageSquare, Edit3 } from 'lucide-react';

const aiTools = [
  { name: 'ChatGPT', link: 'https://chat.openai.com', description: 'Versatile AI for text generation, brainstorming, and more.', icon: <Brain className="w-5 h-5"/> },
  { name: 'Jasper (formerly Jarvis)', link: 'https://www.jasper.ai', description: 'AI writing assistant for marketing copy, blog posts, and social media content.', icon: <Edit3 className="w-5 h-5"/> },
  { name: 'Copy.ai', link: 'https://copy.ai', description: 'Generates various types of marketing copy using AI.', icon: <MessageSquare className="w-5 h-5"/> },
  { name: 'Anyword', link: 'https://anyword.com', description: 'AI copywriting tool focused on performance and conversion.', icon: <Bot className="w-5 h-5"/> },
];

export default function AIToolsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return <LoadingSpinner message="Loading AI Tools..." />;
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <Card className="mb-8 shadow-lg bg-transparent border-none">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-primary font-dmSans">Explore AI Marketing Tools</CardTitle>
          <CardDescription className="text-lg text-muted-foreground">
            Discover powerful AI tools to supercharge your content creation and marketing efforts.
          </CardDescription>
        </CardHeader>
      </Card>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {aiTools.map((tool) => (
          <LinkCard
            key={tool.name}
            title={tool.name}
            description={tool.description}
            link={tool.link}
            icon={tool.icon}
            categoryColor="bg-accent"
          />
        ))}
      </div>
    </div>
  );
}
