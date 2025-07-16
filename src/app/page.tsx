
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import FeatureCard from '@/components/FeatureCard';
import { Lightbulb, BarChart3, Users, HardHat } from 'lucide-react';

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
    <div className="flex flex-col items-center">
       <section className="w-full flex items-center justify-center bg-secondary" style={{ minHeight: '50vh' }}>
        <div className="container mx-auto px-6 text-center">
          <HardHat className="w-20 h-20 md:w-24 md:h-24 text-primary mx-auto mb-6" />
          <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4 text-primary font-dmSans">
            Under Construction
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Our new website is brewing! We're working hard to bring you an amazing experience. Stay tuned!
          </p>
          <h2 className="text-2xl md:text-3xl font-bold text-accent font-dmSans">
            Coming Soon!
          </h2>
        </div>
      </section>

      <section className="w-full py-12 md:py-16 text-center">
        <div className="container mx-auto px-6">
          <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6 text-primary font-dmSans">
            Supercharge Your Growth with <span className="text-accent">xveil.ai</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            xveil.ai gives you all the tools you need to grow your brand — from AI content creation to social media analytics and more.
          </p>
          <Button asChild size="lg" className="bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 transition-opacity text-lg font-medium">
            <Link href="/register">Get Started Free</Link>
          </Button>

          <div className="mt-12">
            <video 
              className="w-full max-w-4xl mx-auto rounded-lg shadow-2xl" 
              src="https://firebasestorage.googleapis.com/v0/b/marketmaestro-6dcc0.firebasestorage.app/o/xveilvideo.mp4?alt=media&token=47aff2de-3a16-4d21-9022-f3ebc8ddfeaa" 
              autoPlay 
              loop 
              muted 
              playsInline
            >
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      </section>

      <section className="w-full py-12 md:py-20">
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
          <h2 className="text-3xl font-bold text-primary font-dmSans mb-6">Ready to join xveil.ai?</h2>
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
