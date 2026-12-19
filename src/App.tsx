import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Route, Routes, useNavigate } from 'react-router';
import { LoginGate } from './components/LoginGate';
import { ANIMAL_ARCHETYPES } from './data/personalities';
import { isCloudAuth, logOut, restoreSession, updateProfile } from './lib/auth';
import type { AuthMode } from './components/AuthModal';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { SiteFooter } from './components/layout/SiteFooter';
import { SiteHeader } from './components/layout/SiteHeader';
import { KitDrawer } from './components/KitDrawer';
import { DEFAULT_COMMUNITY_POSTS } from './data/community';
import { DEFAULT_EVENTS } from './data/events';
import { PET_PROFILES } from './data/pets';
import { applyAmazonAffiliateTag, DEFAULT_AMAZON_TAG, DEFAULT_PRODUCTS } from './data/products';
import HomePage from './pages/HomePage';
import { ROUTES } from './routes';
import { AffiliateProduct, AuthUser, CommunityPost, Currency, PetEvent, QuizAnswers } from './types';
import { evaluatePetMatches } from './utils/matchingAlgorithm';

const named = <T,>(loader: () => Promise<T>, pick: (m: T) => React.ComponentType<any>) =>
  lazy(() => loader().then((m) => ({ default: pick(m) })));

