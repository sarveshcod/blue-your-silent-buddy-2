import { useState } from 'react';
import AmbientBackground from './AmbientBackground';
import './corners.css';

// Saved only in this browser on this device. Nothing is sent to a server.
const KEY = 'blueProfile';

export function loadProfile() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}

function writeProfile(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (error) {
    console.warn('Could not save details on this device:', error);
  }
}

export default function ProfileScreen({ onBack }) {
  const saved = loadProfile() || {};

  const [form, setForm] = useState({
    name: saved.name || '',
    email: saved.email || '',
    age: saved.age || '',
    emergencyName: saved.emergencyName || '',
    emergencyPhone: saved.emergencyPhone || '',
  });

  function update(field) {
    return event => setForm(current => ({ ...current, [field]: event.target.value }));
  }

  function save() {
    writeProfile(form);
    onBack();
  }

  function notNow() {
    // Only remember "skipped" if nothing was saved before
    if (!loadProfile()) {
      writeProfile({ skipped: true });
    }
    onBack();
  }

  return (
    <main className="blue-app inner-screen has-ambient">
      <AmbientBackground />

      <header className="topbar">
        <div className="brand">
          <h2>My details</h2>
        </div>

        <button className="back-button" onClick={onBack}>
          ← Home
        </button>
      </header>

      <section className="feature-content profile-content">
        <p className="corner-intro">
          These details are optional and stay only on this device. They are
          never sent anywhere, and you can change or clear them at any time.
        </p>

        <div className="profile-form">
          <label className="profile-field">
            Name
            <input value={form.name} onChange={update('name')} placeholder="What should Blue call you?" />
          </label>

          <label className="profile-field">
            Email
            <input type="email" value={form.email} onChange={update('email')} placeholder="you@example.com" />
          </label>

          <label className="profile-field">
            Age
            <input type="number" min="1" max="120" value={form.age} onChange={update('age')} />
          </label>

          <label className="profile-field">
            Emergency contact name
            <input value={form.emergencyName} onChange={update('emergencyName')} />
          </label>

          <label className="profile-field">
            Emergency contact number
            <input type="tel" value={form.emergencyPhone} onChange={update('emergencyPhone')} />
          </label>
        </div>

        <div className="tool-row">
          <button className="primary-button" onClick={save}>
            Save on this device
          </button>

          <button className="text-button" onClick={notNow}>
            Not now
          </button>
        </div>

        <button
          className="text-button"
          onClick={() => {
            writeProfile({ skipped: true });
            setForm({ name: '', email: '', age: '', emergencyName: '', emergencyPhone: '' });
            onBack();
          }}
        >
          Clear my details
        </button>
      </section>
    </main>
  );
}