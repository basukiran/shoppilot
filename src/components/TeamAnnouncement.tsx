import { useEffect, useRef, useState } from 'react';
import { UserPlus, X } from 'lucide-react';

export function TeamAnnouncement({ onJoin }: { onJoin: () => void }) {
  const [visible, setVisible] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), 5000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!visible) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setVisible(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible]);

  function dismiss() { setVisible(false); }

  if (!visible) return null;
  return (
    <div className="team-announcement-backdrop">
    <aside role="dialog" aria-label="Join our team announcement" className="team-announcement">
      <svg className="team-announcement__person" viewBox="0 0 110 150" aria-hidden="true">
        <ellipse cx="55" cy="143" rx="40" ry="6" fill="#311541" opacity=".16" />
        <path d="M36 94l-4 42 15 2 9-36 8 36 15-2-5-44z" fill="#49305f" />
        <path d="M31 134l-7 8q0 5 8 5h17l1-11zm34 2 2 11h19q8-1 5-6l-13-7z" fill="#2a1739" />
        <path d="M35 56Q20 62 15 86l10 5 14-22-5 29q21 10 44 0l-4-30 11 13 9-7-17-18q-10-8-23-8z" fill="#ff7139" />
        <path d="M84 78l9 10q5 3 9-4l6-20-8-3-9 15zM15 85l-4 12q0 8 7 7l8-15z" fill="#d9946b" />
        <path d="M100 64l-2-10q0-4 3-3l3 7 2-8q3-3 4 1l-2 14z" fill="#d9946b" />
        <path d="M44 49v11q11 10 22 0V47z" fill="#cb825c" />
        <ellipse cx="55" cy="33" rx="22" ry="25" fill="#e8aa80" />
        <path d="M33 33Q24 10 43 8q13-9 27 2 15 4 8 26l-7-12q-18 8-29-4l-7 15z" fill="#302039" />
        <circle cx="47" cy="34" r="2" fill="#34213b" /><circle cx="64" cy="34" r="2" fill="#34213b" />
        <path d="M48 44q7 7 15-1" fill="none" stroke="#8f4540" strokeWidth="2" strokeLinecap="round" />
        <path d="M46 60l9 12 10-12" fill="none" stroke="#ffd1a0" strokeWidth="3" />
      </svg>
      <div className="team-announcement__content">
        <button ref={closeRef} type="button" className="team-announcement__close" onClick={dismiss} aria-label="Close announcement"><X size={18} /></button>
        <span className="team-announcement__eyebrow">Jnana Nidhi announcement</span>
        <h2>Join our team!</h2>
        <p>Team membership is free. Get in touch to learn how to join.</p>
        <button type="button" className="team-announcement__join" onClick={() => { dismiss(); onJoin(); }}><UserPlus size={16} /> Register as member</button>
      </div>
    </aside>
    </div>
  );
}
