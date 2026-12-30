import { useEffect, useState } from 'react';
import { UserRound, Users } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useLanguage } from '@/lib/language';
import type { AccountUser } from '@/types';

type Member = { name: string; joined_at: string };

export function MembersView({ user, onSignIn, onJoin }: {
  user: AccountUser | null;
  onSignIn: () => void;
  onJoin: () => void;
}) {
  const { t, language } = useLanguage();
  const [members, setMembers] = useState<Member[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoading(true);
    setError('');
    apiFetch(`/team/members?offset=${offset}&limit=50`).then(async (response) => {
      if (!response.ok) throw new Error('Unable to load members. Please sign in again or refresh.');
      const data = await response.json() as { members: Member[]; total: number };
      if (active) {
        setMembers((current) => offset === 0 ? data.members : [...current, ...data.members]);
        setTotal(data.total);
      }
    }).catch((err: unknown) => { if (active) setError(err instanceof Error ? err.message : 'Unable to load members.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user?.id, offset]);

  function joinedDate(value: string) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(language === 'kn' ? 'kn-IN' : language === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  return <section className="bv-cosmic-page mx-auto max-w-6xl space-y-6 rounded-3xl p-4 sm:p-8">
    <header className="rounded-3xl bg-gradient-to-r from-[#351444] to-[#733a68] p-6 text-white sm:p-9">
      <Users className="h-8 w-8 text-[#ff9b58]" />
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{t('Jnana Nidhi Members')}</h1>
      <p className="mt-2 text-sm text-white/90">{t('Meet the registered members of the Jnana Nidhi team.')}</p>
      {user && <p className="mt-3 font-semibold">{total} {t('registered members')}</p>}
    </header>
    <div className="rounded-3xl bg-white p-5 text-[#30203b] shadow-sm sm:p-7">
      {!user ? <><p>{t('Sign in to view the member directory.')}</p><button type="button" onClick={onSignIn} className="mt-4 rounded-xl bg-[#482052] px-5 py-3 font-semibold text-white">{t('Sign in')}</button></> : <>
        <button type="button" onClick={onJoin} className="mb-5 rounded-xl bg-[#482052] px-5 py-3 font-semibold text-white">{t('Register as member')}</button>
        {error && <p role="alert" className="mb-4 text-red-800">{error}</p>}
        {!loading && !error && members.length === 0 && <p className="text-[#694976]">{t('No members have registered yet.')}</p>}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{members.map((member, index) => <article key={`${member.joined_at}-${index}`} className="flex items-center gap-3 rounded-2xl border border-violet-100 bg-[#fff9fd] p-4">
          <span className="rounded-full bg-[#efd9ed] p-3 text-[#693669]"><UserRound size={22} /></span>
          <div><h2 className="font-bold">{member.name}</h2><p className="text-xs text-[#694976]">{t('Joined')} {joinedDate(member.joined_at)}</p></div>
        </article>)}</div>
        {loading && <p role="status" className="mt-4">{t('Loading…')}</p>}
        {!loading && !error && members.length < total && <button type="button" onClick={() => setOffset(members.length)} className="mt-5 rounded-xl border border-violet-300 px-4 py-2 font-semibold">{t('Load more')}</button>}
      </>}
    </div>
  </section>;
}
