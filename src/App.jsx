import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';

// Context Providers
import { ThemeProvider } from './context/ThemeContext';
import { AccessibilityProvider } from './context/AccessibilityContext';
import { useAccessibility } from './context/useAccessibility';
import { AppProvider } from './context/AppContext';
import { VoiceGuideProvider } from './context/VoiceGuideContext';
import { ChildAccountProvider } from './context/ChildAccountContext';
import { useChildAccount } from './context/useChildAccount';
import { ProfileProvider } from './context/ProfileContext';
import { I18nProvider } from './context/I18nContext';
import { RewardsStore } from './services/RewardsStore';

// Components
import Layout from './components/layout/Layout';
import OfflineDetector from './components/common/OfflineDetector';
import InstallPrompt from './components/common/InstallPrompt';
import LoadingSpinner from './components/common/LoadingSpinner';
import ErrorBoundary from './components/common/ErrorBoundary';
import RouteErrorBoundary from './components/common/RouteErrorBoundary';
import AIAssistant from './components/AIAssistant/AIAssistant';
import { ROUTES } from './routes';
import UpdatePreviewBanner from './components/UpdatePreview/UpdatePreviewBanner';
import CaptionDisplay from './components/accessibility/CaptionDisplay';
import SessionTimeoutOverlay from './components/session/SessionTimeoutOverlay';
import LearningTimeTracker from './components/common/LearningTimeTracker';
import { DeveloperService } from './services/DeveloperService';
import {
  ALPHABET_ARCADE_GAMES,
  SHAPES_ARCADE_GAMES,
  MUSIC_ARCADE_GAMES,
  CO_OP_ARCADE_GAMES,
} from './data/arcadeGamesData';
import { isChunkLoadError, reloadOnceForChunkLoad } from './utils/chunkLoadRecovery';
import { dispatchPwaSafeUpdateMoment } from './pwa/register';

// Lazy load pages with error handling
const lazyWithErrorHandler = (importFn) => {
  return lazy(() => {
    return importFn().catch(error => {
      console.error('Lazy loading failed:', error);
      if (isChunkLoadError(error)) reloadOnceForChunkLoad();
      throw error;
    });
  });
};

// Lazy load pages
const Home = lazyWithErrorHandler(() => import('./pages/Home/Home'));
const MissionPage = lazyWithErrorHandler(() => import('./pages/Mission/MissionPage'));
const Learn = lazyWithErrorHandler(() => import('./pages/Learn/Learn'));
const Games = lazyWithErrorHandler(() => import('./pages/Games/Games'));
const Welcome = lazyWithErrorHandler(() => import('./pages/Welcome/Welcome'));
const GraduationPage = lazyWithErrorHandler(() => import('./pages/Graduation/GraduationPage'));

const BibleTime = lazyWithErrorHandler(() => import('./pages/BibleTime/BibleTime'));
const BibleStoryReader = lazyWithErrorHandler(() => import('./pages/BibleTime/BibleStoryReader'));

const ScienceLab = lazyWithErrorHandler(() => import('./pages/ScienceLab/ScienceLab'));
const WaterCycle = lazyWithErrorHandler(() => import('./pages/ScienceLab/WaterCycle'));
const PartsOfAPlant = lazyWithErrorHandler(() => import('./pages/ScienceLab/PartsOfAPlant'));
const SolarSystem = lazyWithErrorHandler(() => import('./pages/ScienceLab/SolarSystem'));

const GhanaExplorer = lazyWithErrorHandler(() => import('./pages/GhanaExplorer/GhanaExplorer'));
const GhanaLanguages = lazyWithErrorHandler(() => import('./pages/GhanaLanguages/GhanaLanguages'));

