
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import FeatureCard from '@/components/FeatureCard';
import { Lightbulb, BarChart3, Users } from 'lucide-react'; // Palette was not used

export default function HomePage() {
  const features = [
    {
      icon: <Lightbulb className="w-10 h-10 text-primary mb-4" />,
      title: 'AI Content Creation',
      description: 'Generate captions, hashtags, and prompts with top AI tools like ChatGPT, Jasper, and Copy.ai.',
      borderColor: 'border-primary',
    },
    {
      icon: <BarChart3 className="w-10 h-10 text-accent mb-4" />,
      title: 'Social Media Analytics',
      description: 'Track follower growth, engagement, sentiment, trends, and competitor performance in real-time.',
      borderColor: 'border-accent',
    },
    {
      icon: <Users className="w-10 h-10 text-secondary-foreground mb-4" />,
      title: 'Creator Hub',
      description: 'Learn how to build brands, create visuals, and write effective copy with mini-courses and tools.',
      borderColor: 'border-secondary-foreground',
    },
  ];

  return (
    <div className="flex flex-col items-center bg-white"> {/* Added bg-white here */}
      <section className="w-full py-16 md:py-24 text-center">
        <div className="container mx-auto px-6">
          <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6 text-primary font-dmSans">
            Your AI-Powered Marketing Agency <span className="text-accent">in One Place</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            MarketMaestro gives you all the tools you need to grow your brand — from AI content creation to social media analytics and more.
          </p>
          <Button asChild size="lg" className="bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 transition-opacity text-lg font-medium">
            <Link href="/register">Get Started Free</Link>
          </Button>
        </div>
      </section>

      <section className="w-full py-12 md:py-20"> {/* Removed bg-background to let parent bg-white take effect */}
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12 text-primary font-dmSans">Features to Elevate Your Marketing</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <FeatureCard
                key={index}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                borderColor={feature.borderColor}
              />
            ))}
          </div>
        </div>
      </section>

       <section className="w-full py-12 md:py-20 text-center">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-primary font-dmSans mb-6">Ready to Become a MarketMaestro?</h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
            Join thousands of creators and businesses transforming their marketing strategy.
          </p>
          <Button asChild size="lg" className="bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 transition-opacity text-lg font-medium">
            <Link href="/register">Sign Up Now</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
