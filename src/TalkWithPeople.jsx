import AmbientBackground from './AmbientBackground';
import { HELPLINES, THERAPIST } from '../shared/crisis.js';
import './corners.css';

export default function TalkWithPeople({ onBack }) {
  return (
    <main className="blue-app inner-screen has-ambient">
      <AmbientBackground />

      <header className="topbar">
        <div className="brand">
          <h2>Talk with people</h2>
        </div>

        <button className="back-button" onClick={onBack}>
          ← Home
        </button>
      </header>

      <section className="feature-content talk-content">
        <p className="corner-intro">
          Sometimes it helps to talk to a real person. Here are some options,
          whenever you feel ready. There is no pressure to use them.
        </p>

        <div className="talk-card">
          <p className="talk-title">Helplines (India)</p>
          {HELPLINES.map(line => (
            <p key={line.number} className="talk-line">
              <strong>{line.number}</strong> {line.name}, {line.note}
            </p>
          ))}
        </div>

        <div className="talk-card">
          <p className="talk-title">A therapist you can reach</p>
          <p className="talk-line">
            <strong>{THERAPIST.name}</strong> ({THERAPIST.practice})
          </p>
          <p className="talk-line">
            <strong>{THERAPIST.number}</strong>
          </p>
        </div>

        <p className="talk-note">
          If you are in danger right now, please call 112.
        </p>
      </section>
    </main>
  );
}