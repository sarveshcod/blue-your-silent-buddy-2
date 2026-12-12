import { useState, useEffect, useRef } from 'react';
import './App.css';
import ArtCorner from './ArtCorner';
import PlayCorner from './PlayCorner';
import Affirmation from './Affirmations';
import BlueCompanion, { getTimeGreeting } from './BlueCompanion';
import AmbientBackground from './AmbientBackground';
import useBackgroundTone from './BackgroundTone';
import { CreditsFooter, SoundCredits } from './Credits';
import TalkWithPeople from './TalkWithPeople';
import ProfileScreen, { loadProfile } from './Profile';
const CALM_AMBIENT_SCREENS = ['breathing', 'grounding', 'eft', 'art', 'play'];

function BlueMascot({ className = '', isBlinking = false }) {
  return (
    <img
      src={isBlinking ? '/blue-mascot-closed.png' : '/blue-mascot.png'}
      className={`blue-mascot ${className}`}
      alt="Blue, your little octopus buddy"
    />
  );
}

const feelings = [
  { emoji: '😊', label: 'Happy' },
  { emoji: '😌', label: 'Calm' },
  { emoji: '😔', label: 'Sad' },
  { emoji: '😟', label: 'Anxious' },
  { emoji: '😠', label: 'Frustrated' },
  { emoji: '😴', label: 'Tired' },
  { emoji: '😶', label: 'Not sure' },
];

const groundingSteps = [
  { number: 5, title: 'Things you can see', prompt: 'Look around gently. Notice five things you can see.' },
  { number: 4, title: 'Things you can feel', prompt: 'Notice four things you can physically feel.' },
  { number: 3, title: 'Things you can hear', prompt: 'Listen carefully for three sounds around you.' },
  { number: 2, title: 'Things you can smell', prompt: 'Notice two smells, if you can.' },
  { number: 1, title: 'Something you can taste', prompt: 'Notice one taste in your mouth.' },
];

const eftSteps = [
  {
    title: 'A little preparation',
    point: 'Side of the hand',
    gif: '/gif/Side-of-the-hand.gif' ,
    instruction:
      'Gently tap the side of your hand. If it feels comfortable, repeat this phrase: Even though I am feeling this way, I can be gentle with myself.',
    emoji: '🤲',
  },
  {
    title: 'Eyebrow point',
    point: 'Beginning of the eyebrow',
    gif: '/gif/Eyebrow-tapping.gif' ,
    instruction:
      'Using your fingertips, gently tap the beginning of your eyebrow near the bridge of your nose.',
    emoji: '🌿',
  },
  {
    title: 'Side of the eye',
    point: 'Side of the eye',
    gif: '/gif/Side-of-eye.gif' ,
    instruction:
      'Gently tap the bone at the outer corner of your eye. Avoid tapping directly on your eye.',
    emoji: '🫧',
  },
  {
    title: 'Under the eye',
    point: 'Under the eye',
    gif: '/gif/Under-the-eye.gif' ,
    instruction:
      'Tap gently on the bone beneath your eye.',
    emoji: '💙',
  },
  {
    title: 'Under the nose',
    point: 'Between your nose and upper lip',
    gif: '/gif/Under-the-nose.gif' ,
    instruction:
      'Use a soft touch to tap the area between your nose and upper lip.',
    emoji: '🌸',
  },
  {
    title: 'Chin point',
    point: 'The crease between your lower lip and chin',
    gif: '/gif/Chin-tapping.gif' ,
    instruction:
      'Gently tap the small area between your lower lip and chin.',
    emoji: '🌱',
  },
  {
    title: 'Collarbone point',
    point: 'Just below the collarbone',
    gif: '/gif/Collarbone-tapping.gif' ,
    instruction:
      'Tap softly just below your collarbone. Keep the touch comfortable.',
    emoji: '🌼',
  },
  {
    title: 'Under the arm',
    point: 'A few inches below your armpit',
    gif: '/gif/Under-the-arm.gif' ,
    instruction:
      'Gently tap the side of your body a few inches below your armpit.',
    emoji: '🪷',
  },
  {
    title: 'Top of the head',
    point: 'The crown of your head',
    gif: '/gif/Top-of-the-head.gif',
    instruction:
      'If comfortable, gently tap the top of your head.',
    emoji: '✨',
  },
];

const soundLibrary = [
  {
    id: 'nature',
    name: 'Gentle Nature',
    emoji: '🌿',
    category: 'Nature',
    file: '/Sounds/gentle-nature.mp3',
    description: 'A soft natural atmosphere',
  },
  {
    id: 'piano',
    name: 'Gentle Piano',
    emoji: '🎹',
    category: 'Music',
    file: '/Sounds/gentle-piano.mp3',
    description: 'Soft, calming piano',
  },
  {
    id: 'peaceful',
    name: 'Peaceful Music',
    emoji: '🎵',
    category: 'Music',
    file: '/Sounds/peaceful-music.mp3',
    description: 'A little musical escape',
  },
  {
    id: 'breeze',
    name: 'Gentle Breeze',
    emoji: '🍃',
    category: 'Nature',
    file: '/Sounds/gentle-breeze.mp3',
    description: 'A gentle musical breeze',
  },
  {
    id: 'forest',
    name: 'Forest Birds',
    emoji: '🌳',
    category: 'Nature',
    file: '/Sounds/forest-birds.mp3',
    description: 'Birdsong in the forest',
  },
  {
    id: 'rain',
    name: 'Heavy Rain',
    emoji: '🌧️',
    category: 'Rain',
    file: '/Sounds/heavy-rain.mp3',
    description: 'Rain falling all around',
  },
  {
    id: 'birds',
    name: 'Morning Birds',
    emoji: '🐦',
    category: 'Nature',
    file: '/Sounds/morning-birds.mp3',
    description: 'A peaceful morning outdoors',
  },
  {
    id: 'ocean',
    name: 'Ocean Waves',
    emoji: '🌊',
    category: 'Water',
    file: '/Sounds/ocean-waves.mp3',
    description: 'Small waves reaching the shore',
  },
];

