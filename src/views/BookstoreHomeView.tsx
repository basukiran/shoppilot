import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Check,
  Heart,
  Instagram,
  Leaf,
  Library,
  Linkedin,
  Mic,
  MessageCircle,
  MapPin,
  ShoppingBag,
  Sparkles,
  Star,
  Youtube,
} from 'lucide-react';

import { toBookProduct, type BookApiRecord } from '@/lib/bookProducts';
import { apiFetch } from '@/lib/api';
import type { Product, ViewKey } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { getCoverPlaceholder } from '@/lib/bookCovers';
import { RentalGuidelinesSection } from '@/components/RentalGuidelinesSection';
import { BookCombosSection } from '@/components/BookCombosSection';
import { AuthorByline } from '@/components/AuthorByline';
import { BookDetailsDialog } from '@/components/BookDetailsDialog';
import { TeamAnnouncement } from '@/components/TeamAnnouncement';
import { useLanguage } from '@/lib/language';

interface BookstoreHomeViewProps {
  onNavigate: (view: ViewKey) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
  onAddRentalToCart: (product: Product, quantity?: number) => void;
  onRent: (product: Product, quantity?: number) => void;
  favoriteIds: ReadonlySet<string>;
  onToggleFavorite: (product: Product) => void;
}

export function BookstoreHomeView({
  onNavigate,
  onAddToCart,
  onAddRentalToCart,
  onRent,
  favoriteIds,
  onToggleFavorite,
}: BookstoreHomeViewProps) {
  const { t } = useLanguage();
  const [books, setBooks] = useState<Product[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All books');
  const [welcomeAudioPlaying, setWelcomeAudioPlaying] = useState(false);
  const [playChannelVideo, setPlayChannelVideo] = useState(false);
  const [heroBookOpen, setHeroBookOpen] = useState(false);
  const [detailsBook, setDetailsBook] = useState<Product | null>(null);
  const welcomeAudioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    let active = true;

    apiFetch('/products')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Unable to load the book catalog');
        }

        return response.json() as Promise<BookApiRecord[]>;
      })
      .then((records) => {
        if (active && Array.isArray(records) && records.length > 0) {
          setBooks(records.map(toBookProduct));
        }
        if (active && Array.isArray(records)) {
          setCatalogError(false);
        }
      })
      .catch((error) => {
        if (active) {
          console.error('Book catalog load error:', error);
          setCatalogError(true);
        }
      })
      .finally(() => {
        if (active) {
          setCatalogLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const featuredBook = books.find((book) => book.isRentable) ?? books[0];
  const categories = Array.from(
    new Set(books.map((book) => book.category))
  );
  const filteredBooks =
    selectedCategory === 'All books'
      ? books
      : books.filter((book) => book.category === selectedCategory);
  const popularBooks = [...filteredBooks]
    .sort((first, second) => second.rating - first.rating)
    .slice(0, 4);
  const recommendedBooks = [...books]
    .sort((first, second) => second.rating - first.rating)
    .slice(0, 3);

  const scrollTo = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const moveStorybookScene = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    const world = event.currentTarget.querySelector<HTMLElement>('.storybook-world');
    const bookScene = event.currentTarget.querySelector<HTMLElement>('.bookstore-hero__art');
    world?.style.setProperty('--scene-shift-x', `${x * -12}px`);
    world?.style.setProperty('--scene-shift-y', `${y * -8}px`);
    bookScene?.style.setProperty('--scene-tilt-x', `${x * 3}deg`);
    bookScene?.style.setProperty('--scene-tilt-y', `${y * -3}deg`);
  };

  const resetStorybookScene = (event: ReactPointerEvent<HTMLElement>) => {
    const world = event.currentTarget.querySelector<HTMLElement>('.storybook-world');
    const bookScene = event.currentTarget.querySelector<HTMLElement>('.bookstore-hero__art');
    world?.style.removeProperty('--scene-shift-x');
    world?.style.removeProperty('--scene-shift-y');
    bookScene?.style.removeProperty('--scene-tilt-x');
    bookScene?.style.removeProperty('--scene-tilt-y');
  };

  const toggleWelcomeAudio = async () => {
    const audio = welcomeAudioRef.current;
    if (!audio) return;

    if (audio.paused) {
      try {
        await audio.play();
        setWelcomeAudioPlaying(true);
      } catch (error) {
        console.error('Unable to play the welcome audio:', error);
        setWelcomeAudioPlaying(false);
      }
      return;
    }

    audio.pause();
    audio.currentTime = 0;
    setWelcomeAudioPlaying(false);
  };

  return (
    <div className="bookstore-home">
      <TeamAnnouncement />
      <section className="bookstore-hero relative overflow-hidden" onPointerMove={moveStorybookScene} onPointerLeave={resetStorybookScene}>
        <div className="storybook-world" aria-hidden="true">
          <svg viewBox="0 0 1600 720" preserveAspectRatio="xMidYMid slice" className="storybook-world__art">
            <defs>
              <linearGradient id="storybook-sky" x1="800" y1="0" x2="800" y2="720" gradientUnits="userSpaceOnUse"><stop stopColor="#071328" /><stop offset=".42" stopColor="#5b276f" /><stop offset=".72" stopColor="#f06b82" /><stop offset="1" stopColor="#ffb883" /></linearGradient>
              <linearGradient id="storybook-city" x1="800" y1="250" x2="800" y2="600" gradientUnits="userSpaceOnUse"><stop stopColor="#282449" /><stop offset="1" stopColor="#10172a" /></linearGradient>
              <linearGradient id="storybook-road" x1="800" y1="390" x2="800" y2="720" gradientUnits="userSpaceOnUse"><stop stopColor="#44304f" /><stop offset="1" stopColor="#111629" /></linearGradient>
              <radialGradient id="storybook-sun"><stop stopColor="#fff5c9" /><stop offset=".72" stopColor="#ffb8a1" /><stop offset="1" stopColor="#ff8db0" stopOpacity="0" /></radialGradient>
            </defs>
            <path fill="url(#storybook-sky)" d="M0 0h1600v720H0z" />
            <circle cx="1170" cy="278" r="144" fill="url(#storybook-sun)" />
            <circle cx="1170" cy="278" r="63" fill="#ffd9b4" opacity=".92" />
            <path fill="#33264c" opacity=".68" d="M0 437V302h80v69h36V251h72v126h54V220h104v165h48V286h83v138H0zm500 4V252h48v-64h105v249h44V292h89v137h48V217h113v221h44V268h77v165h44V237h108v204H500zm535-4V284h68v-69h88v219h45V272h82v165h69V320h62v117h56v198H0V470h0z" />
            <path fill="url(#storybook-city)" d="M0 481V377h84v-62h89v167h52V346h105v135h62V303h116v178h62V365h93v116h47V284h121v197h64V349h97v132h51V309h114v172h54V360h96v121h61V337h93v144h50v239H0z" />
            <g fill="#ffca9c" opacity=".88"><path d="M107 343h8v17h-8zm27 0h8v17h-8zm0 31h8v17h-8zm132-75h9v19h-9zm29 0h9v19h-9zm0 34h9v19h-9zm204 19h8v18h-8zm26 0h8v18h-8zm0 30h8v18h-8zm319-60h9v19h-9zm28 0h9v19h-9zm0 34h9v19h-9zm257-47h8v18h-8zm25 0h8v18h-8zm0 32h8v18h-8z" /></g>
            <path fill="url(#storybook-road)" d="M0 510h1600v210H0z" />
            <path d="M640 720 775 510h50L690 720zm275 0L850 510h50l212 210z" fill="#fa84bd" opacity=".68" />
            <path d="M790 720 798 510h8l-2 210zm250 0L906 510h7l160 210zM540 720l247-210h8L590 720z" fill="#70e6ff" opacity=".82" />
            <path d="M0 562h1600M0 624h1600M0 685h1600" stroke="#f49ad4" strokeOpacity=".34" strokeWidth="3" />
            <g fill="#111528"><path d="m78 480 40-34 48 34-8 24H86z"/><path d="m1380 468 38-30 45 30-8 23h-69z"/></g>
            <g fill="#ff526f"><circle cx="100" cy="479" r="5"/><circle cx="1450" cy="467" r="5"/></g>
            <g className="storybook-car storybook-car--one"><path d="m0 0 18-17h45l18 17 9 4v14H-8V4z" fill="#f23c72"/><path d="m25-14 11-11h25l12 11z" fill="#8deaff"/><path d="M-5 8h16m63 0h14" stroke="#fff3c2" strokeWidth="5"/></g>
            <g className="storybook-car storybook-car--two"><path d="m0 0 15-13h34l16 13 8 4v12H-8V4z" fill="#21b9dc"/><path d="m20-11 9-9h21l10 9z" fill="#ffc7f0"/><path d="M-5 7h14m57 0h13" stroke="#d9fbff" strokeWidth="4"/></g>
          </svg>
          <div className="storybook-world__veil" />
        </div>
        <svg className="bookstore-vines" viewBox="0 0 1440 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g className="bookstore-vine bookstore-vine--left">
            <path className="bookstore-vine__stem" d="M-18 535C76 454 18 382 91 313S128 203 77 151 37 65 88-18" />
            <path className="bookstore-vine__branch" d="M67 358C130 354 159 320 181 271M76 255C20 241 5 208-3 179M77 151C137 146 162 114 175 75" />
            <path className="bookstore-vine__leaf" d="M0 0C-9-22 4-43 30-49 38-27 26-7 0 0Z" transform="translate(89 315) rotate(40)" />
            <path className="bookstore-vine__leaf" d="M0 0C-9-22 4-43 30-49 38-27 26-7 0 0Z" transform="translate(77 255) rotate(205)" />
            <path className="bookstore-vine__leaf" d="M0 0C-9-22 4-43 30-49 38-27 26-7 0 0Z" transform="translate(77 151) rotate(35)" />
            <path className="bookstore-vine__leaf" d="M0 0C-9-22 4-43 30-49 38-27 26-7 0 0Z" transform="translate(88 62) rotate(210)" />
          </g>
          <g className="bookstore-vine bookstore-vine--right">
            <path className="bookstore-vine__stem" d="M1458 535C1364 454 1422 382 1349 313S1312 203 1363 151 1403 65 1352-18" />
            <path className="bookstore-vine__branch" d="M1373 358C1310 354 1281 320 1259 271M1364 255C1420 241 1435 208 1443 179M1363 151C1303 146 1278 114 1265 75" />
            <path className="bookstore-vine__leaf" d="M0 0C-9-22 4-43 30-49 38-27 26-7 0 0Z" transform="translate(1349 315) rotate(40)" />
            <path className="bookstore-vine__leaf" d="M0 0C-9-22 4-43 30-49 38-27 26-7 0 0Z" transform="translate(1364 255) rotate(205)" />
            <path className="bookstore-vine__leaf" d="M0 0C-9-22 4-43 30-49 38-27 26-7 0 0Z" transform="translate(1363 151) rotate(35)" />
            <path className="bookstore-vine__leaf" d="M0 0C-9-22 4-43 30-49 38-27 26-7 0 0Z" transform="translate(1352 62) rotate(210)" />
          </g>
        </svg>
        <div className="bookstore-hero__inner mx-auto grid max-w-[1440px] items-center gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:min-h-[500px] lg:grid-cols-[1.05fr_0.95fr] lg:px-14 lg:py-20">
          <div className="relative z-10 max-w-2xl">
            <p className="bookstore-kicker">
              <Leaf className="h-4 w-4" /> {t('A little more wonder, every day')}
            </p>
            <h1 className="bookstore-display bookstore-hero__title mt-5 max-w-[760px]">
              JNANA NIDHI
            </h1>
            <p className="bookstore-hero__manifesto mt-4 max-w-2xl">
              {t('Books for Everyone, Rich or Poor, Everyone Deserves the Power of Knowledge.')}
            </p>
            <p className="mt-5 max-w-xl text-base leading-7 text-[#52665a] sm:text-lg">
              {t('Thoughtful reads for curious minds. Explore stories, ideas, and practical knowledge, then bring your next favorite home.')}
            </p>
            <div className="mt-4 flex items-center gap-3">
              <audio
                ref={welcomeAudioRef}
                src="/audio/jnana-nidhi-welcome.mpeg"
                preload="none"
                onEnded={() => setWelcomeAudioPlaying(false)}
              />
              <button
                type="button"
                onClick={toggleWelcomeAudio}
                aria-label={welcomeAudioPlaying ? t('Pause welcome audio') : t('Play welcome audio')}
                aria-pressed={welcomeAudioPlaying}
                title={welcomeAudioPlaying ? t('Pause welcome audio') : t('Play welcome audio')}
                className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#c8a65e] bg-white/90 text-[#285640] shadow-md transition hover:-translate-y-0.5 hover:bg-[#f9f0d7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285640] ${welcomeAudioPlaying ? 'ring-4 ring-[#c8a65e]/35' : ''}`}
              >
                <Mic className="h-5 w-5" aria-hidden="true" />
              </button>
              <span className="text-sm font-medium text-[#52665a]">
                {t(welcomeAudioPlaying ? 'Pause welcome audio' : 'Play welcome audio')}
              </span>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollTo('featured-books')}
                className="bookstore-button bookstore-button--dark"
              >
                {t('Explore the shelves')} <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('ai-buyer')}
                className="bookstore-button bookstore-button--light"
              >
                <Sparkles className="h-4 w-4" /> {t('Ask Jnana Nidhi')}
              </button>
            </div>
            <button
              type="button"
              onClick={() => scrollTo('popular-books')}
              className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-[#52665a] transition hover:text-[#183629]"
            >
              <ArrowDown className="h-4 w-4" /> {t('Browse by category')}
            </button>
          </div>

          <div className="bookstore-hero__art relative mx-auto flex h-[300px] w-full max-w-[560px] items-center justify-center sm:h-[390px]">
            <div className="storybook-garden" aria-hidden="true">
              <svg className="storybook-tree storybook-tree--left" viewBox="0 0 180 240" fill="none">
                <ellipse cx="91" cy="221" rx="72" ry="12" fill="#7c69a5" opacity=".16" />
                <path d="M81 218c11-41 4-73 1-107h23c-4 39-5 71 11 107H81Z" fill="url(#tree-trunk-left)" />
                <path d="M92 143 58 98m48 35 31-45M91 112 82 69" stroke="#94694f" strokeWidth="9" strokeLinecap="round" />
                <g fill="url(#tree-leaf-left)">
                  <circle cx="47" cy="91" r="35" /><circle cx="83" cy="68" r="39" />
                  <circle cx="127" cy="84" r="36" /><circle cx="65" cy="119" r="34" />
                  <circle cx="112" cy="119" r="38" /><circle cx="90" cy="94" r="39" />
                </g>
                <defs>
                  <linearGradient id="tree-trunk-left" x1="82" y1="110" x2="116" y2="220" gradientUnits="userSpaceOnUse"><stop stopColor="#bc8a65" /><stop offset="1" stopColor="#805b54" /></linearGradient>
                  <radialGradient id="tree-leaf-left" cx="0" cy="0" r="1" gradientTransform="matrix(75 85 -91 80 67 50)" gradientUnits="userSpaceOnUse"><stop stopColor="#94d8bd" /><stop offset=".65" stopColor="#57a88f" /><stop offset="1" stopColor="#377d78" /></radialGradient>
                </defs>
              </svg>
              <svg className="storybook-tree storybook-tree--right" viewBox="0 0 180 240" fill="none">
                <ellipse cx="91" cy="221" rx="72" ry="12" fill="#7c69a5" opacity=".16" />
                <path d="M82 218c10-41 5-71 2-104h23c-3 39-4 69 11 104H82Z" fill="url(#tree-trunk-right)" />
                <path d="m94 145-36-44m49 30 29-46M94 111l-5-43" stroke="#94694f" strokeWidth="9" strokeLinecap="round" />
                <g fill="url(#tree-leaf-right)">
                  <circle cx="48" cy="94" r="36" /><circle cx="83" cy="67" r="39" />
                  <circle cx="128" cy="84" r="35" /><circle cx="66" cy="121" r="34" />
                  <circle cx="111" cy="119" r="38" /><circle cx="91" cy="94" r="39" />
                </g>
                <defs>
                  <linearGradient id="tree-trunk-right" x1="82" y1="110" x2="116" y2="220" gradientUnits="userSpaceOnUse"><stop stopColor="#bc8a65" /><stop offset="1" stopColor="#805b54" /></linearGradient>
                  <radialGradient id="tree-leaf-right" cx="0" cy="0" r="1" gradientTransform="matrix(75 85 -91 80 67 50)" gradientUnits="userSpaceOnUse"><stop stopColor="#c5d68e" /><stop offset=".65" stopColor="#82b879" /><stop offset="1" stopColor="#498d7b" /></radialGradient>
                </defs>
              </svg>
              {[0, 1, 2].map((butterfly) => (
                <svg key={butterfly} className={`storybook-butterfly storybook-butterfly--${butterfly + 1}`} viewBox="0 0 48 42">
                  <g className="storybook-wing storybook-wing--left"><path d="M23 21C14 4 2 4 4 16c1 7 9 11 18 8 4-1 4-1 1-3Z" fill="#a679e8" /><path d="M22 23C12 19 8 25 12 31c3 5 10 4 12-4l-2-4Z" fill="#ed91c9" /></g>
                  <g className="storybook-wing storybook-wing--right"><path d="M25 21C34 4 46 4 44 16c-1 7-9 11-18 8-4-1-4-1-1-3Z" fill="#7b8fe4" /><path d="M26 23c10-4 14 2 10 8-3 5-10 4-12-4l2-4Z" fill="#f2b1d8" /></g>
                  <path d="m23 20-2-5m4 5 3-5m-4 8v9" stroke="#49396f" strokeWidth="1.7" strokeLinecap="round" />
                  <ellipse cx="24" cy="22" rx="2" ry="5" fill="#49396f" />
                </svg>
              ))}
              <svg className="storybook-birds" viewBox="0 0 180 70" aria-hidden="true">
                <path className="storybook-bird storybook-bird--one" d="M12 38q10-12 20 0 10-12 20 0" />
                <path className="storybook-bird storybook-bird--two" d="M75 20q8-10 16 0 8-10 16 0" />
                <path className="storybook-bird storybook-bird--three" d="M123 48q7-9 14 0 7-9 14 0" />
              </svg>
              <svg className="storybook-flowers" viewBox="0 0 220 100" aria-hidden="true">
                <g className="storybook-flower storybook-flower--one" transform="translate(28 54)">
                  <path d="M0 6v31m0-17-10-8m10 14 11-8" stroke="#638c72" strokeWidth="2" strokeLinecap="round" />
                  <g fill="#f3a5c0"><ellipse cy="-7" rx="4" ry="8"/><ellipse cy="7" rx="4" ry="8"/><ellipse cx="-7" rx="8" ry="4"/><ellipse cx="7" rx="8" ry="4"/></g><circle r="3" fill="#f4c66d" />
                </g>
                <g className="storybook-flower storybook-flower--two" transform="translate(182 38)">
                  <path d="M0 9v38m0-18-11-8m11 16 11-9" stroke="#638c72" strokeWidth="2" strokeLinecap="round" />
                  <g fill="#a99ae8"><ellipse cy="-7" rx="4" ry="8"/><ellipse cy="7" rx="4" ry="8"/><ellipse cx="-7" rx="8" ry="4"/><ellipse cx="7" rx="8" ry="4"/></g><circle r="3" fill="#f4c66d" />
                </g>
                <g className="storybook-flower storybook-flower--three" transform="translate(112 72) scale(.72)">
                  <g fill="#f5bd75"><ellipse cy="-7" rx="4" ry="8"/><ellipse cy="7" rx="4" ry="8"/><ellipse cx="-7" rx="8" ry="4"/><ellipse cx="7" rx="8" ry="4"/></g><circle r="3" fill="#fff0b2" />
                </g>
              </svg>
            </div>
            <div className="bookstore-hero__arch" aria-hidden="true" />
            <div className={`storybook-book-spread${heroBookOpen ? ' is-open' : ''}`} aria-hidden={!heroBookOpen}>
              <div className="storybook-book-page"><span>✦</span></div>
              <div className="storybook-book-page storybook-book-page--right">
                <strong>{featuredBook?.name ?? t('Welcome to Jnana Nidhi')}</strong>
                <small>{featuredBook?.author ? <AuthorByline author={featuredBook.author} /> : t('A new story is waiting.')}</small>
              </div>
            </div>
            <BookCover book={books[1] ?? featuredBook} className="bookstore-hero__cover bookstore-hero__cover--back" />
            <BookCover book={books[2] ?? featuredBook} className="bookstore-hero__cover bookstore-hero__cover--middle" />
            <BookCover
              book={featuredBook}
              className={`bookstore-hero__cover bookstore-hero__cover--front${heroBookOpen ? ' is-open' : ''}`}
              onClick={() => setHeroBookOpen((open) => !open)}
              ariaLabel={heroBookOpen ? t('Close the open book') : t('Open the featured book')}
            />
            <div className="bookstore-hero__note">
              <span className="bookstore-hero__note-icon"><Leaf className="h-4 w-4" /></span>
              <span>{t('Make room for a new perspective.')}</span>
            </div>
          </div>
        </div>
        <div className="bookstore-hero__footnote">
          <span>{t('Good books. Better days.')}</span>
          <span>JNANA NIDHI · EST. FOR THE CURIOUS</span>
        </div>
      </section>

      <section id="featured-books" className="bookstore-section mx-auto max-w-[1440px] px-5 py-14 sm:px-8 sm:py-20 lg:px-14">
        <div className="bookstore-section-heading">
          <div>
            <p className="bookstore-kicker"><Sparkles className="h-4 w-4" /> {t('A good place to begin')}</p>
            <h2 className="bookstore-display mt-3 text-3xl text-[#183629] sm:text-[40px]">{t('Featured Books')}</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-[#68766c] sm:text-base">
            Selected for its practical ideas, clear voice, and pages you will
            want to return to.
          </p>
        </div>

        {featuredBook && (
          <article className="bookstore-featured mt-8 grid overflow-hidden lg:grid-cols-[0.8fr_1.2fr]">
            <div className="bookstore-featured__visual relative flex min-h-[320px] items-center justify-center px-8 py-10 sm:min-h-[400px]">
              <div className="bookstore-featured__wash" aria-hidden="true" />
              <BookCover book={featuredBook} className="bookstore-featured__cover" onClick={() => setDetailsBook(featuredBook)} ariaLabel={`${t('View book details')}: ${featuredBook.name}`} />
              {featuredBook.isRentable && <span className="bookstore-ribbon">{t('Available to rent')}</span>}
            </div>
            <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
              <p className="bookstore-kicker"><BookOpen className="h-4 w-4" /> {featuredBook.category}</p>
              <button type="button" onClick={() => setDetailsBook(featuredBook)} className="bookstore-display mt-4 max-w-2xl text-left text-3xl leading-tight text-[#183629] hover:text-violet-800 sm:text-[42px]">
                {featuredBook.name}
              </button>
              <AuthorByline author={featuredBook.author} className="mt-2 text-base text-[#68766c]" />
              <p className="mt-5 max-w-xl text-sm leading-7 text-[#52665a] sm:text-base">
                {featuredBook.description}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3d5f47]">
                  <Star className="h-4 w-4 fill-[#bd9853] text-[#bd9853]" /> {featuredBook.rating.toFixed(1)} reader rating
                </span>
                <span className="text-sm text-[#68766c]">{featuredBook.stockCount} in stock</span>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(featuredBook)}
                  aria-label={favoriteIds.has(featuredBook.id) ? `Remove ${featuredBook.name} from favorites` : `Add ${featuredBook.name} to favorites`}
                  aria-pressed={favoriteIds.has(featuredBook.id)}
                  title={favoriteIds.has(featuredBook.id) ? 'Remove from favorites' : 'Add to favorites'}
                  className="inline-flex h-9 w-9 items-center justify-center text-[#55735b] transition hover:text-rose-700"
                >
                  <Heart className={`h-4 w-4 ${favoriteIds.has(featuredBook.id) ? 'fill-rose-700 text-rose-700' : ''}`} />
                </button>
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <span className="mr-2 text-2xl font-semibold text-[#183629]">{formatCurrency(featuredBook.price)}</span>
                <button
                  type="button"
                  onClick={() => onAddToCart(featuredBook, 1)}
                  className="bookstore-button bookstore-button--dark"
                  disabled={!featuredBook.inStock}
                >
                  <ShoppingBag className="h-4 w-4" /> Add to bag
                </button>
                {featuredBook.isRentable && (
                  <button
                    type="button"
                    onClick={() => onRent(featuredBook, 1)}
                    className="bookstore-button bookstore-button--outline"
                  >
                    Rent for {formatCurrency(featuredBook.rentalPrice)}
                  </button>
                )}
              </div>
            </div>
          </article>
        )}
      </section>

      <section id="popular-books" className="bookstore-band px-5 py-14 sm:px-8 sm:py-20 lg:px-14">
        <div className="mx-auto max-w-[1440px]">
          <div className="bookstore-section-heading">
            <div>
              <p className="bookstore-kicker"><Library className="h-4 w-4" /> {t('Reader-loved')}</p>
              <h2 className="bookstore-display mt-3 text-3xl text-[#183629] sm:text-[40px]">{t('Popular books')}</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('ai-buyer')}
              className="bookstore-text-link"
            >
              {t('Find your next read')} <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div className="bookstore-categories mt-7" aria-label={t('Book categories')}>
            {['All books', ...categories].map((category) => (
              <button
                type="button"
                key={category}
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
                className={`bookstore-category ${selectedCategory === category ? 'is-active' : ''}`}
              >
                {t(category)}
              </button>
            ))}
          </div>
          {popularBooks.length > 0 ? (
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8">
              {popularBooks.map((book) => (
                <BookTile
                  key={book.id}
                  book={book}
                  onAddToCart={onAddToCart}
                  onAddRentalToCart={onAddRentalToCart}
                  isFavorite={favoriteIds.has(book.id)}
                  onToggleFavorite={onToggleFavorite}
                  onRent={onRent}
                />
              ))}
            </div>
          ) : (
            <p className="py-12 text-center text-sm text-[#68766c]">
              {catalogLoading ? t('Loading the Jnana Nidhi catalog…') : catalogError ? t('The catalog is unavailable. Please refresh to try again.') : t('No books in this category yet.')}
            </p>
          )}
        </div>
      </section>

      <BookCombosSection products={books} onAddToCart={onAddToCart} />

      <section className="bookstore-section mx-auto max-w-[1440px] px-5 py-14 sm:px-8 sm:py-20 lg:px-14">
        <div className="bookstore-recommendation grid gap-8 overflow-hidden lg:grid-cols-[0.85fr_1.15fr]">
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
            <p className="bookstore-kicker"><Sparkles className="h-4 w-4" /> {t('A thoughtful starting point')}</p>
            <h2 className="bookstore-display mt-4 text-3xl leading-tight text-[#183629] sm:text-[40px]">
              {t('AI recommended books')}
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-[#52665a] sm:text-base">
              {t('Tell Jnana Nidhi what you love, what you are learning, or what mood you are in. Your Buyer Agent can search the catalog and help you find a book that fits.')}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('ai-buyer')}
              className="bookstore-button bookstore-button--dark mt-7 w-fit"
            >
              <Sparkles className="h-4 w-4" /> {t('Get a recommendation')} <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-3 items-center gap-3 p-5 sm:gap-5 sm:p-8 lg:p-10">
            {recommendedBooks.map((book, index) => (
              <div key={book.id} className={`bookstore-recommendation__book is-${index + 1}`}>
                <BookCover book={book} className="bookstore-recommendation__cover" onClick={() => setDetailsBook(book)} ariaLabel={`${t('View book details')}: ${book.name}`} />
                <button type="button" onClick={() => setDetailsBook(book)} className="mt-3 line-clamp-2 text-left text-xs font-semibold leading-5 text-[#263a2e] hover:text-violet-800 sm:text-sm">{book.name}</button>
                <AuthorByline author={book.author} className="mt-1 text-[11px] text-[#68766c] sm:text-xs" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {featuredBook?.isRentable && (
        <section className="bookstore-rental px-5 py-12 sm:px-8 sm:py-16 lg:px-14">
          <div className="bookstore-rental__inner mx-auto grid max-w-[1440px] items-center gap-8 sm:grid-cols-[1fr_auto]">
            <div className="max-w-2xl">
              <p className="bookstore-kicker bookstore-kicker--light"><BookOpen className="h-4 w-4" /> {t('Read, return, repeat')}</p>
              <h2 className="bookstore-display mt-4 text-3xl leading-tight text-[#f6f5eb] sm:text-[42px]">{t('Rent a book. Keep your curiosity.')}</h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-[#d1dbcf] sm:text-base">
                Try a new subject without committing to a shelf. {featuredBook.name}
                is available for {featuredBook.rentalDurationDays} days.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onRent(featuredBook, 1)}
                  className="bookstore-button bookstore-button--cream"
                >
                  Rent for {formatCurrency(featuredBook.rentalPrice)} <ArrowRight className="h-4 w-4" />
                </button>
                <span className="text-sm text-[#d1dbcf]">{featuredBook.rentalDurationDays} days · {featuredBook.stockCount} available</span>
              </div>
            </div>
            <div className="hidden items-center gap-5 sm:flex">
              <BookCover book={featuredBook} className="bookstore-rental__cover" />
              <div className="max-w-[170px] text-[#d1dbcf]">
                <Check className="mb-3 h-5 w-5 text-[#c3b47c]" />
                <p className="text-sm font-medium leading-6">{t('A gentler way to discover your next favorite.')}</p>
              </div>
            </div>
          </div>
        </section>
      )}

      <RentalGuidelinesSection />

      <section className="bookstore-section mx-auto max-w-[1440px] px-5 py-14 sm:px-8 sm:py-20 lg:px-14">
        <div className="bookstore-section-heading">
          <div>
            <p className="bookstore-kicker"><BookOpen className="h-4 w-4" /> {t('Browse categories')}</p>
            <h2 className="bookstore-display mt-3 text-3xl text-[#183629] sm:text-[40px]">{t('Find your kind of story')}</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-[#68766c] sm:text-base">{t('Wander by subject, follow a question, and see where a good book takes you.')}</p>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category, index) => (
            <button
              type="button"
              key={category}
              onClick={() => {
                setSelectedCategory(category);
                scrollTo('popular-books');
              }}
              className={`bookstore-category-tile tone-${index % 4}`}
            >
              <span>{t(category)}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ))}
        </div>
      </section>

      <section className="bookstore-why px-5 py-14 sm:px-8 sm:py-18 lg:px-14">
        <div className="mx-auto max-w-[1440px]">
          <div className="max-w-2xl">
            <p className="bookstore-kicker"><Leaf className="h-4 w-4" /> {t('A bookstore for the curious')}</p>
            <h2 className="bookstore-display mt-3 text-3xl text-[#183629] sm:text-[40px]">{t('Why Jnana Nidhi')}</h2>
          </div>
          <div className="mt-9 grid gap-8 border-t border-[#d9dfd3] pt-7 md:grid-cols-3 md:gap-12">
            <ValuePoint number="01" title={t('A shelf with a point of view')} text={t('Explore books chosen for clear ideas, memorable stories, and the questions they leave with you.')} />
            <ValuePoint number="02" title={t('Find a better fit')} text={t('Ask the AI Buyer for help by subject, author, budget, or the kind of reading you are in the mood for.')} />
            <ValuePoint number="03" title={t('Read at your own pace')} text={t('Buy a book for your shelves or rent an eligible title and decide what to do after reading.')} />
          </div>
        </div>
      </section>

      <section aria-labelledby="about-us-title" className="bookstore-about px-5 py-14 sm:px-8 sm:py-20 lg:px-14">
        <div className="mx-auto grid max-w-[1440px] gap-9 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="bookstore-kicker"><BookOpen className="h-4 w-4" /> {t('Our story')}</p>
            <h2 id="about-us-title" className="bookstore-display mt-3 text-3xl text-[#183629] sm:text-[40px]">{t('About Us')}</h2>
            <p className="mt-5 text-sm leading-7 text-[#52665a] sm:text-base">
              {t('Welcome to Jnana Nidhi Hubballi, an online bookstore founded by Krishna. Our core vision is rooted in a powerful belief:')}
            </p>
            <p className="mt-4 rounded-2xl border border-[#dfd9ef] bg-white/80 p-5 text-base font-semibold leading-7 text-[#34225d] shadow-sm sm:text-lg">
              “{t('Books for Everyone, Rich or Poor, Everyone Deserves the Power of Knowledge.')}”
            </p>
            <p className="mt-5 text-sm leading-7 text-[#52665a] sm:text-base">
              {t('We understand that buying every book you wish to read can be expensive. That is why we are here to bridge the gap—making reading affordable and accessible to all without heavy costs. We bring original, high-quality, branded books straight to your hands at a minimal cost, ensuring that financial constraints never stand between you and a great story.')}
            </p>
          </div>
          <div className="grid gap-4">
            <p className="bookstore-kicker"><Sparkles className="h-4 w-4" /> {t('Special Quotes')}</p>
            <blockquote className="rounded-2xl border border-[#dfd9ef] bg-white/85 p-5 text-sm font-medium leading-7 text-[#34225d] shadow-sm sm:p-6 sm:text-base">
              {t('“No need to buy expensive books anymore! At a lesser cost, we bring books right to your doorstep for reading.”')}
            </blockquote>
            <blockquote className="rounded-2xl border border-[#dfd9ef] bg-white/85 p-5 text-sm font-medium leading-7 text-[#34225d] shadow-sm sm:p-6 sm:text-base">
              {t('“Worry less about money and keep reading... because what you read matters to us!”')}
            </blockquote>
          </div>
        </div>
      </section>

      <section aria-labelledby="channel-video-title" className="bookstore-why px-5 py-14 sm:px-8 sm:py-20 lg:px-14">
        <div className="mx-auto grid max-w-[1440px] gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:items-center">
          <div>
            <p className="bookstore-kicker"><Youtube className="h-4 w-4" /> {t('From our YouTube channel')}</p>
            <h2 id="channel-video-title" className="bookstore-display mt-3 text-3xl text-[#183629] sm:text-[40px]">
              {t('See what we are reading.')}
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-[#52665a] sm:text-base">
              {t('Watch the latest from Jnana Nidhi Hubli.')}
            </p>
            <a
              href="https://youtube.com/@jnana_nidhi_hubli?si=ISWLctad-Ps_mtjp"
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#6d3ba8] hover:underline"
            >
              <Youtube className="h-4 w-4" /> {t('Visit Our YouTube Channel')}
            </a>
          </div>
          <div className="overflow-hidden rounded-3xl border border-[#dfd9ef] bg-white p-2 shadow-lg">
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-[#17131f]">
              {playChannelVideo ? (
                <iframe
                  className="absolute inset-0 h-full w-full"
                  src="https://www.youtube-nocookie.com/embed/0L1AeVnfkAc?autoplay=1&rel=0"
                  title="Any Best Branded Book for Just ₹20/Month! — Jnana Nidhi Hubli"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setPlayChannelVideo(true)}
                  className="group absolute inset-0 block h-full w-full text-left"
                  aria-label={t('Play the latest Jnana Nidhi YouTube video')}
                >
                  <img
                    src="https://i.ytimg.com/vi/0L1AeVnfkAc/hqdefault.jpg"
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute inset-0 bg-black/20 transition group-hover:bg-black/30" />
                  <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-red-600 text-white shadow-xl transition group-hover:scale-110">
                    <Youtube className="h-8 w-8 fill-current" />
                  </span>
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-5 pb-4 pt-12 text-sm font-semibold text-white sm:text-base">
                    Any Best Branded Book for Just ₹20/Month! · Jnana Nidhi Hubli
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="locations" className="bookstore-locations px-5 py-14 sm:px-8 sm:py-20 lg:px-14">
        <div className="mx-auto grid max-w-[1440px] gap-9 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="bookstore-kicker"><MapPin className="h-4 w-4" /> {t('Find us in Hubli')}</p>
            <h2 className="bookstore-display mt-3 text-3xl text-[#183629] sm:text-[40px]">{t('Come by the shelves.')}</h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-[#68766c]">{t('Visit a Jnana Nidhi location and find your next read in person.')}</p>
            <img src="/bookvision-logo.webp" alt="Jnana Nidhi Hubballi logo" className="mt-7 h-20 w-20 object-contain" />
            <figure className="mt-6 w-full max-w-[220px] text-center">
              <img
                src="/whatsapp-business-qr.png"
                alt="Scan to start a WhatsApp chat with Jnana Nidhi Hubli"
                loading="lazy"
                className="h-auto w-full rounded-2xl"
              />
              <figcaption className="mt-2 text-xs text-[#68766c]">{t('Scan to WhatsApp Jnana Nidhi about books and locations')}</figcaption>
            </figure>
          </div>
          <div className="grid gap-x-8 sm:grid-cols-2">
            {[
              'Unkal Cross, Hubli – 580031',
              'Vidyanagar Cross, Hubli – 580021',
              'BVB College, Near Hubli – 580031',
              'Inorbit Mall, Near Hubli – 580030',
              'Urban Oasis Mall, Near Hubli – 580030',
              'New Bus Stand, Dharwad – 580008',
            ].map((location) => (
              <a
                key={location}
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-16 items-center gap-3 border-b border-[#d9dfd3] py-4 text-sm font-medium leading-6 text-[#263a2e] transition hover:text-[#55735b]"
              >
                <MapPin className="h-4 w-4 shrink-0 text-[#a08b5e]" />
                <span>{location}</span>
                <ArrowRight className="ml-auto h-4 w-4 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      </section>

      <footer className="bookstore-footer grid gap-8 px-5 py-9 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1fr_auto_auto] lg:px-14">
        <div className="flex items-center gap-4">
          <img src="/bookvision-logo.webp" alt="Jnana Nidhi Hubballi logo" className="h-14 w-14 shrink-0 object-contain" />
          <div>
            <p className="bookstore-display text-xl text-[#30224e]">Jnana Nidhi</p>
            <p className="mt-1 text-xs text-[#5c5273]">{t('A little more wonder, every day')}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-[#40355f]">
          <button type="button" onClick={() => onNavigate('authors')} className="transition hover:text-[#6d3ba8]">{t('Authors')}</button>
          <button type="button" onClick={() => onNavigate('ai-buyer')} className="transition hover:text-[#6d3ba8]">{t('AI Buyer')}</button>
          <button type="button" onClick={() => onNavigate('orders')} className="transition hover:text-[#6d3ba8]">{t('Orders')}</button>
          <button type="button" onClick={() => onNavigate('cart')} className="transition hover:text-[#6d3ba8]">{t('Reading bag')}</button>
          <button type="button" onClick={() => onNavigate('rental-management')} className="transition hover:text-[#6d3ba8]">{t('Rentals')}</button>
        </div>
        <div className="flex flex-col gap-3 text-sm text-[#40355f]">
          <a href="tel:9071111074" className="inline-flex items-center gap-2 transition hover:text-[#6d3ba8]">
            <span>{t('Book collection at your preferred location: 9071111074')}</span>
          </a>
          <a
            href="https://youtube.com/@jnana_nidhi_hubli?si=ISWLctad-Ps_mtjp"
            target="_blank"
            rel="noreferrer"
            aria-label="Visit Our YouTube Channel"
            className="inline-flex items-center gap-2 transition hover:text-[#6d3ba8]"
          >
            <Youtube className="h-4 w-4 shrink-0" />
            <span>{t('Visit Our YouTube Channel')}</span>
          </a>
          <a
            href="https://www.instagram.com/jnana_nidhi_hubli?stkn=MWJtOGJkaGxxb3Z3YQ=="
            target="_blank"
            rel="noreferrer"
            aria-label="Follow Us on Instagram"
            className="inline-flex items-center gap-2 transition hover:text-[#6d3ba8]"
          >
            <Instagram className="h-4 w-4 shrink-0" />
            <span>{t('Follow Us on Instagram')}</span>
          </a>
          <span className="mt-1 text-xs text-[#5c5273]">© 2026 Jnana Nidhi</span>
        </div>
      </footer>

      <section aria-labelledby="website-services-title" className="bg-[#eeefe7] px-5 py-12 sm:px-8 sm:py-16 lg:px-14">
        <div className="mx-auto grid max-w-[1100px] items-center gap-8 rounded-3xl bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-[1fr_auto]">
          <div className="max-w-xl">
            <p className="bookstore-kicker"><MessageCircle className="h-4 w-4" /> {t('Website services')}</p>
            <h2 id="website-services-title" className="bookstore-display mt-3 text-3xl text-[#183629] sm:text-[40px]">
              {t('Need a website like this?')}
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#52665a] sm:text-base">
              {t('Need a website for your business? Connect with us on LinkedIn.')}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="https://linkedin.com/in/basukiran"
                target="_blank"
                rel="noreferrer"
                className="bookstore-button bookstore-button--dark"
              >
                <Linkedin className="h-4 w-4" /> {t('View my LinkedIn profile')}
              </a>
            </div>
          </div>
        </div>
      </section>
      {detailsBook && <BookDetailsDialog
        book={detailsBook}
        onClose={() => setDetailsBook(null)}
        onAddToBag={() => { const book = detailsBook; setDetailsBook(null); onAddToCart(book, 1); }}
        onRent={() => { const book = detailsBook; setDetailsBook(null); onRent(book, 1); }}
      />}
    </div>
  );
}

function BookCover({
  book,
  className,
  onClick,
  ariaLabel,
}: {
  book?: Product;
  className: string;
  onClick?: () => void;
  ariaLabel?: string;
}) {
  const coverContent = book?.coverImage ? (
    <img
      src={book.coverImage}
      alt={onClick ? '' : `${book.name} cover`}
      loading="lazy"
      onError={(event) => {
        event.currentTarget.onerror = null;
        event.currentTarget.src = getCoverPlaceholder(book.name);
      }}
      className="h-full w-full object-cover"
    />
  ) : (
    <div className="flex h-full items-center justify-center text-[#6f8c73]">
      <BookOpen className="h-10 w-10" />
    </div>
  );

  if (onClick) {
    return <button type="button" onClick={onClick} aria-label={ariaLabel} aria-pressed={className.includes('is-open')} className={`book-cover ${className} storybook-book-trigger`}>{coverContent}</button>;
  }

  return (
    <div className={`book-cover ${className}`}>
      {coverContent}
    </div>
  );
}

function BookTile({
  book,
  onAddToCart,
  onAddRentalToCart,
  isFavorite,
  onToggleFavorite,
  onRent,
}: {
  book: Product;
  onAddToCart: (product: Product, quantity?: number) => void;
  onAddRentalToCart: (product: Product, quantity?: number) => void;
  isFavorite: boolean;
  onToggleFavorite: (product: Product) => void;
  onRent: (product: Product, quantity?: number) => void;
}) {
  const { t } = useLanguage();
  const [detailsOpen, setDetailsOpen] = useState(false);
  return (
    <article className="book-tile group">
      <div className="book-tile__cover-wrap">
        <BookCover book={book} className="book-tile__cover" onClick={() => setDetailsOpen(true)} ariaLabel={`${t('View book details')}: ${book.name}`} />
        {book.isRentable && <span className="bookstore-ribbon">{t('Rentable')}</span>}
        <button
          type="button"
          onClick={() => onAddToCart(book, 1)}
          disabled={!book.inStock}
          className="book-tile__quick-add"
          aria-label={`Add ${book.name} to cart`}
        >
          <ShoppingBag className="h-4 w-4" />
        </button>
      </div>
      <div className="pt-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold text-[#6b7d6d]">{book.category}</p>
          <button
            type="button"
            onClick={() => onToggleFavorite(book)}
            aria-label={isFavorite ? `Remove ${book.name} from favorites` : `Add ${book.name} to favorites`}
            aria-pressed={isFavorite}
            title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            className="flex h-8 w-8 shrink-0 items-center justify-center text-[#6b7d6d] transition hover:text-rose-700"
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-700 text-rose-700' : ''}`} />
          </button>
        </div>
        <button type="button" onClick={() => setDetailsOpen(true)} className="mt-1 line-clamp-2 min-h-10 text-left text-sm font-semibold leading-5 text-[#20392b] hover:text-violet-800">{book.name}</button>
        <AuthorByline author={book.author} className="mt-1 text-xs text-[#68766c]" />
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="font-semibold text-[#20392b]">{formatCurrency(book.price)}</span>
          <span className="inline-flex items-center gap-1 text-xs text-[#68766c]">
            <Star className="h-3.5 w-3.5 fill-[#bd9853] text-[#bd9853]" /> {book.rating.toFixed(1)}
          </span>
        </div>
        {book.isRentable && (
          <div className="mt-3 space-y-2">
            <p className="text-[11px] font-medium text-[#68766c]">
              Rent {formatCurrency(book.rentalPrice)} · {book.rentalDurationDays} days
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => onRent(book, 1)} className="text-xs font-semibold text-[#426c4d] hover:text-[#183629]">{t('Rent now')}</button>
              <button type="button" onClick={() => onAddRentalToCart(book, 1)} className="text-xs font-semibold text-[#426c4d] hover:text-[#183629]">{t('Add rental to bag')}</button>
            </div>
          </div>
        )}
      </div>
      {detailsOpen && <BookDetailsDialog
        book={book}
        onClose={() => setDetailsOpen(false)}
        onAddToBag={() => { setDetailsOpen(false); onAddToCart(book, 1); }}
        onRent={() => { setDetailsOpen(false); onRent(book, 1); }}
      />}
    </article>
  );
}

function ValuePoint({
  number,
  title,
  text,
}: {
  number: string;
  title: string;
  text: string;
}) {
  return (
    <article>
      <span className="text-xs font-semibold text-[#a08b5e]">{number}</span>
      <h3 className="bookstore-display mt-3 text-xl text-[#20392b]">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-[#68766c]">{text}</p>
    </article>
  );
}
