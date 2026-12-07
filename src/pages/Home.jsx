import { useEffect } from 'react';
import { Hero, Marquee, NewArrivals, CollectionStack } from '../sections/HomeHero.jsx';
import { CategoryIndex, GenderSplit, Editorial, Technology, FilmsTeaser, Philosophy } from '../sections/HomeStory.jsx';

export default function Home() {
  useEffect(() => { document.title = 'AURA — Conquer Every Quest'; }, []);
  return (
    <div className="page-home">
      <Hero />
      <Marquee />
      <NewArrivals />
      <CollectionStack />
      <CategoryIndex />
      <GenderSplit />
      <Editorial />
      <Technology />
      <FilmsTeaser />
      <Marquee words={['Conquer', 'Every', 'Quest']} tone="on-dark" />
      <Philosophy />
    </div>
  );
}