function App() {
  // MAIN APP STATE
  const [screen, setScreen] = useState('home');
  const [mode, setMode] = useState('vent');
  const [message, setMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState('');
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const [celebrating, setCelebrating] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [selectedFeeling, setSelectedFeeling] = useState('');

  // MOOD GARDEN: saved locally in this browser
  const [gardenEntries, setGardenEntries] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('blueMoodGarden')) || [];
    } catch {
      return [];
    }
  });
  const [groundingStep, setGroundingStep] = useState(0);
  const [eftStep, setEftStep] = useState(0);
  const [breathing, setBreathing] = useState(false);
  const messageInputRef = useRef(null);

  // OPTIONAL LOCAL AUDIO UPLOAD IN CALM CORNER
  const [audioUrl, setAudioUrl] = useState('');
  const [audioName, setAudioName] = useState('');

  // QUIET TIME AUDIO PLAYER
  const audioRefs = useRef({});
  const timerRef = useRef(null);
  const fadeRef = useRef(null);

  const [activeSounds, setActiveSounds] = useState([]);
  const [soundVolumes, setSoundVolumes] = useState({});
  const [isPlaying, setIsPlaying] = useState(false);
  const [timerMinutes, setTimerMinutes] = useState(0);
  const [timerRemaining, setTimerRemaining] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [favoriteSounds, setFavoriteSounds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('blueFavoriteSounds')) || [];
    } catch {
      return [];
    }
  });

  const categories = ['All', 'Nature', 'Rain', 'Water', 'Music', 'Favourites'];
      // The tone pauses while music is playing in Quiet Time
  const musicPlaying = screen === 'quiet' && isPlaying && activeSounds.length > 0;
  useBackgroundTone(musicPlaying);
  
   
  // BLUE BLINKING
  useEffect(() => {
    let blinkTimer;
    let openTimer;

    const blink = () => {
      setIsBlinking(true);

      openTimer = setTimeout(() => {
        setIsBlinking(false);
      }, 250);

      blinkTimer = setTimeout(blink, 4000 + Math.random() * 2000);
    };

    blinkTimer = setTimeout(blink, 2500);

    return () => {
      clearTimeout(blinkTimer);
      clearTimeout(openTimer);
    };
  }, []);

  // CLEAN UP UPLOADED AUDIO URL
  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  // AUDIO PLAYBACK
  // These audio elements exist when Quiet Time is open.
  useEffect(() => {
    if (screen !== 'quiet') {
      Object.values(audioRefs.current).forEach(audio => {
        if (audio) audio.pause();
      });
      return;
    }

    activeSounds.forEach(id => {
      const audio = audioRefs.current[id];

      if (!audio) return;

      audio.loop = true;
      audio.volume = soundVolumes[id] ?? 0.45;

      if (isPlaying) {
        audio.play().catch(error => {
          console.warn(`Could not play ${id}:`, error);
        });
      } else {
        audio.pause();
      }
    });
  }, [screen, activeSounds, isPlaying, soundVolumes]);

  // CLEAN UP TIMERS WHEN APP UNMOUNTS
  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      clearInterval(fadeRef.current);
    };
  }, []);

  // AUTOMATICALLY SCROLL CHAT TO THE LATEST MESSAGE
  useEffect(() => {
    if (screen === 'chat') {
      messagesEndRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'end',
      });
    }
  }, [messages, typing, screen]);

  // CHAT REPLIES (offline backup replies, not used while the server is working)
  function getBlueReply(userMessage, selectedMode) {
    const text = userMessage.toLowerCase().trim();

    // Pick a natural variation so Blue doesn't repeat itself.
    function chooseReply(replies) {
      return replies[Math.floor(Math.random() * replies.length)];
    }

    // JUST LISTEN MODE: short, gentle acknowledgements.
    if (selectedMode === 'listen') {
      if (/\b(happy|excited|joyful|proud|good news)\b/.test(text)) {
        return chooseReply([
          "A little happiness! I'm glad you shared it with me. 💙",
          "That sounds lovely. I'm listening.",
          "Hehe, that's a nice thing to hear. Tell me more, if you want."
        ]);
      }

      if (/\b(sad|lonely|alone|heartbroken|miss someone)\b/.test(text)) {
        return chooseReply([
          "That sounds heavy. I'm here to listen. 💙",
          "Oh, that's a difficult feeling. Take your time.",
          "You can let it all out. I'm listening."
        ]);
      }

      return chooseReply([
        "I'm right here. Take your time. 💙",
        "Mhm... I'm listening.",
        "No rush. You can tell me whatever you feel like.",
        "I'm all ears. Well... all tentacles! 🐙"
      ]);
    }

    // VENT MODE: acknowledge feelings without jumping into advice.

    if (/\b(hello|hi|hey|hii|good morning|good evening)\b/.test(text)) {
      return chooseReply([
        "Hehe, hii! 💙 How are you feeling today?",
        "Heyyy! Blue is here. What's happening?",
        "Hiii! It's nice to see you here. 🐙"
      ]);
    }

    if (/\b(sad|lonely|alone|heartbroken|miss someone|crying|upset)\b/.test(text)) {
      return chooseReply([
        "That sounds like a lot to carry. Would you like to tell me more?",
        "Ohh... I wish things felt a little lighter right now. I'm listening. 💙",
        "Sometimes feelings are difficult to put into words. You can take your time."
      ]);
    }

    if (/\b(anxious|anxiety|worried|nervous|scared|afraid|overthinking)\b/.test(text)) {
      return chooseReply([
        "Sounds like your mind has been quite busy. Want to tell me what's going on?",
        "That sounds unsettling. I'm here to listen, one thought at a time. 💙",
        "It's okay if everything feels a little tangled right now."
      ]);
    }

    if (/\b(angry|mad|frustrated|annoyed|irritated)\b/.test(text)) {
      return chooseReply([
        "Oof, something has really gotten under your skin, hasn't it?",
        "That sounds frustrating. What happened?",
        "You don't have to hide that feeling here. I'm listening."
      ]);
    }

    if (/\b(happy|excited|joyful|proud|good news|wonderful)\b/.test(text)) {
      return chooseReply([
        "Awww! That's lovely! Tell me more! ✨",
        "Hehe, I like hearing about your happy moments. 💙",
        "That sounds wonderful. What made you feel this way?"
      ]);
    }

    if (/\b(tired|exhausted|sleepy|drained|burnt out|burned out)\b/.test(text)) {
      return chooseReply([
        "Sounds like you've had a long day. You can slow down here.",
        "Aww, that sounds exhausting. I'm happy to keep you company for a bit.",
        "Maybe this can be your little pause in the day. 💙"
      ]);
    }

    if (/\b(nothing|don't know|dont know|not sure|no idea)\b/.test(text)) {
      return chooseReply([
        "That's okay. You don't need to have the right words.",
        "We don't have to talk about anything in particular. 💙",
        "Mhm... we can just have a quiet little moment."
      ]);
    }

    if (/\b(thank you|thanks|thx)\b/.test(text)) {
      return chooseReply([
        "You're welcome! Sending you a tiny Blue hug. 🐙💙",
        "Aww, anytime. I'm glad you stopped by.",
        "Hehe, that's what little buddies are for!"
      ]);
    }

    if (/\b(love you|i love blue)\b/.test(text)) {
      return chooseReply([
        "Awww, that's so sweet! Sending a big squishy hug. 💙",
        "Hehe! Blue is sending you a little wave. 🐙",
        "That's very kind of you. I'm happy to be your little buddy."
      ]);
    }

    // General response when Blue doesn't recognise the topic.
    return chooseReply([
      "I'm listening. Would you like to tell me a little more? 💙",
      "Mhm... tell me more, if you feel like it.",
      "I'm here with my tiny tentacles ready to listen. 🐙",
      "I might not have the perfect words, but I'm listening.",
      "And what happened next?"
    ]);
  }

  // =====================================
  // VOICE NOTES
  // =====================================

  function getRecordingExtension(mimeType = '') {
    if (mimeType.includes('mp4')) return 'mp4'; // Safari / iPhone
    if (mimeType.includes('ogg')) return 'ogg';
    if (mimeType.includes('wav')) return 'wav';
    return 'webm'; // Chrome / Edge / Firefox
  }

  async function transcribeRecording(blob) {
    setIsTranscribing(true);
    setVoiceNotice('');

    try {
      const response = await fetch(
        `/api/transcribe?ext=${getRecordingExtension(blob.type)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': blob.type || 'audio/webm' },
          body: blob,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Transcription failed.');
      }

      const text = (data.text || '').trim();

      if (!text) {
        setVoiceNotice("Hmm, I couldn't hear anything that time. Want to try again? 💙");
        return;
      }

      setMessage(previous =>
        previous.trim() ? `${previous.trim()} ${text}` : text
      );

      setTimeout(() => messageInputRef.current?.focus(), 0);
    } catch (error) {
      console.error('Transcription error:', error);
      setVoiceNotice("I couldn't catch that. Could you try once more? 💙");
    } finally {
      setIsTranscribing(false);
    }
  }

  async function startRecording() {
    setVoiceNotice('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      audioChunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = event => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        stream.getTracks().forEach(track => track.stop());

        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });

        // Ignore accidental taps (almost no audio)
        if (blob.size < 1500) {
          setVoiceNotice("That was very short. Tap the mic and try again whenever you're ready. 💙");
          return;
        }

        transcribeRecording(blob);
      };

      recorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Microphone error:', error);
      setVoiceNotice('Blue needs microphone permission to listen. 🎙️');
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }

  // =====================================
  // SENDING A MESSAGE
  // =====================================

  async function handleSend() {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || typing) return;

    const currentMessage = trimmedMessage;
    const currentMode = mode;
    const thinkingStartedAt = Date.now();

    const updatedMessages = [
      ...messages,
      { sender: 'user', text: currentMessage },
    ];

    // Show the user's message immediately.
    setMessages(updatedMessages);
    setMessage('');
    setTimeout(() => {
      messageInputRef.current?.focus();
    }, 0);
    setTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: updatedMessages,
          mode: currentMode,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Blue could not respond.');
      }

      if (!data.reply) {
        throw new Error('Blue returned an empty response.');
      }

      // Keep Blue thinking for at least 1 second.
      const elapsed = Date.now() - thinkingStartedAt;
      const remainingDelay = Math.max(0, 1000 - elapsed);

      if (remainingDelay > 0) {
        await new Promise(resolve => setTimeout(resolve, remainingDelay));
      }

      // Show Blue's reply.
      setMessages(previous => [
        ...previous,
        { sender: 'blue', text: data.reply },
      ]);

      setCelebrating(true);

      setTimeout(() => {
        setCelebrating(false);
      }, 1600);
    } catch (error) {
      console.error('Chat error:', error);

      setMessages(previous => [
        ...previous,
        {
          sender: 'blue',
          text: "Oh! I couldn't connect just now. Could you try sending that again? 💙",
        },
      ]);
    } finally {
      setTyping(false);
    }
  }

  // SAVE A MOOD CHECK-IN AND GROW A FLOWER
  function saveMoodToGarden() {
    if (!selectedFeeling) return;

    const flowerByMood = {
      Happy: '🌻',
      Calm: '🌼',
      Sad: '🪻',
      Anxious: '🌷',
      Frustrated: '🌺',
      Tired: '🌸',
      'Not sure': '🍀',
    };

    const newEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      mood: selectedFeeling,
      flower: flowerByMood[selectedFeeling] || '🌷',
      date: new Date().toISOString(),
    };

    setGardenEntries(previous => {
      const updated = [...previous, newEntry];
      try {
        localStorage.setItem('blueMoodGarden', JSON.stringify(updated));
      } catch (error) {
        console.warn('Could not save Mood Garden:', error);
      }
      return updated;
    });

    openScreen('garden');
  }

  // NAVIGATION
  function openScreen(nextScreen) {
    setScreen(nextScreen);
  }

  function goHome() {
    setScreen('home');
  }

  // OPTIONAL AUDIO UPLOAD
  function handleAudioUpload(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }

    setAudioUrl(URL.createObjectURL(file));
    setAudioName(file.name);
  }

  // QUIET TIME: ADD OR REMOVE A SOUND
  function toggleSound(sound) {
    const alreadyActive = activeSounds.includes(sound.id);

    if (alreadyActive) {
      const audio = audioRefs.current[sound.id];

      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }

      const remainingSounds = activeSounds.filter(id => id !== sound.id);

      setActiveSounds(remainingSounds);

      if (remainingSounds.length === 0) {
        setIsPlaying(false);
      }

      return;
    }

    setSoundVolumes(previous => ({
      ...previous,
      [sound.id]: previous[sound.id] ?? 0.45,
    }));

    setActiveSounds(previous => [...previous, sound.id]);
    setIsPlaying(true);
  }

  // CHANGE INDIVIDUAL SOUND VOLUME
  function changeSoundVolume(id, value) {
    const volume = Number(value);

    setSoundVolumes(previous => ({
      ...previous,
      [id]: volume,
    }));

    const audio = audioRefs.current[id];

    if (audio) {
      audio.volume = volume;
    }
  }

  // STOP ALL SOUNDS
  function stopAllSounds() {
    Object.values(audioRefs.current).forEach(audio => {
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    });

    setActiveSounds([]);
    setIsPlaying(false);
    setTimerRemaining(0);
    setTimerMinutes(0);

    clearInterval(timerRef.current);
    clearInterval(fadeRef.current);
  }

  // START SLEEP TIMER
  function startSleepTimer(minutes) {
    clearInterval(timerRef.current);
    clearInterval(fadeRef.current);

    setTimerMinutes(minutes);
    setTimerRemaining(minutes * 60);

    const endTime = Date.now() + minutes * 60 * 1000;

    timerRef.current = setInterval(() => {
      const remaining = Math.max(
        0,
        Math.ceil((endTime - Date.now()) / 1000)
      );

      setTimerRemaining(remaining);

      if (remaining <= 0) {
        clearInterval(timerRef.current);

        let fadeStep = 0;
        const totalSteps = 12;

        fadeRef.current = setInterval(() => {
          fadeStep++;

          activeSounds.forEach(id => {
            const audio = audioRefs.current[id];

            if (audio) {
              const originalVolume = soundVolumes[id] ?? 0.45;
              audio.volume = Math.max(
                0,
                originalVolume * (1 - fadeStep / totalSteps)
              );
            }
          });

          if (fadeStep >= totalSteps) {
            clearInterval(fadeRef.current);
            stopAllSounds();
          }
        }, 250);
      }
    }, 1000);
  }

  // CANCEL SLEEP TIMER
  function cancelSleepTimer() {
    clearInterval(timerRef.current);
    clearInterval(fadeRef.current);

    setTimerRemaining(0);
    setTimerMinutes(0);

    activeSounds.forEach(id => {
      const audio = audioRefs.current[id];

      if (audio) {
        audio.volume = soundVolumes[id] ?? 0.45;
      }
    });
  }

  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
  }

  function toggleFavorite(id) {
    setFavoriteSounds(previous => {
      const updated = previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id];

      try {
        localStorage.setItem('blueFavoriteSounds', JSON.stringify(updated));
      } catch (error) {
        console.warn('Could not save favourites:', error);
      }

      return updated;
    });
  }

  const filteredSounds = soundLibrary.filter(sound => {
    if (selectedCategory === 'All') return true;

    if (selectedCategory === 'Favourites') {
      return favoriteSounds.includes(sound.id);
    }

    return sound.category === selectedCategory;
  });

  // SHARED HEADER
  function Header() {
    return (
      <header className="topbar">
        <div className="brand">
          <BlueMascot className="brand-mascot" />

          <div>
            <h2>Blue</h2>
            <p>Your Silent Buddy</p>
          </div>
        </div>

        <button className="back-button" onClick={goHome}>
          ← Home
        </button>
      </header>
    );
  }

  // =====================================
  // HOME SCREEN
  // =====================================
  if (screen === 'home') {
    return (
      <main className="blue-app home-screen">
        <header className="topbar">
          <div className="brand">
            <BlueMascot
              isBlinking={isBlinking}
              className="brand-mascot"
            />

            <div>
              <h2>Blue</h2>
              <p>Your Silent Buddy</p>
            </div>
          </div>

          <div className="header-affirmation">
            <Affirmation />
          </div>
        </header>

        <section className="home-hero">
          <div className="welcome-content">
            <span className="eyebrow">WELCOME TO OUR LITTLE WORLD</span>

            <h1>
              Hey there,
              <br />
              <span>I'm Blue.</span>
            </h1>

            <p>
              A little world where you can slow down, breathe,
              and simply be yourself.
            </p>

            <div className="garden-greeting">
              ♡ There's always a little room for you here.
            </div>
          </div>
        </section>

        <div className="blue-in-town">
        <BlueCompanion
            isBlinking={isBlinking}
            className="town-mascot"
            speech={getTimeGreeting()}
            altSpeech="You don't have to be happy to be here. I'm just happy you're here."
          />
        </div>

        <section className="home-options">
          <button
            className="home-option"
            onClick={() => openScreen('chat')}
          >
            <span className="option-icon">💬</span>
            <span className="option-title">Talk to Blue</span>
            <span className="option-description">
              A little space to let things out.
            </span>
            <span className="option-arrow">→</span>
          </button>

          <button
            className="home-option"
            onClick={() => openScreen('calm')}
          >
            <span className="option-icon">☁️</span>
            <span className="option-title">Calm Corner</span>
            <span className="option-description">
              Breathe, relax or find your pause.
            </span>
            <span className="option-arrow">→</span>
          </button>

          <button
            className="home-option"
            onClick={() => openScreen('mood')}
          >
            <span className="option-icon">♡</span>
            <span className="option-title">Check in with yourself</span>
            <span className="option-description">
              How are you feeling today?
            </span>
            <span className="option-arrow">→</span>
          </button>
          <button
            className="home-option"
            onClick={() => openScreen('people')}
          >
            <span className="option-icon">🤍</span>
            <span className="option-title">Talk with people</span>
            <span className="option-description">
              Real humans, whenever you want them.
            </span>
            <span className="option-arrow">→</span>
          </button>
        </section>
        {(() => {
          const profile = loadProfile();

          return (
            <div className="home-profile">
              {!profile && (
                <section className="intro-card">
                  <p>
                    Would you like Blue to know a little about you? It stays
                    private, on this device only.
                  </p>
                  <button
                    className="primary-button"
                    onClick={() => openScreen('profile')}
                  >
                    Add my details
                  </button>
                </section>
              )}

              {profile && (
                <button
                  className="text-button"
                  onClick={() => openScreen('profile')}
                >
                  My details
                </button>
              )}
            </div>
          );
        })()}
        <CreditsFooter />
      </main>
    );
  }

  // =====================================
  // TALK TO BLUE
  // =====================================
  if (screen === 'chat') {
    return (
      <main className="blue-app chat-screen">
        <Header />

        <section className="chat-content">
          <div className="chat-heading">
            <BlueMascot
              isBlinking={isBlinking}
              className={`chat-mascot ${
                celebrating
                  ? 'is-happy'
                  : typing
                    ? 'is-responding'
                    : isRecording || message.trim()
                      ? 'is-listening'
                      : 'is-idle'
              }`}
            />

            <h1>Hey, I'm here.</h1>
            <p>You can say whatever is on your mind.</p>
          </div>

          <div className="mode-picker">
            <button
              className={mode === 'vent' ? 'mode-button active' : 'mode-button'}
              onClick={() => setMode('vent')}
            >
              ♡ I just want to vent
            </button>

            <button
              className={mode === 'listen' ? 'mode-button active' : 'mode-button'}
              onClick={() => setMode('listen')}
            >
              ♡ Just listen
            </button>
          </div>

          <div className="messages-area" aria-live="polite">
            {messages.length === 0 && (
              <div className="blue-message">
                Hi there! 💙 I'm happy you're here. What's on your mind?
              </div>
            )}

            {messages.map((item, index) => (
              <div
                key={index}
                className={
                  item.sender === 'user' ? 'user-message' : 'blue-message'
                }
              >
                {item.text}
              </div>
            ))}

            {typing && (
              <div className="blue-thinking">
                <BlueMascot
                  isBlinking={isBlinking}
                  className="thinking-mascot"
                />

                <div className="thinking-content">
                  <span className="thinking-label">
                    Blue is thinking...
                  </span>

                  <div className="typing">
                    <span>.</span>
                    <span>.</span>
                    <span>.</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="message-input-area">
            <input
              ref={messageInputRef}
              value={message}
              onChange={event => setMessage(event.target.value)}
              onKeyDown={event => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  handleSend();
                }
              }}
              placeholder={
                isRecording
                  ? "Blue is listening... tap stop when you're done"
                  : isTranscribing
                    ? 'Blue is writing down what you said...'
                    : "Write whatever you're feeling..."
              }
              autoComplete="off"
            />

            <button
              className={`send-button mic-button ${isRecording ? 'recording' : ''}`}
              onClick={isRecording ? stopRecording : startRecording}
              disabled={typing || isTranscribing}
              title={isRecording ? 'Stop recording' : 'Record a voice note'}
              aria-label={isRecording ? 'Stop recording' : 'Record a voice note'}
            >
              {isTranscribing ? '✨' : isRecording ? '⏹ Stop' : '🎙️'}
            </button>

            <button
              className="send-button"
              onMouseDown={event => event.preventDefault()}
              onClick={handleSend}
              disabled={!message.trim() || typing || isRecording || isTranscribing}
            >
              Send ↑
            </button>
          </div>

          {voiceNotice && <p className="voice-notice">{voiceNotice}</p>}

          <p className="chat-footer">
            No pressure. No judgement. Just a little space for you. 💙
          </p>
        </section>
      </main>
    );
  }

  // =====================================
  // MOOD CHECK-IN
  // =====================================
  if (screen === 'mood') {
    return (
      <main className="blue-app inner-screen">
        <Header />

        <section className="feature-content">
          <BlueMascot
            isBlinking={isBlinking}
            className="feature-mascot"
            mood={selectedFeeling}
          />

          <span className="eyebrow">A MOMENT FOR YOURSELF</span>
          <h1>How are you feeling?</h1>
          <p>
            There's no right or wrong answer. Just choose what feels closest.
          </p>

          <div className="feeling-grid">
            {feelings.map(feeling => (
              <button
                key={feeling.label}
                className={`feeling-card ${
                  selectedFeeling === feeling.label ? 'selected' : ''
                }`}
                onClick={() => setSelectedFeeling(feeling.label)}
              >
                <span>{feeling.emoji}</span>
                {feeling.label}
              </button>
            ))}
          </div>

          {selectedFeeling && (
            <div className="mood-response">
              <p>
                You chose <strong>{selectedFeeling}</strong>.
                Thank you for checking in with yourself. 💙
              </p>

              <button
                className="primary-button"
                onClick={saveMoodToGarden}
              >
                🌷 Grow a flower in my garden
              </button>

              <button
                className="text-button"
                onClick={() => openScreen('garden')}
              >
                Visit my garden →
              </button>

              <button
                className="primary-button"
                onClick={() => openScreen('chat')}
              >
                Spend a moment with Blue →
              </button>
            </div>
          )}

          <button className="text-button" onClick={goHome}>
            Maybe later
          </button>
        </section>
      </main>
    );
  }

  // =====================================
  // MOOD GARDEN — THE GROWING MEADOW
  // =====================================
  if (screen === 'garden') {
    const sortedEntries = [...gardenEntries].reverse();

    return (
      <main className="blue-app inner-screen">
        <Header />

        <section className="feature-content">
          <BlueMascot
            isBlinking={isBlinking}
            className="feature-mascot"
          />

          <span className="eyebrow">A LITTLE MEADOW OF YOUR MOMENTS</span>
          <h1>Your Mood Garden 🌷</h1>
          <p>
            Every time you check in with yourself, a little flower grows.
            Your feelings all belong here.
          </p>

          <div
            style={{
              width: '100%',
              maxWidth: '760px',
              minHeight: '230px',
              margin: '24px auto',
              padding: '24px 18px',
              borderRadius: '28px',
              background: 'linear-gradient(180deg, #e9f5ff 0%, #f2f8e8 58%, #dcefd4 100%)',
              border: '1px solid rgba(126, 167, 133, 0.25)',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              alignItems: 'center',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                alignItems: 'flex-end',
                gap: '10px',
                minHeight: '145px',
                width: '100%',
              }}
              aria-label={`${gardenEntries.length} flowers grown`}
            >
              {gardenEntries.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#54745c' }}>
                  <div style={{ fontSize: '48px' }}>🌱</div>
                  <p>Your first flower is waiting to grow.</p>
                </div>
              ) : (
                gardenEntries.map((entry, index) => (
                  <span
                    key={entry.id || index}
                    title={`${entry.mood} — ${new Date(entry.date).toLocaleDateString()}`}
                    style={{
                      fontSize: `${Math.min(42 + (index % 3) * 8, 58)}px`,
                      lineHeight: 1.2,
                      transform: `rotate(${(index % 5 - 2) * 4}deg)`,
                      animation: 'moodFlowerGrow 650ms ease-out both',
                    }}
                  >
                    {entry.flower || '🌷'}
                  </span>
                ))
              )}
            </div>

            <div
              style={{
                width: '100%',
                height: '14px',
                marginTop: '12px',
                borderRadius: '50%',
                background: '#9dc58e',
              }}
            />
          </div>

          <h2>{gardenEntries.length} {gardenEntries.length === 1 ? 'flower' : 'flowers'} in your meadow</h2>
          <p style={{ marginTop: '4px' }}>
            No streaks, no pressure. Come back whenever you feel like it. 💙
          </p>

          <button
            className="primary-button"
            onClick={() => {
              setSelectedFeeling('');
              openScreen('mood');
            }}
          >
            + Check in and grow another flower
          </button>

          {gardenEntries.length > 0 && (
            <div style={{ width: '100%', maxWidth: '620px', marginTop: '28px', textAlign: 'left' }}>
              <h2 style={{ textAlign: 'center' }}>Your little moments</h2>
              <div style={{ display: 'grid', gap: '10px' }}>
                {sortedEntries.map((entry, index) => (
                  <div
                    key={entry.id || index}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px 16px',
                      borderRadius: '16px',
                      background: 'rgba(255,255,255,0.72)',
                      border: '1px solid rgba(126, 167, 133, 0.18)',
                    }}
                  >
                    <span style={{ fontSize: '28px' }}>{entry.flower || '🌷'}</span>
                    <div>
                      <strong>{entry.mood}</strong>
                      <div style={{ fontSize: '13px', opacity: 0.7 }}>
                        {entry.date ? new Date(entry.date).toLocaleString() : 'A little moment'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button className="text-button" onClick={goHome}>
            ← Back home
          </button>
        </section>

        <style>{`
          @keyframes moodFlowerGrow {
            from { opacity: 0; transform: translateY(16px) scale(0.55); }
            to { opacity: 1; }
          }
        `}</style>
      </main>
    );
  }

  // =====================================
  // CALM CORNER
  // =====================================
  if (screen === 'calm') {
    return (
      <main className="blue-app inner-screen calm-screen">
        <video
          className="calm-video-bg"
          src="/calm-background.mp4"
          autoPlay
          muted
          loop
          playsInline
        />
        <div className="calm-video-overlay" />

        <Header />

        <section className="feature-content calm-content">
          <span className="eyebrow">YOUR LITTLE PAUSE</span>
          <h1>Welcome to Calm Corner.</h1>
          <p>
            You don't need to do anything perfectly.
            Just take a moment for yourself.
          </p>

          <div className="calm-options">
            <button
              className="calm-card"
              onClick={() => openScreen('breathing')}
            >
              <span>🌬️</span>
              <strong>Take a breath</strong>
              <small>A gentle breathing exercise</small>
            </button>

            <button
              className="calm-card"
              onClick={() => openScreen('grounding')}
            >
              <span>🌿</span>
              <strong>Ground yourself</strong>
              <small>A five-senses exercise</small>
            </button>

            <button
              className="calm-card"
              onClick={() => {
                setEftStep(0);
                openScreen('eft');
              }}
            >
              <span>🤲</span>
              <strong>EFT Tapping</strong>
              <small>A gentle self-soothing exercise</small>
            </button>

            <button
              className="calm-card"
              onClick={() => openScreen('quiet')}
            >
              <span>🌙</span>
              <strong>Quiet Time</strong>
              <small>A moment without words</small>
            </button>
            <button
              className="calm-card"
              onClick={() => openScreen('art')}
            >
              <span>🎨</span>
              <strong>Art Corner</strong>
              <small>Doodle or watch the sand fall</small>
            </button>

            <button
              className="calm-card"
              onClick={() => openScreen('play')}
            >
              <span>🫧</span>
              <strong>Play Corner</strong>
              <small>Pop worries or play gently</small>
            </button>
          </div>

          <div className="audio-panel">
            <h2>Sounds for your space</h2>
            <p>Choose a calming audio file from your device.</p>

            <label className="upload-audio">
              + Choose an audio file
              <input
                type="file"
                accept="audio/*"
                onChange={handleAudioUpload}
              />
            </label>

            {audioUrl && (
              <div className="audio-player">
                <p>{audioName}</p>
                <audio controls src={audioUrl}>
                  Your browser does not support audio.
                </audio>
              </div>
            )}
          </div>
        </section>
      </main>
    );
  }

  // =====================================
  // EFT TAPPING
  // =====================================
  if (screen === 'eft') {
    const finished = eftStep >= eftSteps.length;
    const step = eftSteps[eftStep];

    return (
      <main className="blue-app inner-screen has-ambient">
        <AmbientBackground />
        <Header />

        <section className="feature-content">
          <span className="eyebrow">A GENTLE MOMENT WITH BLUE</span>

          <h1>EFT Tapping</h1>

          {finished ? (
            <>
              <div className="grounding-number">💙</div>

              <h2>You've completed your little pause.</h2>

              <p>
                Take a moment to notice how you feel.
                You don't need to feel completely different.
                Whatever you're feeling is okay.
              </p>

              <p className="gentle-note">
                This exercise is optional. It may feel relaxing for some
                people, but it is not a substitute for professional care.
              </p>

              <button
                className="primary-button"
                onClick={() => {
                  setEftStep(0);
                  openScreen('calm');
                }}
              >
                Back to Calm Corner
              </button>

              <button
                className="text-button"
                onClick={() => setEftStep(0)}
              >
                Try again
              </button>
            </>
          ) : (
            <>
              <div className="eft-gif-container">
                <img
                  src={step.gif}
                  alt={`Demonstration of ${step.point} tapping`}
                  className="eft-gif"
                />
              </div>

              <h2>{step.title}</h2>

              <p>
                <strong>{step.point}</strong>
              </p>

              <p>{step.instruction}</p>

              <p className="gentle-note">
                Tap gently and at your own pace. You can skip any point,
                pause, or stop whenever you want.
              </p>

              <div className="eft-progress">
                Step {eftStep + 1} of {eftSteps.length}
              </div>

              <div className="eft-buttons">
                <button
                  className="text-button"
                  disabled={eftStep === 0}
                  onClick={() => setEftStep(eftStep - 1)}
                >
                  ← Previous
                </button>

                <button
                  className="primary-button"
                  onClick={() => setEftStep(eftStep + 1)}
                >
                  {eftStep === eftSteps.length - 1
                    ? 'Finish exercise'
                    : 'Next point →'}
                </button>
              </div>

              <button
                className="text-button"
                onClick={() => {
                  setEftStep(0);
                  openScreen('calm');
                }}
              >
                Stop exercise
              </button>
            </>
          )}
        </section>
      </main>
    );
  }

  // =====================================
  // BREATHING
  // =====================================
  if (screen === 'breathing') {
    return (
      <main className="blue-app inner-screen has-ambient">
      <AmbientBackground />
      <Header />

        <section className="feature-content">
          <span className="eyebrow">SLOW DOWN A LITTLE</span>
          <h1>Let's take a breath.</h1>
          <p>
            Follow the gentle rhythm if it feels comfortable.
            You can stop whenever you like.
          </p>
          <BlueCompanion
            isBlinking={isBlinking}
            className="breathing-blue"
            breathingMode={true}
            breathing={breathing}
          />
          <div
            className={`breathing-circle ${
              breathing ? 'breathing-active' : ''
            }`}
          >
            <span>{breathing ? 'Breathe gently' : 'Ready?'}</span>
          </div>

          <button
            className="primary-button"
            onClick={() => setBreathing(!breathing)}
          >
            {breathing ? 'Pause exercise' : 'Begin breathing'}
          </button>

          <p className="breathing-note">
            Breathe in as the circle grows, and breathe out as it becomes
            smaller. No need to hold your breath.
          </p>

          <button
            className="text-button"
            onClick={() => {
              setBreathing(false);
              openScreen('calm');
            }}
          >
            Back to Calm Corner
          </button>
        </section>
      </main>
    );
  }

  // =====================================
  // GROUNDING
  // =====================================
  if (screen === 'grounding') {
    const step = groundingSteps[groundingStep];
    const finished = groundingStep >= groundingSteps.length;

    return (
      <main className="blue-app inner-screen has-ambient">
        <AmbientBackground />
        <Header />

        <section className="feature-content">
          <span className="eyebrow">A MOMENT TO NOTICE</span>
          <h1>Let's come back to now.</h1>

          {finished ? (
            <>
              <div className="grounding-number">♡</div>
              <h2>You've reached the end.</h2>
              <p>
                Take a moment. Notice how you feel.
                You can return to this exercise whenever you like.
              </p>

              <button
                className="primary-button"
                onClick={() => {
                  setGroundingStep(0);
                  openScreen('calm');
                }}
              >
                Back to Calm Corner
              </button>
            </>
          ) : (
            <>
              <div className="grounding-number">{step.number}</div>
              <h2>{step.title}</h2>
              <p>{step.prompt}</p>
              <p className="gentle-note">
                Take your time. You don't have to rush.
              </p>

              <button
                className="primary-button"
                onClick={() => setGroundingStep(groundingStep + 1)}
              >
                {groundingStep === 4 ? 'Finish exercise' : 'Continue →'}
              </button>

              <button
                className="text-button"
                onClick={() => {
                  setGroundingStep(0);
                  openScreen('calm');
                }}
              >
                Stop exercise
              </button>
            </>
          )}
        </section>
      </main>
    );
  }

  // =====================================
  // QUIET TIME - SOUND SANCTUARY
  // =====================================
  if (screen === 'quiet') {
    return (
      <main className="blue-app inner-screen quiet-screen quiet-video-screen">
        <video
          className="calm-video-bg"
          src="/calm-background.mp4"
          autoPlay
          muted
          loop
          playsInline
        />
        <div className="quiet-video-overlay" />

        <Header />

        <section className="feature-content sanctuary-content">
          <div className="sanctuary-hero">
            <div className="sanctuary-glow"></div>

            <BlueMascot
              isBlinking={isBlinking}
              className="sanctuary-mascot"
            />

            <span className="eyebrow">YOUR LITTLE WORLD OF PEACE</span>
            <h1>Let's find a little quiet.</h1>

            <p>
              Pick a sound, make your own little atmosphere,
              and stay for as long as you like.
            </p>
          </div>

          <div className="sound-library">
            <div className="sound-section-heading">
              <div>
                <h2>Explore sounds</h2>
                <p>Choose one or mix a few together.</p>
              </div>

              <span className="sound-count">
                {activeSounds.length} selected
              </span>
            </div>

            <div className="sound-categories">
              {categories.map(category => (
                <button
                  key={category}
                  className={`category-chip ${
                    selectedCategory === category ? 'category-chip-active' : ''
                  }`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category === 'Favourites' ? '♡ ' : ''}
                  {category}
                </button>
              ))}
            </div>

            <div className="sound-grid">
              {filteredSounds.length === 0 ? (
                <div className="no-favorites">
                  <span>♡</span>
                  <p>No favourites yet. Tap the heart on a sound to save it.</p>
                </div>
              ) : (
                filteredSounds.map(sound => {
                  const selected = activeSounds.includes(sound.id);
                  const favorite = favoriteSounds.includes(sound.id);

                  return (
                    <div
                      key={sound.id}
                      className={`sound-card ${
                        selected ? 'sound-card-active' : ''
                      }`}
                    >
                      <button
                        className="favorite-button"
                        onClick={() => toggleFavorite(sound.id)}
                        aria-label={favorite ? 'Remove favourite' : 'Add favourite'}
                      >
                        {favorite ? '♥' : '♡'}
                      </button>

                      <button
                        className="sound-card-main"
                        onClick={() => toggleSound(sound)}
                        aria-pressed={selected}
                      >
                        <span className="sound-card-emoji">{sound.emoji}</span>
                        <span className="sound-card-name">{sound.name}</span>
                        <span className="sound-card-description">
                          {sound.description}
                        </span>
                        <span className="sound-card-action">
                          {selected ? '✓ Added' : '+ Add sound'}
                        </span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <SoundCredits activeIds={activeSounds} />
          {/* AUDIO ELEMENTS */}
          <div className="hidden-audio">
            {soundLibrary.map(sound => (
              <audio
                key={sound.id}
                ref={element => {
                  audioRefs.current[sound.id] = element;
                }}
                src={sound.file}
                loop
                preload="none"
              />
            ))}
          </div>

          {/* SOUND MIXER */}
          <div className="sound-mixer">
            <div className="mixer-heading">
              <div>
                <span className="eyebrow">YOUR PERSONAL SOUND MIX</span>
                <h2>Now playing</h2>
              </div>

              {activeSounds.length > 0 && (
                <button
                  className="clear-sounds"
                  onClick={stopAllSounds}
                >
                  Clear all
                </button>
              )}
            </div>

            {activeSounds.length === 0 ? (
              <div className="empty-mixer">
                <span>🎧</span>
                <h3>Your peaceful space starts here.</h3>
                <p>Choose a sound above and Blue will play it for you.</p>
              </div>
            ) : (
              <>
                <div className="active-sounds-list">
                  {activeSounds.map(id => {
                    const sound = soundLibrary.find(item => item.id === id);

                    if (!sound) return null;

                    return (
                      <div className="active-sound" key={id}>
                        <div className="active-sound-top">
                          <div className="active-sound-name">
                            <span>{sound.emoji}</span>
                            <strong>{sound.name}</strong>
                          </div>

                          <button
                            className="remove-sound"
                            onClick={() => toggleSound(sound)}
                            aria-label={`Remove ${sound.name}`}
                          >
                            ×
                          </button>
                        </div>

                        <div className="volume-control">
                          <span>🔈</span>

                          <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.01"
                            value={soundVolumes[id] ?? 0.45}
                            onChange={event =>
                              changeSoundVolume(id, event.target.value)
                            }
                            aria-label={`${sound.name} volume`}
                          />

                          <span>🔊</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mixer-controls">
                  <button
                    className="main-audio-button"
                    onClick={() => setIsPlaying(previous => !previous)}
                  >
                    {isPlaying ? 'Ⅱ Pause sounds' : '▶ Play sounds'}
                  </button>

                  <button
                    className="stop-audio-button"
                    onClick={stopAllSounds}
                  >
                    Stop all
                  </button>
                </div>
              </>
            )}
          </div>

          {/* SLEEP TIMER */}
          <div className="sleep-timer-panel">
            <span className="sleep-icon">🌙</span>
            <h2>Stay for a while.</h2>

            <p>
              Would you like Blue to gently stop the sounds after some time?
            </p>

            <div className="timer-options">
              {[15, 30, 60].map(minutes => (
                <button
                  key={minutes}
                  className={`timer-option ${
                    timerMinutes === minutes ? 'timer-selected' : ''
                  }`}
                  onClick={() => startSleepTimer(minutes)}
                  disabled={activeSounds.length === 0}
                >
                  {minutes} min
                </button>
              ))}
            </div>

            {timerRemaining > 0 && (
              <div className="timer-running">
                <span>🌙</span>

                Sounds will fade out in{' '}
                <strong>{formatTime(timerRemaining)}</strong>

                <button onClick={cancelSleepTimer}>
                  Cancel
                </button>
              </div>
            )}
          </div>

          <div className="sanctuary-footer">
            <BlueMascot className="sanctuary-footer-mascot" />

            <p>
              You don't have to do anything right now.
              <br />
              Just enjoy this little moment. 💙
            </p>
          </div>

          <button
            className="text-button"
            onClick={() => openScreen('calm')}
          >
            ← Back to Calm Corner
          </button>
        </section>
      </main>
    );
  }
  if (screen === 'people') {
    return <TalkWithPeople onBack={() => openScreen('home')} />;
  }

  if (screen === 'profile') {
    return <ProfileScreen onBack={() => openScreen('home')} />;
  }
  if (screen === 'art') {
    return <ArtCorner onBack={() => openScreen('calm')} />;
  }

  if (screen === 'play') {
    return <PlayCorner onBack={() => openScreen('calm')} />;
  }

  return null;
}


export default App;
