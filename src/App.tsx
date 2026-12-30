import { useEffect, useRef, useState, type PointerEvent } from 'react';

import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';

import { BookstoreHomeView } from '@/views/BookstoreHomeView';
import { BookVisionIntro } from '@/components/BookVisionIntro';
import { TeamAnnouncement } from '@/components/TeamAnnouncement';
import { TeamMembershipDialog, type TeamMembership } from '@/components/TeamMembershipDialog';
import { AccountView } from '@/views/AccountView';
import { AIBuyerView } from '@/views/AIBuyerView';
import { OrdersView } from '@/views/OrdersView';
import { CartView, type CartItem } from '@/views/CartView';
import { GrowthView } from '@/views/GrowthView';
import { ActivityView } from '@/views/ActivityView';
import { PaymentApprovalView } from '@/views/PaymentApprovalView';
import { PaymentFailureView } from '@/views/PaymentFailureView';
import RentalCheckoutView from './components/RentalCheckoutView';
import RentalManagementView from './components/RentalManagementView';
import { FavoritesView } from '@/views/FavoritesView';
import { CustomersView } from '@/views/CustomersView';
import { AuthorsView } from '@/views/AuthorsView';
import { FeedbackView } from '@/views/FeedbackView';
import { MembersView } from '@/views/MembersView';

import type { Product } from '@/types';
import type { AccountUser } from '@/types';
import { toBookProduct, type BookApiRecord } from '@/lib/bookProducts';
import { apiFetch } from '@/lib/api';

type ViewKey =
  | 'dashboard'
  | 'authors'
  | 'feedback'
  | 'members'
  | 'account'
  | 'favorites'
  | 'ai-buyer'
  | 'orders'
  | 'cart'
  | 'growth'
  | 'activity'
  | 'payment-approval'
  | 'payment-failure'
  | 'rental-checkout'
  | 'rental-management'
  | 'customers';

const INTRO_SESSION_KEY = 'bookvision-intro-seen-v1';

function shouldPlayIntro() {
  if (typeof window === 'undefined') {
    return false;
  }

  try {
    return (
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      window.sessionStorage.getItem(INTRO_SESSION_KEY) !== 'true'
    );
  } catch {
    return false;
  }
}

