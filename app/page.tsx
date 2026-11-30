'use client';

import Hero from '@/components/Hero';
import ProposalPhotos from '@/components/ProposalPhotos';
import Gallery from '@/components/Gallery';
import WhatsNext from '@/components/WhatsNext';

export default function Home() {
  return (
    <main className="min-h-screen relative">
      <Hero />
      <ProposalPhotos />
      <Gallery />
      <WhatsNext />
    </main>
  );
}