const ShapesHome = lazyWithErrorHandler(() => import('./pages/Shapes/ShapesHome'));
const ShapeLesson = lazyWithErrorHandler(() => import('./pages/Shapes/ShapeLesson'));
const ColoursHome = lazyWithErrorHandler(() => import('./pages/Colours/ColoursHome'));
const ColourLesson = lazyWithErrorHandler(() => import('./pages/Colours/ColourLesson'));
const Profile = lazyWithErrorHandler(() => import('./pages/Profile/Profile'));
const Settings = lazyWithErrorHandler(() => import('./pages/Settings/Settings'));
const TutorPage = lazyWithErrorHandler(() => import('./pages/Tutor/TutorPage'));
const ParentZone = lazyWithErrorHandler(() => import('./pages/ParentZone/ParentZone'));
const TeacherDashboard = lazyWithErrorHandler(() => import('./pages/Teacher/TeacherDashboard'));
const NotFound = lazyWithErrorHandler(() => import('./pages/NotFound/NotFound'));

const WordBuilder = lazyWithErrorHandler(() => import('./pages/Reading/WordBuilderPage'));
const SightWords = lazyWithErrorHandler(() => import('./pages/Reading/SightWordsPage'));

const StoriesHome = lazyWithErrorHandler(() => import('./pages/Stories/StoriesHome'));
const StoryReader = lazyWithErrorHandler(() => import('./pages/Stories/StoryReaderPage'));
const VideoLibrary = lazyWithErrorHandler(() => import('./pages/Videos/VideoLibrary'));

const AlphabetHome = lazyWithErrorHandler(() => import('./pages/Alphabet/AlphabetHome'));
const LessonPage = lazyWithErrorHandler(() => import('./pages/Alphabet/LessonPage'));
const TracingPage = lazyWithErrorHandler(() => import('./pages/Alphabet/TracingPage'));

const AlphabetGames = lazyWithErrorHandler(() => import('./pages/Games/AlphabetGames'));
const ArcadeGamePage = lazyWithErrorHandler(() => import('./pages/Games/ArcadeGamePage'));
const ShapesGames = lazyWithErrorHandler(() => import('./pages/Shapes/ShapesGames'));

// Arcade game metadata stays eager: the route elements need it before the
// lazily loaded game page resolves, and the data set is intentionally small.

const NumbersHome = lazyWithErrorHandler(() => import('./pages/Numbers/NumbersHome'));
const NumberLesson = lazyWithErrorHandler(() => import('./pages/Numbers/NumberLesson'));
const NumberTracing = lazyWithErrorHandler(() => import('./pages/Numbers/NumberTracing'));
const NumbersGames = lazyWithErrorHandler(() => import('./pages/Numbers/NumbersGames'));
const GameTemplate = lazyWithErrorHandler(() => import('./pages/Numbers/GameTemplate'));
const AnimalSafari = lazyWithErrorHandler(() => import('./pages/AnimalSafari/AnimalSafari'));
const MusicLibrary = lazyWithErrorHandler(() => import('./pages/Music/MusicLibrary'));
const SongPlayer = lazyWithErrorHandler(() => import('./pages/Music/SongPlayer'));
const KaraokePlayer = lazyWithErrorHandler(() => import('./pages/Music/KaraokePlayer'));
const MusicGames = lazyWithErrorHandler(() => import('./pages/Music/MusicGames'));
const RecordVoice = lazyWithErrorHandler(() => import('./pages/Music/RecordVoice'));
const Drawing = lazyWithErrorHandler(() => import('./pages/Drawing/Drawing'));
const PortfolioPage = lazyWithErrorHandler(() => import('./pages/Portfolio/PortfolioPage'));
const StickersPage = lazyWithErrorHandler(() => import('./pages/Stickers/StickersPage'));
const RewardsPage = lazyWithErrorHandler(() => import('./pages/Rewards/RewardsPage'));
const RevisionPage = lazyWithErrorHandler(() => import('./pages/Revision/RevisionPage'));
const CameraHuntPage = lazyWithErrorHandler(() => import('./pages/CameraHunt/CameraHuntPage'));
const NumberStories = lazyWithErrorHandler(() => import('./pages/Numbers/NumberStories'));
const NumberStoryReader = lazyWithErrorHandler(() => import('./pages/Numbers/NumberStoryReader'));
const NumbersMastery = lazyWithErrorHandler(() => import('./pages/Numbers/NumbersMastery'));
const MathsHome = lazyWithErrorHandler(() => import('./pages/Maths/MathsHome'));
const Addition = lazyWithErrorHandler(() => import('./pages/Maths/Addition'));
const Subtraction = lazyWithErrorHandler(() => import('./pages/Maths/Subtraction'));
const Counting = lazyWithErrorHandler(() => import('./pages/Maths/Counting'));
const CompareNumbers = lazyWithErrorHandler(() => import('./pages/Maths/CompareNumbers'));

