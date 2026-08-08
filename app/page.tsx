import { Hero } from '@/components/landing/Hero';
import { TheBuilderPass } from '@/components/landing/TheBuilderPass';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { Community } from '@/components/landing/Community';
import { ClosingCTA } from '@/components/landing/ClosingCTA';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-brand-primary">
      <Header />
      <main className="flex-1">
        <Hero />
        <TheBuilderPass />
        <HowItWorks />
        <Community />
        <ClosingCTA />
      </main>
      <Footer />
    </div>
  );
}
