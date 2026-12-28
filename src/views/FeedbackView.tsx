import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { MessageSquareText, Star } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useLanguage } from '@/lib/language';
import type { AccountUser } from '@/types';

type Book = { id: number; name: string };
type Feedback = { id: number; product_id: number; book_name: string; reviewer_name: string; rating: number; comment: string; created_at: string };
type OwnFeedback = { product_id: number; rating: number; comment: string };

export function FeedbackView({ user, onSignIn }: { user: AccountUser | null; onSignIn: () => void }) {
  const { t } = useLanguage();
  const [books, setBooks] = useState<Book[]>([]);
  const [reviews, setReviews] = useState<Feedback[]>([]);
  const [mine, setMine] = useState<OwnFeedback[]>([]);
  const [bookId, setBookId] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');

  const load = useCallback(async () => {
    try {
      const [catalog, feedback, own] = await Promise.all([
        apiFetch('/products'), apiFetch('/feedback'), user ? apiFetch('/feedback/mine') : Promise.resolve(null),
      ]);
      if (!catalog.ok || !feedback.ok || (own && !own.ok)) throw new Error('load');
      setBooks(await catalog.json());
      setReviews(await feedback.json());
      setMine(own ? await own.json() : []);
    } catch {
      setNotice('Unable to load feedback. Please refresh and try again.');
    } finally { setLoading(false); }
  }, [user]);

  useEffect(() => { void load(); }, [load]);

  function selectBook(id: string) {
    setBookId(id);
    const existing = mine.find((review) => String(review.product_id) === id);
    setRating(existing?.rating ?? 5);
    setComment(existing?.comment ?? '');
    setNotice('');
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!bookId || !comment.trim() || saving) return;
    setSaving(true);
    try {
      const response = await apiFetch(`/feedback/${bookId}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rating, comment: comment.trim() }) });
      if (!response.ok) throw new Error(response.status === 401 ? 'Please sign in again.' : 'Unable to save feedback. Please try again.');
      await load();
      setNotice('Your feedback has been saved.');
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Unable to save feedback.'); }
    finally { setSaving(false); }
  }

  async function remove() {
    if (!bookId || saving) return;
    setSaving(true);
    try {
      const response = await apiFetch(`/feedback/${bookId}`, { method: 'DELETE' });
      if (!response.ok) throw new Error();
      await load();
      setComment(''); setRating(5); setNotice('Your feedback has been removed.');
    } catch { setNotice('Unable to remove feedback. Please try again.'); }
    finally { setSaving(false); }
  }

  return (
    <section className="bv-cosmic-page mx-auto max-w-6xl space-y-6 rounded-3xl p-4 sm:p-8">
      <header className="rounded-3xl bg-gradient-to-r from-[#351444] to-[#733a68] p-6 text-white sm:p-9">
        <MessageSquareText className="h-7 w-7 text-[#ff9b58]" />
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{t('Customer Feedback')}</h1>
        <p className="mt-2 text-sm text-white/90">{t('Share your reading experience and discover what other readers think.')}</p>
      </header>
      <div className="rounded-3xl border border-violet-200 bg-white p-5 text-[#30203b] shadow-sm sm:p-7">
        <h2 className="text-xl font-bold">{t('Write a book review')}</h2>
        {!user ? <button type="button" onClick={onSignIn} className="mt-4 rounded-xl bg-[#482052] px-5 py-3 font-semibold text-white">{t('Sign in to review')}</button> : (
          <form onSubmit={submit} className="mt-4 space-y-4">
            <label className="block text-sm font-semibold">{t('Choose a book')}
              <select required value={bookId} onChange={(event) => selectBook(event.target.value)} className="mt-2 block w-full rounded-xl border border-violet-200 bg-white p-3 text-[#30203b]">
                <option value="">{t('Choose a book')}</option>
                {books.map((book) => <option key={book.id} value={book.id}>{book.name}</option>)}
              </select>
            </label>
            <fieldset><legend className="text-sm font-semibold">{t('Your rating')}</legend>
              <div className="mt-2 flex gap-1">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} aria-label={`${n} stars`} aria-pressed={rating === n} onClick={() => setRating(n)} className="rounded p-1 text-[#aa5116]"><Star className={`h-7 w-7 ${n <= rating ? 'fill-[#ff9b38]' : ''}`} /></button>)}</div>
            </fieldset>
            <label className="block text-sm font-semibold">{t('Your feedback')}
              <textarea required maxLength={1000} value={comment} onChange={(event) => setComment(event.target.value)} rows={4} className="mt-2 block w-full rounded-xl border border-violet-200 bg-white p-3 text-[#30203b]" />
            </label>
            <div className="flex flex-wrap gap-3">
              <button disabled={!bookId || !comment.trim() || saving} className="rounded-xl bg-[#482052] px-5 py-3 font-semibold text-white disabled:opacity-50">{t('Save feedback')}</button>
              {mine.some((review) => String(review.product_id) === bookId) && <button type="button" disabled={saving} onClick={remove} className="rounded-xl border border-rose-300 px-5 py-3 font-semibold text-rose-800">{t('Delete my feedback')}</button>}
            </div>
          </form>
        )}
        {notice && <p role="status" className="mt-4 text-sm font-medium text-[#63285f]">{notice}</p>}
      </div>
      <div className="rounded-3xl bg-white p-5 text-[#30203b] shadow-sm sm:p-7">
        <h2 className="text-xl font-bold">{t('Reader reviews')}</h2>
        <select aria-label={t('Filter by book')} value={filter} onChange={(event) => setFilter(event.target.value)} className="mt-4 w-full rounded-xl border border-violet-200 bg-white p-3 sm:max-w-md">
          <option value="">{t('All books')}</option>{books.map((book) => <option key={book.id} value={book.id}>{book.name}</option>)}
        </select>
        {loading ? <p className="mt-5">{t('Loading…')}</p> : !reviews.some((review) => !filter || String(review.product_id) === filter) ? <p className="mt-5 text-sm text-[#624969]">{t('No feedback yet. Be the first to share your thoughts.')}</p> : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">{reviews.filter((review) => !filter || String(review.product_id) === filter).map((review) => (
            <article key={review.id} className="rounded-2xl border border-violet-100 bg-[#fff9fd] p-4">
              <h3 className="font-bold">{review.book_name}</h3>
              <p className="mt-1 flex gap-1 text-[#b35a19]" aria-label={`${review.rating} out of 5 stars`}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`h-4 w-4 ${n <= review.rating ? 'fill-[#ff9b38]' : ''}`} />)}</p>
              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6">{review.comment}</p>
              <p className="mt-3 text-xs font-semibold text-[#694976]">{review.reviewer_name}</p>
            </article>
          ))}</div>
        )}
      </div>
    </section>
  );
}
