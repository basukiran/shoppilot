import { useEffect, useRef, useState } from 'react';
import { Users, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import type { AccountUser } from '@/types';

export type TeamMembership = { count: number; joined: boolean };

export function TeamMembershipDialog({ user, membership, onUpdate, onClose, onSignIn }: {
  user: AccountUser | null;
  membership: TeamMembership | null;
  onUpdate: (value: TeamMembership) => void;
  onClose: () => void;
  onSignIn: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);

  async function join() {
    setBusy(true);
    setError('');
    try {
      const response = await apiFetch('/team/membership', { method: 'POST' });
      if (!response.ok) throw new Error(response.status === 401 ? 'Please sign in again.' : 'Registration failed. Please try again.');
      onUpdate(await response.json() as TeamMembership);
    } catch (err) { setError(err instanceof Error ? err.message : 'Registration failed.'); }
    finally { setBusy(false); }
  }

  return <div className="team-announcement-backdrop">
    <section role="dialog" aria-modal="true" aria-labelledby="team-dialog-title" className="relative w-full max-w-md rounded-3xl bg-[#fff5fb] p-6 text-[#351642] shadow-2xl sm:p-8">
      <button ref={closeRef} type="button" onClick={onClose} aria-label="Close membership" className="absolute right-4 top-4 rounded-full p-2"><X size={20} /></button>
      <Users size={32} className="text-[#9d438b]" />
      <h2 id="team-dialog-title" className="mt-3 text-2xl font-bold">Jnana Nidhi Members</h2>
      <p className="mt-2 text-sm leading-6">Join the Jnana Nidhi team for free. Your first name and join date will appear in the member directory for signed-in users.</p>
      <p className="mt-3 font-semibold">{membership ? `${membership.count} registered members` : 'Member count unavailable'}</p>
      {membership?.joined ? <p role="status" className="mt-4 rounded-xl bg-[#ead7ed] p-3 font-semibold">You are registered as a Jnana Nidhi member.</p> : (
        <button type="button" disabled={busy} onClick={user ? join : onSignIn} className="mt-4 rounded-xl bg-[#482052] px-5 py-3 font-semibold text-white disabled:opacity-50">{busy ? 'Registering…' : user ? 'Register for free' : 'Sign in to register'}</button>
      )}
      {error && <p role="alert" className="mt-3 text-sm text-red-800">{error}</p>}
    </section>
  </div>;
}
