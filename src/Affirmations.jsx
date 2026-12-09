import { useEffect, useRef, useState } from 'react';
import './corners.css';

const AFFIRMATIONS = [
  'You are enough, exactly as you are.',
  'You deserve kindness, patience and understanding.',
  'You don’t have to figure everything out today.',
  'You are allowed to rest without feeling guilty.',
  'You deserve the same love and compassion you give to others.',
  'You are growing, even when you don’t notice it.',
  'You don’t have to be productive to have a meaningful day.',
  'You are allowed to take up space and make yourself a priority.',
  'You deserve good things, even on your difficult days.',
  'You can take things one little step at a time.',
  'Blue wants you to know that it’s okay to not be okay sometimes.',
  'Blue thinks you deserve a little extra kindness today.',
  'You are more than your worries, mistakes and difficult moments.',
  'Blue thinks you’re doing better than you give yourself credit for.',
  'You deserve to feel safe, heard and understood.',
  'Hey, Blue just wanted to remind you that you’re doing your best.',
  'Blue thinks you could use a little break. How about one?',
  'Blue wants you to know that you don’t have to go through everything alone.',
  'Just a little reminder from Blue: you are worthy of love, always.',
  'Blue hopes you remember to be gentle with yourself today.',
];

function randomIndex(exclude) {
  if (AFFIRMATIONS.length === 1) return 0;

  let next;
  do {
    next = Math.floor(Math.random() * AFFIRMATIONS.length);
  } while (next === exclude);

  return next;
}

export default function Affirmation() {
  // A random starting affirmation each time the page opens
  const [index, setIndex] = useState(() => randomIndex(-1));
  const [visible, setVisible] = useState(true);
  const fadeTimer = useRef(null);

  useEffect(() => {
    // Every 9 seconds, fade out, switch to a different one, then fade back in
    const interval = setInterval(() => {
      setVisible(false);

      fadeTimer.current = setTimeout(() => {
        setIndex(current => randomIndex(current));
        setVisible(true);
      }, 700);
    }, 9000);

    return () => {
      clearInterval(interval);
      clearTimeout(fadeTimer.current);
    };
  }, []);

  return (
    <section className="affirmation-card" aria-live="polite">
      <span className="affirmation-label">A little reminder</span>
      <p className={`affirmation-text ${visible ? 'is-visible' : ''}`}>
        {AFFIRMATIONS[index]}
      </p>
    </section>
  );
}