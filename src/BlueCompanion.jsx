import { useEffect, useState } from 'react';
import './corners.css';

// Picks a greeting based on the device's local time
export function getTimeGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) return 'Good morning. A slow start is fine.';
  if (hour < 17) return 'Good afternoon. How is your day going?';
  if (hour < 21) return "Good evening. Let's wind down together.";
  return 'Good night. Take it slow, you are safe here.';
}

export default function BlueCompanion({
  className = '',
  isBlinking = false,
  mood = '',
  breathingMode = false, // true on the breathing screen
  breathing = false,     // true while the exercise is running
  speech = '',
  altSpeech = '',        // optional second message that takes turns with speech
}) {
  const [hugCount, setHugCount] = useState(0);
  const [showHeart, setShowHeart] = useState(false);
  const [showAlt, setShowAlt] = useState(false);

  // The little heart fades away after a moment
  useEffect(() => {
    if (!showHeart) return undefined;

    const timer = setTimeout(() => setShowHeart(false), 1200);
    return () => clearTimeout(timer);
  }, [showHeart]);

  // Take turns between the two messages every 5.5 seconds
  useEffect(() => {
    if (!altSpeech) return undefined;

    const timer = setInterval(() => setShowAlt(current => !current), 5500);
    return () => clearInterval(timer);
  }, [altSpeech]);

  function hug() {
    setHugCount(count => count + 1);
    setShowHeart(true);
  }

  let moodClass = '';
  if (mood === 'Sad' || mood === 'Anxious' || mood === 'Tired') {
    moodClass = 'blue-mood-soft';
  }
  if (mood === 'Happy') {
    moodClass = 'blue-mood-happy';
  }

  let breathClass = '';
  if (breathingMode) {
    breathClass = breathing ? 'blue-breathing' : 'blue-breathing is-paused';
  }

  const bubbleText = showAlt && altSpeech ? altSpeech : speech;

  return (
    <div
      key={hugCount}
      className={`blue-companion ${hugCount > 0 ? 'blue-hug' : ''}`}
    >
      {bubbleText && (
        <div key={bubbleText} className="blue-speech">
          {bubbleText}
        </div>
      )}

      <img
        src={isBlinking ? '/blue-mascot-closed.png' : '/blue-mascot.png'}
        className={`blue-mascot ${className} ${moodClass} ${breathClass}`}
        alt="Blue, your little octopus buddy. Tap Blue for a hug."
        onClick={hug}
      />

      {showHeart && <span className="blue-heart">♡</span>}
    </div>
  );
}