// Auth Pages
const LoginPage = lazyWithErrorHandler(() => import('./pages/Auth/LoginPage'));
const RegisterPage = lazyWithErrorHandler(() => import('./pages/Auth/RegisterPage'));
const DeveloperLogin = lazyWithErrorHandler(() => import('./pages/Auth/DeveloperLogin'));
const DeveloperForgotPassword = lazyWithErrorHandler(() => import('./pages/Auth/DeveloperForgotPassword'));
const DeveloperResetPassword = lazyWithErrorHandler(() => import('./pages/Auth/DeveloperResetPassword'));
const SupportPage = lazyWithErrorHandler(() => import('./pages/Auth/SupportPage'));
const ResetCredentialPage = lazyWithErrorHandler(() => import('./pages/Auth/ResetCredentialPage'));
const DeveloperDashboard = lazyWithErrorHandler(() => import('./pages/Developer/DeveloperDashboard'));
const DataDebug = lazyWithErrorHandler(() => import('./components/DataDebug/DataDebug'));
const TestSupabase = lazyWithErrorHandler(() => import('./pages/Developer/TestSupabase'));

// Developer protected route helper
const DeveloperProtectedRoute = ({ children }) => {
  const [state, setState] = React.useState({ loading: true, ok: false });

  useEffect(() => {
    let mounted = true;
    const verify = async () => {
      const hasToken = !!DeveloperService.getSessionToken();
      if (!hasToken) {
        if (mounted) setState({ loading: false, ok: false });
        return;
      }
      const ok = await DeveloperService.verifySessionToken();
      if (mounted) setState({ loading: false, ok });
    };
    verify();
    return () => { mounted = false; };
  }, []);

  if (state.loading) return <LoadingSpinner />;
  return state.ok ? children : <Navigate to="/developer-login" replace />;
};

const AssistantGate = () => {
  const location = useLocation();
  if (
    location.pathname === ROUTES.LOGIN
    || location.pathname === ROUTES.REGISTER
    || location.pathname === ROUTES.TUTOR
    || location.pathname.startsWith('/music/karaoke/')
  ) return null;
  return <AIAssistant />;
};

const PwaSafeUpdatePoint = () => {
  const location = useLocation();

  useEffect(() => {
    const timeoutId = window.setTimeout(dispatchPwaSafeUpdateMoment, 750);
    return () => window.clearTimeout(timeoutId);
  }, [location.key]);

  return null;
};