function App() {
  const active3dCard = useRef<HTMLElement | null>(null);
  const [showIntro, setShowIntro] = useState(shouldPlayIntro);
  const [view, setView] = useState<ViewKey>('dashboard');
  const [accountUser, setAccountUser] = useState<AccountUser | null>(null);
  const [teamMembership, setTeamMembership] = useState<TeamMembership | null>(null);
  const [teamDialogOpen, setTeamDialogOpen] = useState(false);
  useEffect(() => {
    let active = true;
    const refresh = () => {
      apiFetch('/team/membership').then(async (response) => {
        if (!response.ok) throw new Error('Member count unavailable');
        const data = await response.json() as TeamMembership;
        if (active) setTeamMembership(data);
      }).catch(() => { if (active) setTeamMembership(null); });
    };
    refresh();
    const timer = window.setInterval(refresh, 30000);
    window.addEventListener('focus', refresh);
    return () => { active = false; window.clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, [accountUser?.id]);
  const [authLoading, setAuthLoading] = useState(true);
  const [favoriteBooks, setFavoriteBooks] = useState<Product[]>([]);
  const [favoritesLoading, setFavoritesLoading] = useState(false);

  const reset3dCard = () => {
    active3dCard.current?.classList.remove('is-pointer-tilting');
    active3dCard.current?.style.removeProperty('--pointer-tilt-x');
    active3dCard.current?.style.removeProperty('--pointer-tilt-y');
    active3dCard.current = null;
    document.querySelector<HTMLElement>('.bv-floating-books')?.style.removeProperty('--books-drift');
  };

  const move3dCard = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const driftX = ((event.clientX / window.innerWidth) - 0.5) * -16;
    const driftY = ((event.clientY / window.innerHeight) - 0.5) * -12;
    event.currentTarget.closest('.bv-app-shell')
      ?.querySelector<HTMLElement>('.bv-floating-books')
      ?.style.setProperty('--books-drift', `${driftX}px ${driftY}px`);
    const target = event.target instanceof Element
      ? event.target.closest<HTMLElement>('.bv-app-main .card, .bookstore-featured, .bookstore-recommendation, .bookstore-category-tile, .book-tile, .bvr-card, .bookstore-locations a')
      : null;
    if (!target) {
      reset3dCard();
      return;
    }
    if (active3dCard.current !== target) {
      reset3dCard();
      active3dCard.current = target;
      target.classList.add('is-pointer-tilting');
    }
    const rect = target.getBoundingClientRect();
    const relativeX = (event.clientX - rect.left) / rect.width - 0.5;
    const relativeY = (event.clientY - rect.top) / rect.height - 0.5;
    target.style.setProperty('--pointer-tilt-x', `${relativeX * 7}deg`);
    target.style.setProperty('--pointer-tilt-y', `${relativeY * -7}deg`);
  };

  useEffect(() => {
    let active = true;

    apiFetch('/auth/me')
      .then(async (response) => {
        if (!response.ok) {
          return null;
        }
        const data = await response.json();
        return data.user as AccountUser;
      })
      .then((user) => {
        if (active) {
          setAccountUser(user);
        }
      })
      .catch(() => {
        if (active) {
          setAccountUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setAuthLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!accountUser) {
      setFavoriteBooks([]);
      setFavoritesLoading(false);
      return;
    }

    let active = true;
    setFavoritesLoading(true);
    apiFetch('/favorites')
      .then(async (response) => {
        const data = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(data?.detail || 'Unable to load favorites.');
        }
        if (active && Array.isArray(data)) {
          setFavoriteBooks(data.map((book: BookApiRecord) => toBookProduct(book)));
        }
      })
      .catch((error: unknown) => {
        if (active) {
          console.error('Favorites load error:', error);
          setFavoriteBooks([]);
        }
      })
      .finally(() => {
        if (active) {
          setFavoritesLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [accountUser]);

  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const [selectedQuantity, setSelectedQuantity] =
    useState(1);

  const [cart, setCart] =
    useState<CartItem[]>([]);

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const [rentalProduct, setRentalProduct] =
  useState<Product | null>(null);

  const [rentalQuantity, setRentalQuantity] =
  useState(1);

  const [newRentalId, setNewRentalId] =
    useState<number | null>(null);

  const finishIntro = () => {
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, 'true');
    } catch {
      // The intro still dismisses if browser storage is unavailable.
    }

    setShowIntro(false);
  };

  // =========================
  // NAVIGATION
  // =========================

  const navigate = (v: ViewKey) => {
    setView(v);
    if (v !== 'rental-management') {
      setNewRentalId(null);
    }
    setSidebarOpen(false);
  };

  const toggleFavorite = async (product: Product) => {
    if (!accountUser) {
      navigate('account');
      return;
    }

    const isFavorite = favoriteBooks.some((book) => book.id === product.id);
    try {
      const response = await apiFetch(`/favorites/${encodeURIComponent(product.id)}`, {
        method: isFavorite ? 'DELETE' : 'POST',
      });
      if (!response.ok) {
        if (response.status === 401) {
          navigate('account');
        }
        throw new Error('Unable to update favorites.');
      }
      setFavoriteBooks((current) => isFavorite
        ? current.filter((book) => book.id !== product.id)
        : current.some((book) => book.id === product.id)
          ? current
          : [product, ...current]);
    } catch (error) {
      console.error('Favorites update error:', error);
    }
  };

  const favoriteIds = new Set(favoriteBooks.map((product) => product.id));

  const logout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } finally {
      setAccountUser(null);
      navigate('account');
    }
  };

  // =========================
  // PAYMENT APPROVAL
  // =========================

  const openPaymentApproval = (
    product: Product,
    quantity: number
  ) => {
    setSelectedProduct(product);
    setSelectedQuantity(quantity);

    setView('payment-approval');
    setSidebarOpen(false);
  };
  const openRentalCheckout = (
  product: Product,
  quantity = 1
) => {
  console.log(
    'OPENING RENTAL CHECKOUT:',
    product.name,
    quantity
  );

  setRentalProduct(product);
  setRentalQuantity(quantity);
  setView('rental-checkout');
};

  // =========================
  // ADD TO CART
  // =========================

  const addToCart = (
    product: Product,
    quantity = 1,
    mode: CartItem['mode'] = 'purchase'
  ) => {
    console.log('ADDING TO CART:', product, quantity);

    setCart((currentCart) => {
      const existingItem = currentCart.find(
        (item) =>
          item.product.id === product.id &&
          item.mode === mode
      );

      // Product already exists
      if (existingItem) {
        const newQuantity =
          existingItem.quantity + quantity;

        return currentCart.map((item) =>
          item.product.id === product.id &&
          item.mode === mode
            ? {
                ...item,
                quantity: Math.min(
                  newQuantity,
                  product.stockCount
                ),
              }
            : item
        );
      }

      // New product
      return [
        ...currentCart,
        {
          product,
          mode,
          quantity: Math.min(
            quantity,
            product.stockCount
          ),
        },
      ];
    });

    // Move straight into the existing checkout flow after adding an item.
    if (mode === 'rental') {
      openRentalCheckout(product, quantity);
    } else {
      openPaymentApproval(product, quantity);
    }
  };

  // =========================
  // UPDATE CART QUANTITY
  // =========================

  const updateCartQuantity = (
    productId: string,
    quantity: number,
    mode: CartItem['mode']
  ) => {
    setCart((currentCart) =>
      currentCart.map((item) => {
        if (item.product.id !== productId || item.mode !== mode) {
          return item;
        }

        const safeQuantity = Math.max(
          1,
          Math.min(
            quantity,
            item.product.stockCount
          )
        );

        return {
          ...item,
          quantity: safeQuantity,
        };
      })
    );
  };

  // =========================
  // REMOVE FROM CART
  // =========================

  const removeFromCart = (
    productId: string,
    mode: CartItem['mode']
  ) => {
    setCart((currentCart) =>
      currentCart.filter(
        (item) =>
          item.product.id !== productId || item.mode !== mode
      )
    );
  };

  // =========================
  // CART CHECKOUT
  // =========================

  const checkoutFromCart = (
    product: Product,
    quantity: number,
    mode: CartItem['mode']
  ) => {
    if (mode === 'rental') {
      openRentalCheckout(product, quantity);
    } else {
      openPaymentApproval(product, quantity);
    }
  };

  return (
    <>
      {showIntro && <BookVisionIntro onFinish={finishIntro} />}
      {!showIntro && <TeamAnnouncement onJoin={() => setTeamDialogOpen(true)} />}
      {teamDialogOpen && <TeamMembershipDialog user={accountUser} membership={teamMembership}
        onUpdate={setTeamMembership} onClose={() => setTeamDialogOpen(false)}
        onSignIn={() => { setTeamDialogOpen(false); navigate('account'); }} />}

      <div
        aria-hidden={showIntro}
        className="bv-app-shell flex min-h-screen"
      >
      <div className="bv-floating-books" aria-hidden="true">
        <div className="bv-floating-book bv-floating-book--one"><img src="/covers/zero-to-hero.jpg" alt="" /></div>
        <div className="bv-floating-book bv-floating-book--two"><img src="/covers/rich-dad-poor-dad.jpg" alt="" /></div>
        <div className="bv-floating-book bv-floating-book--three"><img src="/covers/wings-of-fire.jpg" alt="" /></div>
        <div className="bv-floating-book bv-floating-book--four"><img src="/covers/grit.jpg" alt="" /></div>
        <div className="bv-floating-book bv-floating-book--five"><img src="/covers/courage-to-be-disliked.jpg" alt="" /></div>
      </div>
      <div className="bv-openworld-scene" aria-hidden="true">
        <svg className="bv-openworld-city" viewBox="0 0 1440 620" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="jnana-city-sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffd5ec" stopOpacity="0" /><stop offset=".58" stopColor="#bd85d7" stopOpacity=".32" /><stop offset="1" stopColor="#6c5d9d" stopOpacity=".5" /></linearGradient>
            <linearGradient id="jnana-city-far" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#80699e" stopOpacity=".4" /><stop offset="1" stopColor="#514b79" stopOpacity=".56" /></linearGradient>
            <linearGradient id="jnana-city-near" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#564970" stopOpacity=".56" /><stop offset="1" stopColor="#342c50" stopOpacity=".78" /></linearGradient>
          </defs>
          <rect width="1440" height="620" fill="url(#jnana-city-sky)" />
          <circle cx="1132" cy="196" r="78" fill="#fff1cd" opacity=".22" />
          <path d="M0 440V318h52v-36h32v96h43V251h62v67h28v-98h50v147h46v-72h80v112h39V286h47v-42h44v96h49v-71h75v131h31V286h54v-62h48v91h47v-49h67v133h41V266h54v-37h45v100h42V278h60v114h48V266h46v-70h49v128h53v-70h67v186h70v188H0Z" fill="url(#jnana-city-far)" />
          <path d="M0 472V390h71v-26h53v108h47V341h75v82h38v-67h53v120h50V367h74v115h43V324h84v68h41v-47h72v105h47V372h60v101h56V330h83v75h39v-52h64v110h53V346h78v97h49V370h82v105h45v-79h76v102h64v122H0Z" fill="url(#jnana-city-near)" />
          <g fill="#ffdb9e" opacity=".52">
            <path d="M153 358h7v13h-7zm22 0h7v13h-7zm0 23h7v13h-7zm301-16h7v14h-7zm21 0h7v14h-7zm0 27h7v14h-7zm144-27h7v13h-7zm24 0h7v13h-7zm0 25h7v13h-7zm307-10h7v14h-7zm25 0h7v14h-7zm0 27h7v14h-7zm190-18h7v15h-7zm23 0h7v15h-7z" />
          </g>
          <path d="M0 488q252-42 496 3t464-3 480 0v132H0Z" fill="#3d365e" opacity=".72" />
        </svg>
        <div className="bv-openworld-road"><span /><span /><span /></div>
        <i className="bv-openworld-light bv-openworld-light--one" />
        <i className="bv-openworld-light bv-openworld-light--two" />
        <i className="bv-openworld-light bv-openworld-light--three" />
      </div>

      {/* SIDEBAR */}
      <Sidebar
        current={view}
        onNavigate={navigate}
        open={sidebarOpen}
        isAdmin={accountUser?.is_admin === true}
        onClose={() =>
          setSidebarOpen(false)
        }
      />

      <div className="flex min-w-0 flex-1 flex-col">

        {/* TOPBAR */}
        <Topbar
          view={view}
          teamCount={teamMembership?.count ?? null}
          onTeam={() => setTeamDialogOpen(true)}
          onMenu={() =>
            setSidebarOpen(true)
          }
          user={accountUser}
          onAccount={() => navigate('account')}
          onLogout={logout}
          onNavigate={navigate}
        />

        <main onPointerMove={move3dCard} onPointerLeave={reset3dCard} className={`bv-app-main flex-1 overflow-y-auto scrollbar-thin ${
          view === 'dashboard' ? '' : 'p-4 sm:p-6'
        }`}>

          <div
            key={view}
            className="animate-fade-in"
          >

            {/* ========================= */}
            {/* DASHBOARD */}
            {/* ========================= */}

            {view === 'dashboard' && (
              <BookstoreHomeView
                onNavigate={navigate}
                onAddToCart={addToCart}
                onAddRentalToCart={(product, quantity = 1) =>
                  addToCart(product, quantity, 'rental')
                }
                onRent={openRentalCheckout}
                favoriteIds={favoriteIds}
                onToggleFavorite={toggleFavorite}
              />
            )}

            {view === 'authors' && (
              <AuthorsView
                onBuy={(product) => openPaymentApproval(product, 1)}
                onRent={(product) => openRentalCheckout(product, 1)}
              />
            )}

            {view === 'feedback' && <FeedbackView user={accountUser} onSignIn={() => navigate('account')} />}
            {view === 'members' && <MembersView user={accountUser} onSignIn={() => navigate('account')} onJoin={() => setTeamDialogOpen(true)} />}

            {view === 'account' && (
              <AccountView
                user={accountUser}
                authLoading={authLoading}
                onAuthenticated={(user) => {
                  setAccountUser(user);
                  navigate('account');
                }}
                onLogout={logout}
              />
            )}

            {view === 'customers' && <CustomersView />}

            {/* ========================= */}
            {/* AI BUYER */}
            {/* ========================= */}

            {view === 'ai-buyer' && (
              <AIBuyerView
  onNavigate={navigate}
  onProductSelect={openPaymentApproval}
  onAddToCart={addToCart}
  onAddRentalToCart={(product, quantity = 1) =>
    addToCart(product, quantity, 'rental')
  }
  onRent={openRentalCheckout}
  favoriteIds={favoriteIds}
  onToggleFavorite={toggleFavorite}
/>
            )}

            {view === 'favorites' && (
              <FavoritesView
                user={accountUser}
                loading={favoritesLoading}
                products={favoriteBooks}
                onNavigate={navigate}
                onToggleFavorite={toggleFavorite}
                onAddToCart={addToCart}
                onAddRentalToCart={(product, quantity = 1) =>
                  addToCart(product, quantity, 'rental')
                }
                onRent={openRentalCheckout}
              />
            )}

            {/* ========================= */}
            {/* ORDERS */}
            {/* ========================= */}

            {view === 'orders' && (
              <OrdersView
                onManageRentals={() => navigate('rental-management')}
              />
            )}

            {/* ========================= */}
            {/* CART */}
            {/* ========================= */}

            {view === 'cart' && (
              <CartView
                cart={cart}
                onUpdateQuantity={
                  updateCartQuantity
                }
                onRemove={
                  removeFromCart
                }
                onCheckout={
                  checkoutFromCart
                }
              />
            )}

            {view === 'rental-management' && (
  <RentalManagementView
    onBack={() => navigate('ai-buyer')}
    newlyCreatedRentalId={newRentalId}
    isAdmin={accountUser?.is_admin === true}
  />
)}

            {/* ========================= */}
            {/* GROWTH */}
            {/* ========================= */}

            {view === 'growth' && (
              <GrowthView />
            )}

            {/* ========================= */}
            {/* ACTIVITY */}
            {/* ========================= */}

            {view === 'activity' && (
              <ActivityView />
            )}

            {/* ========================= */}
            {/* PAYMENT APPROVAL */}
            {/* ========================= */}

            {view === 'payment-approval' &&
              selectedProduct && (
                <PaymentApprovalView
                  onNavigate={navigate}
                  product={selectedProduct}
                  quantity={selectedQuantity}
                  user={accountUser}
                />
              )}

              {view === 'rental-checkout' && rentalProduct && (
  <RentalCheckoutView
    product={rentalProduct}
    quantity={rentalQuantity}
    onBack={() => navigate('ai-buyer')}
    onSuccess={(data) => {
      setNewRentalId(Number(data.rental_id));
      navigate('rental-management');
    }}
  />
)}

            {/* ========================= */}
            {/* PAYMENT FAILURE */}
            {/* ========================= */}

            {view === 'payment-failure' && (
              <PaymentFailureView
                onNavigate={navigate}
              />
            )}

          </div>

        </main>
      </div>
      </div>
    </>
  );
}

export default App;
