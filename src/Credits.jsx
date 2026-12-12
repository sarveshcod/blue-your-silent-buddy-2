import './corners.css';


// Who made the app
export function CreditsFooter() {
  return (
    <footer className="credits-footer">
      <div className="credits-card">
        <p className="credits-title">Made with love by</p>
        <p className="credits-line">
          <strong>Sarvesh Sonawane</strong>: development, coding, design and ideas
        </p>
        <p className="credits-line">
          <strong>Harshita Yadav</strong>: music effects, GIFs and ideas
        </p>
        <p className="credits-line">
          <strong>Kshirin</strong>: EFT, play therapy and art therapy ideas
        </p>
        <p className="credits-line">
          <strong>Vidhi Jain</strong>: early team member and ideas
        </p>
        <p className="credits-heart">♡</p>
      </div>
    </footer>
  );
}

// Where each sound came from
const SOUND_CREDITS = {
  nature: { name: 'Gentle Nature', by: 'JorisVermeer', source: 'Pixabay' },
  piano: { name: 'Gentle Piano', by: 'AleXZavesa', source: 'Pixabay' },
  peaceful: { name: 'Peaceful Music', by: 'BombinSound', source: 'Pixabay' },
  breeze: { name: 'Gentle Breeze', by: 'BryanSantosBreton', source: 'Pixabay' },
  forest: { name: 'Forest Birds', by: 'Mixkit', source: 'Mixkit' },
  rain: { name: 'Heavy Rain', by: 'Mixkit', source: 'Mixkit' },
  birds: { name: 'Morning Birds', by: 'Mixkit', source: 'Mixkit' },
  ocean: { name: 'Ocean Waves', by: 'Mixkit', source: 'Mixkit' },
};

// Shows credits only for the sounds currently playing
export function SoundCredits({ activeIds = [] }) {
  if (activeIds.length === 0) return null;

  return (
    <div className="sound-credits">
      <p className="sound-credits-title">Sounds playing</p>
      {activeIds.map(id => {
        const item = SOUND_CREDITS[id];
        if (!item) return null;

        return (
          <p key={id} className="sound-credits-line">
            {item.name}: created by {item.by}
            {item.source === 'Pixabay' ? ' on Pixabay' : ' via Mixkit'}
          </p>
        );
      })}
    </div>
  );
}