const AppContent = () => {
  const { activeChild, isAuthenticated, loading } = useChildAccount();

  useEffect(() => {
    if (loading) return undefined;

    const applyRewardTheme = () => {
      const themeId = isAuthenticated
        ? RewardsStore.getActiveTheme(activeChild?.childId)
        : null;
      if (themeId) document.body.dataset.rewardTheme = themeId;
      else delete document.body.dataset.rewardTheme;
    };

    applyRewardTheme();
    window.addEventListener('makenna-reward-theme-change', applyRewardTheme);
    return () => window.removeEventListener('makenna-reward-theme-change', applyRewardTheme);
  }, [activeChild?.childId, isAuthenticated, loading]);

  useEffect(() => {
    if (loading) return undefined;

    const splash = document.getElementById('pwa-splash');
    if (!splash) return undefined;

    splash.classList.add('pwa-splash--exit');
    const timeoutId = window.setTimeout(() => splash.remove(), 350);
    return () => window.clearTimeout(timeoutId);
  }, [loading]);

  // Theme application lives in ThemeProvider. A second copy here ignored the
  // saved "auto" mode and could remove the dark class right after Settings
  // applied it, so a device in dark mode still showed a light app.

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <BrowserRouter future={{
      v7_startTransition: true,
      v7_relativeSplatPath: true
    }}>
      <OfflineDetector />
      <PwaSafeUpdatePoint />
      <LearningTimeTracker />
      <CaptionDisplay />
      <SessionTimeoutOverlay />
      <InstallPrompt />
      <VoiceGuideProvider>
        <AssistantGate />
        <UpdatePreviewBanner />
        <RouteErrorBoundary>
          <AnimatePresence mode="wait">
            <Suspense fallback={<LoadingSpinner />}>
              <Routes>
              {/* Public Auth Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/support" element={<SupportPage />} />
              <Route path="/reset-credential" element={<ResetCredentialPage />} />
              
              {/* Hidden Developer Routes (not in navigation) */}
              <Route path="/developer-login" element={<DeveloperLogin />} />
              <Route path="/developer-forgot-password" element={<DeveloperForgotPassword />} />
              <Route path="/developer-reset-password" element={<DeveloperResetPassword />} />
              <Route 
                path="/developer" 
                element={
                  <DeveloperProtectedRoute>
                    <DeveloperDashboard />
                  </DeveloperProtectedRoute>
                } 
              />
              <Route
                path="/developer/test-supabase"
                element={
                  <DeveloperProtectedRoute>
                    <TestSupabase />
                  </DeveloperProtectedRoute>
                }
              />
              <Route
                path="/debug"
                element={
                  <DeveloperProtectedRoute>
                    <DataDebug />
                  </DeveloperProtectedRoute>
                }
              />
              
              {isAuthenticated ? (
                <>
                  <Route path={ROUTES.TUTOR} element={<TutorPage />} />
                  <Route path="/" element={<Layout />}>
                    <Route index element={<Home />} />
                  <Route path="mission" element={<MissionPage />} />
                  <Route path="welcome" element={<Welcome />} />
                  <Route path="learn" element={<Learn />} />
                  <Route path="games" element={<Games />} />
                  <Route path="videos" element={<VideoLibrary />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="settings" element={<Settings />} />
                  <Route path="parent-zone" element={<ParentZone />} />
                  <Route path="teacher" element={<TeacherDashboard />} />
                  <Route path="alphabet" element={<AlphabetHome />} />
                  <Route path="alphabet/lesson/:letterId" element={<LessonPage />} />
                  <Route path="alphabet/trace/:letterId/:mode?" element={<TracingPage />} />
                  <Route path="games/alphabet" element={<AlphabetGames />} />
                  <Route
                    path="games/alphabet/:gameId"
                    element={
                      <ArcadeGamePage
                        collection={ALPHABET_ARCADE_GAMES}
                        fallbackPath="/games/alphabet"
                        aliases={{ bingo: 'alphabet-bingo', order: 'alphabet-order' }}
                      />
                    }
                  />
                  <Route path="shapes" element={<ShapesHome />} />
                  <Route path="games/shapes" element={<ShapesGames />} />
                  <Route
                    path="games/shapes/:gameId"
                    element={
                      <ArcadeGamePage
                        collection={SHAPES_ARCADE_GAMES}
                        fallbackPath="/games/shapes"
                      />
                    }
                  />
                  <Route path="shapes/lesson/:shapeId" element={<ShapeLesson />} />
                  <Route path="animal-safari" element={<AnimalSafari />} />
                  <Route path="music" element={<MusicLibrary />} />
                  <Route path="music/:songId" element={<SongPlayer />} />
                  <Route path="music/karaoke/:songId" element={<KaraokePlayer />} />
                  <Route path="music/record/:songId" element={<RecordVoice />} />
                  <Route path="music/games" element={<MusicGames />} />
                  <Route
                    path="music/games/:gameId"
                    element={
                      <ArcadeGamePage
                        collection={MUSIC_ARCADE_GAMES}
                        fallbackPath="/music/games"
                      />
                    }
                  />
                  <Route path="drawing" element={<Drawing />} />
                  <Route path="portfolio" element={<PortfolioPage />} />
                  <Route path="stickers" element={<StickersPage />} />
                  <Route path="rewards" element={<RewardsPage />} />
                  <Route path="revision" element={<RevisionPage />} />
                  <Route path="camera-hunt" element={<CameraHuntPage />} />
                  <Route
                    path="games/coop/:gameId"
                    element={
                      <ArcadeGamePage
                        collection={CO_OP_ARCADE_GAMES}
                        fallbackPath="/games"
                      />
                    }
                  />
                  <Route path="reading/word-builder" element={<WordBuilder />} />
                  <Route path="reading/sight-words" element={<SightWords />} />
                  <Route path="stories" element={<StoriesHome />} />
                  <Route path="story/:storyId" element={<StoryReader />} />
                  <Route path="graduation" element={<GraduationPage />} />
                  <Route path="bible-time" element={<BibleTime />} />
                  <Route path="bible-time/:storyId" element={<BibleStoryReader />} />
                  <Route path="science-lab" element={<ScienceLab />} />
                  <Route path="science-lab/water-cycle" element={<WaterCycle />} />
                  <Route path="science-lab/parts-of-a-plant" element={<PartsOfAPlant />} />
                  <Route path="science-lab/solar-system" element={<SolarSystem />} />
                  <Route path="ghana-explorer" element={<GhanaExplorer />} />
                  <Route path="ghana-languages" element={<GhanaLanguages />} />
                  <Route path="numbers" element={<NumbersHome />} />
                  <Route path="numbers/lesson/:numberId" element={<NumberLesson />} />
                  <Route path="numbers/trace/:numberId" element={<NumberTracing />} />
                  <Route path="numbers/games" element={<NumbersGames />} />
                  <Route path="numbers/game/:gameId" element={<GameTemplate />} />
                  <Route path="numbers/stories" element={<NumberStories />} />
                  <Route path="numbers/story/:storyId" element={<NumberStoryReader />} />
                  <Route path="numbers/mastery" element={<NumbersMastery />} />
                  <Route path="colours" element={<ColoursHome />} />
                  <Route path="colours/lesson/:colourId" element={<ColourLesson />} />
                  <Route path="maths" element={<MathsHome />} />
                  <Route path="maths/addition" element={<Addition />} />
                  <Route path="maths/subtraction" element={<Subtraction />} />
                  <Route path="maths/counting" element={<Counting />} />
                  <Route path="maths/compare" element={<CompareNumbers />} />
                  <Route path="*" element={<NotFound />} />
                  </Route>
                </>
              ) : (
                <Route path="*" element={<LoginPage />} />
              )}
              </Routes>
            </Suspense>
          </AnimatePresence>
        </RouteErrorBoundary>
      </VoiceGuideProvider>
    </BrowserRouter>
  );
};

function AccessibilityMotionConfig({ children }) {
  const { reducedMotion } = useAccessibility();
  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      {children}
    </MotionConfig>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AccessibilityProvider>
          <AccessibilityMotionConfig>
            <AppProvider>
              <I18nProvider>
                <ChildAccountProvider>
                  <ProfileProvider>
                    <AppContent />
                  </ProfileProvider>
                </ChildAccountProvider>
              </I18nProvider>
            </AppProvider>
          </AccessibilityMotionConfig>
        </AccessibilityProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;