const MatchPage = lazy(() => import('./pages/MatchPage'));
const PetsPage = lazy(() => import('./pages/PetsPage'));
const PetDetailPage = lazy(() => import('./pages/PetDetailPage'));
const ComparePage = lazy(() => import('./pages/ComparePage'));
const GearPage = lazy(() => import('./pages/GearPage'));
const GearAdminPage = lazy(() => import('./pages/GearAdminPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const SimplePage = lazy(() => import('./pages/SimplePage'));
const CreditsPage = lazy(() => import('./pages/CreditsPage'));
const PetPersonalityQuiz = named(() => import('./components/PetPersonalityQuiz'), (m) => m.PetPersonalityQuiz);
const CommunityHub = named(() => import('./components/CommunityHub'), (m) => m.CommunityHub);
const EventsHub = named(() => import('./components/EventsHub'), (m) => m.EventsHub);
const AuthModal = named(() => import('./components/AuthModal'), (m) => m.AuthModal);

function PageFallback() {
  return (
    <div className="page-loading" role="status" aria-live="polite">
      <span className="page-loading__dot" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}

const STORAGE_PRODUCTS_KEY = 'petitright_affiliate_products_v5';
const STORAGE_AMAZON_TAG_KEY = 'petitright_amazon_tag_v1';
const STORAGE_KIT_KEY = 'petitright_starter_kit_v1';
const STORAGE_OWNED_KEY = 'petitright_owned_checklist_v1';
const STORAGE_SESSION_KEY = 'petitright_session_v1';
const STORAGE_COMMUNITY_KEY = 'petitright_community_posts_v3';
const STORAGE_EVENTS_KEY = 'petitright_events_v1';
const STORAGE_CURRENCY_KEY = 'petitright_currency_v1';
const STORAGE_QUIZ_DONE_KEY = 'petitright_quiz_done_v1';

const DEFAULT_ANSWERS: QuizAnswers = {
  identity: 'female',
  householdSize: '2',
  householdMembers: 'adults_only',
  workStatus: 'hybrid',
  homeType: 'apartment',
  floorLevel: '4-10',
  hasElevator: true,
  hasSafetySetup: true,
  dailyTimeMinutes: '45',
  monthlyBudgetTier: 'moderate',
  cleanlinessTolerance: 'moderate',
};

export function App() {
  const [currency, setCurrency] = useState<Currency>(() => {
    try {
      return localStorage.getItem(STORAGE_CURRENCY_KEY) === 'USD' ? 'USD' : 'INR';
    } catch {
      return 'INR';
    }
  });
  const [answers, setAnswers] = useState<QuizAnswers>(DEFAULT_ANSWERS);
  const [showKitModal, setShowKitModal] = useState(false);

  const [products, setProducts] = useState<AffiliateProduct[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PRODUCTS_KEY);
      if (saved) {
        // Older saves have no photos: fill them in from the defaults.
        const parsed: AffiliateProduct[] = JSON.parse(saved);
        return parsed.map((p) => (p.imageUrl ? p : { ...p, imageUrl: DEFAULT_PRODUCTS.find((d) => d.id === p.id)?.imageUrl }));
      }
    } catch {
      // ignore
    }
    return DEFAULT_PRODUCTS;
  });

  const [amazonTag, setAmazonTag] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_AMAZON_TAG_KEY) || DEFAULT_AMAZON_TAG;
    } catch {
      return DEFAULT_AMAZON_TAG;
    }
  });

  const [kitIds, setKitIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KIT_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return ['prod-cat-litter-box', 'prod-cat-balcony-net'];
  });

  const [ownedIds, setOwnedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_OWNED_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });

  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SESSION_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return null;
  });

  const [authDialog, setAuthDialog] = useState<{ mode: AuthMode; reason?: string } | null>(null);

  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_COMMUNITY_KEY);
      if (saved) {
        // Migrate the renamed topic ('Pet Personality' → 'Personality Check') in saved posts.
        return (JSON.parse(saved) as Array<CommunityPost | (Omit<CommunityPost, 'topic'> & { topic: string })>).map(
          (p) => (p.topic === 'Pet Personality' ? { ...p, topic: 'Personality Check' } : p) as CommunityPost
        );
      }
    } catch {
      // ignore
    }
    return DEFAULT_COMMUNITY_POSTS;
  });

  const [events, setEvents] = useState<PetEvent[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_EVENTS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return DEFAULT_EVENTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CURRENCY_KEY, currency);
    } catch {
      // ignore
    }
  }, [currency]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PRODUCTS_KEY, JSON.stringify(products));
    } catch {
      // ignore
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_AMAZON_TAG_KEY, amazonTag);
    } catch {
      // ignore
    }
  }, [amazonTag]);

  const taggedProducts = useMemo(
    () =>
      products.map((p) => ({
        ...p,
        affiliateUrl: applyAmazonAffiliateTag(p.affiliateUrl, amazonTag),
      })),
    [products, amazonTag]
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KIT_KEY, JSON.stringify(kitIds));
    } catch {
      // ignore
    }
  }, [kitIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_OWNED_KEY, JSON.stringify(ownedIds));
    } catch {
      // ignore
    }
  }, [ownedIds]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(STORAGE_SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }, [currentUser]);

  // On the live site, trust only a valid Supabase session (not a stale copy in localStorage).
  useEffect(() => {
    if (!isCloudAuth) return;
    let alive = true;
    restoreSession()
      .then((u) => alive && setCurrentUser(u))
      .catch(() => alive && setCurrentUser(null));
    return () => {
      alive = false;
    };
  }, []);

  const handleSignOut = () => {
    setCurrentUser(null);
    void logOut();
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COMMUNITY_KEY, JSON.stringify(communityPosts));
    } catch {
      // ignore
    }
  }, [communityPosts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_EVENTS_KEY, JSON.stringify(events));
    } catch {
      // ignore
    }
  }, [events]);

  const handleUpdateUserCity = (nextCity: string) => {
    if (!currentUser) return;
    const updatedUser: AuthUser = { ...currentUser, city: nextCity };
    setCurrentUser(updatedUser);
    void updateProfile(currentUser.id, { city: nextCity });
  };

  const handleSavePersonalityResult = (archetypeId: string, percent: number) => {
    if (!currentUser) return;
    const updatedUser: AuthUser = {
      ...currentUser,
      savedPersonalityId: archetypeId,
      savedPersonalityPercent: percent,
    };
    setCurrentUser(updatedUser);
    void updateProfile(currentUser.id, {
      savedPersonalityId: archetypeId,
      savedPersonalityPercent: percent,
    });
  };

  const [quizDone, setQuizDone] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_QUIZ_DONE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const markQuizDone = () => {
    setQuizDone(true);
    try {
      localStorage.setItem(STORAGE_QUIZ_DONE_KEY, '1');
    } catch {
      /* storage unavailable */
    }
  };

  const matchResults = useMemo(() => evaluatePetMatches(answers, PET_PROFILES), [answers]);

  const handleToggleKit = (productId: string) => {
    setKitIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleToggleOwned = (productId: string) => {
    setOwnedIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const navigate = useNavigate();

  const handleSelectPetDetails = (petId: string) => navigate(ROUTES.pet(petId));
  const requireAuth = (mode: AuthMode, reason?: string) => setAuthDialog({ mode, reason });

  const kitProducts = taggedProducts.filter((p) => kitIds.includes(p.id));

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <ScrollToTop />

      <SiteHeader
        currency={currency}
        onCurrencyChange={setCurrency}
        kitCount={kitProducts.length}
        onOpenKit={() => setShowKitModal(true)}
        user={currentUser}
        onLogin={() => setAuthDialog({ mode: 'login' })}
        onSignup={() => setAuthDialog({ mode: 'signup' })}
        onSignOut={handleSignOut}
      />

      <main id="main-content" className="container site-main" tabIndex={-1}>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route
              path={ROUTES.home}
              element={<HomePage currency={currency} posts={communityPosts} products={taggedProducts} />}
            />
            <Route
              path={ROUTES.match}
              element={
                <MatchPage
                  userName={currentUser?.name}
                  answers={answers}
                  onChangeAnswers={setAnswers}
                  currency={currency}
                  matchResults={matchResults}
                  onComplete={markQuizDone}
                  onCompare={(ids) => navigate(ROUTES.compareWith(ids))}
                />
              }
            />
            <Route
              path={ROUTES.personality}
              element={
                <SimplePage title="Personality check" description="A playful quiz that matches your personality with a pet.">
                  <LoginGate
                    user={currentUser}
                    feature="the Personality Check"
                    blurb="16 quick questions, 36 animal personalities and a celebratory Insta Story card of your match. Your result is saved to your account."
                    previewImages={ANIMAL_ARCHETYPES.slice(0, 6).map((a) => a.imageUrl)}
                    onRequireAuth={requireAuth}
                  >
                  <PetPersonalityQuiz
                    user={currentUser}
                    onRequireAuth={requireAuth}
                    onSavePersonalityResult={handleSavePersonalityResult}
                    onSelectPetDetails={handleSelectPetDetails}
                    onGoToDeserveQuiz={() => navigate(ROUTES.match)}
                  />
                  </LoginGate>
                </SimplePage>
              }
            />
            <Route
              path={ROUTES.pets}
              element={<PetsPage currency={currency} matchResults={quizDone ? matchResults : undefined} />}
            />
            <Route
              path="/pets/:petId"
              element={
                <PetDetailPage
                  products={taggedProducts}
                  currency={currency}
                  matchResults={quizDone ? matchResults : undefined}
                  kitIds={kitIds}
                  onToggleKit={handleToggleKit}
                  ownedIds={ownedIds}
                  onToggleOwned={handleToggleOwned}
                />
              }
            />
            <Route
              path={ROUTES.compare}
              element={<ComparePage currency={currency} matchResults={quizDone ? matchResults : undefined} />}
            />
            <Route
              path={ROUTES.community}
              element={
<div className="page">
                  <CommunityHub
                    user={currentUser}
                    posts={communityPosts}
                    onSavePosts={setCommunityPosts}
                    onUpdateUserCity={handleUpdateUserCity}
                    onRequireAuth={requireAuth}
                  />
                </div>
              }
            />
            <Route
              path={ROUTES.events}
              element={
                <div className="page">
                  <EventsHub
                    user={currentUser}
                    events={events}
                    onSaveEvents={setEvents}
                    onRequireAuth={requireAuth}
                  />
                </div>
              }
            />
            <Route
              path={ROUTES.gear}
              element={
                <LoginGate
                    user={currentUser}
                    feature="Pet Gear"
                    blurb="Vet-checked essentials for every pet, from harnesses to aquarium kits, with honest picks and a starter-kit builder."
                    previewImages={taggedProducts.filter((p) => p.imageUrl).slice(0, 6).map((p) => p.imageUrl!)}
                    onRequireAuth={requireAuth}
                  >
                    <GearPage products={taggedProducts} currency={currency} kitIds={kitIds} onToggleKit={handleToggleKit} />
                  </LoginGate>
              }
            />
            <Route
              path="/admin/gear"
              element={
                <LoginGate
                  user={currentUser}
                  feature="Gear admin"
                  blurb="Manage the Pet Gear catalogue and affiliate links."
                  previewImages={[]}
                  onRequireAuth={requireAuth}
                >
                <GearAdminPage
                  products={taggedProducts}
                  amazonTag={amazonTag}
                  onChangeAmazonTag={setAmazonTag}
                  onSaveProducts={setProducts}
                  onResetDefaults={() => setProducts(DEFAULT_PRODUCTS)}
                />
                </LoginGate>
              }
            />
            <Route path={ROUTES.credits} element={<CreditsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>

      <KitDrawer
        open={showKitModal}
        onClose={() => setShowKitModal(false)}
        items={kitProducts}
        currency={currency}
        onRemove={handleToggleKit}
        onBrowse={() => {
          setShowKitModal(false);
          navigate(ROUTES.gear);
        }}
      />

      {authDialog && (
        <Suspense fallback={null}>
          <AuthModal
            initialMode={authDialog.mode}
            reasonBanner={authDialog.reason}
            onClose={() => setAuthDialog(null)}
            onAuthenticated={(user: AuthUser) => {
              setCurrentUser(user);
              setAuthDialog(null);
            }}
          />
        </Suspense>
      )}

      <SiteFooter currency={currency} onCurrencyChange={setCurrency} />
    </div>
  );
}

export default App;
