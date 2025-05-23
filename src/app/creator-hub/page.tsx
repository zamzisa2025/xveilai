'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LinkCard from '@/components/LinkCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { BookOpen, Palette, Figma, Sparkles, Zap } from 'lucide-react';

const courses = [
  { title: 'ChatGPT Marketing Guide', link: 'https://www.coursera.org/search?query=chatgpt%20marketing', description: 'Learn to leverage ChatGPT for effective marketing strategies.', icon: <Sparkles className="w-5 h-5"/> },
  { title: 'Canva Basics for Marketers', link: 'https://www.canva.com/designschool/tutorials/getting-started/', description: 'Master Canva to create stunning visuals for your campaigns.', icon: <Palette className="w-5 h-5"/> },
  { title: 'Landing Page Masterclass', link: 'https://unbounce.com/landing-page-articles/', description: 'Build high-converting landing pages that drive results.', icon: <Zap className="w-5 h-5"/> },
];

const designTools = [
  { name: 'Canva', link: 'https://canva.com', description: 'User-friendly design tool for all your creative needs.', icon: <Palette className="w-5 h-5"/> },
  { name: 'Adobe Express', link: 'https://express.adobe.com', description: 'Quickly and easily make standout content from thousands of templates.', icon: <Sparkles className="w-5 h-5"/> },
  { name: 'Figma', link: 'https://figma.com', description: 'Collaborative interface design tool for teams.', icon: <Figma className="w-5 h-5"/> },
  { name: 'VistaCreate', link: 'https://vistacreate.com', description: 'Easy-to-use graphic design software for social media and marketing visuals.', icon: <BookOpen className="w-5 h-5"/> },
];

export default function CreatorHubPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return <LoadingSpinner message="Loading Creator Hub..." />;
  }

  return (
    <div className="container mx-auto py-8 px-4 space-y-12">
      <Card className="shadow-lg bg-transparent border-none">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-primary font-dmSans">Welcome to the Creator Hub</CardTitle>
          <CardDescription className="text-lg text-muted-foreground">
            Empower your marketing journey with our curated resources and tools.
          </CardDescription>
        </CardHeader>
      </Card>

      <section>
        <h2 className="text-2xl font-semibold mb-6 text-primary flex items-center">
          <BookOpen className="w-7 h-7 mr-3 text-accent" />
          Mini-Courses & Learning
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <LinkCard
              key={course.title}
              title={course.title}
              description={course.description}
              link={course.link}
              icon={course.icon}
              categoryColor="bg-primary"
            />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-6 text-primary flex items-center">
          <Palette className="w-7 h-7 mr-3 text-accent" />
          Essential Design Tools
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {designTools.map((tool) => (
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
      </section>
    </div>
  );
}
