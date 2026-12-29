import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ConfirmProvider } from './components/ui/ConfirmContext';
import AdminLayout from './components/AdminLayout';
import { FlagGate } from './components/FlagGate';
import { useAdminFlags, ADMIN_FLAG_KEYS } from './hooks/useAdminFlags';
import { useNavigate } from 'react-router-dom';

// Route-level code splitting — each route is its own chunk so the initial
// bundle stays small.
const DashboardPage = lazy(() => import('./routes/dashboard'));
const OverviewPage = lazy(() => import('./routes/overview'));
const UsersPage = lazy(() => import('./routes/users'));
const UserDetailPage = lazy(() => import('./routes/user-detail'));
const ContentPage = lazy(() => import('./routes/content'));
const MoviesPage = lazy(() => import('./routes/movies'));
const ContentDetailPage = lazy(() => import('./routes/content-detail'));
const ContentReviewPage = lazy(() => import('./routes/content-review'));
const AcdpValidationPage = lazy(() => import('./routes/acdp-validation'));
const ChallengeEntriesPage = lazy(() => import('./routes/challenge-entries'));
const ModerationPage = lazy(() => import('./routes/moderation'));
const CreatorsPage = lazy(() => import('./routes/creators'));
const RealityPage = lazy(() => import('./routes/reality'));
const VerticalSeriesPage = lazy(() => import('./routes/vertical-series'));
const SportsPage = lazy(() => import('./routes/sports'));
const ComedyPage = lazy(() => import('./routes/comedy'));
const GamesPage = lazy(() => import('./routes/games'));
const MusicPage = lazy(() => import('./routes/music'));
const RewardsPage = lazy(() => import('./routes/rewards'));
const ReferralsPage = lazy(() => import('./routes/referrals'));
const MerchandisePage = lazy(() => import('./routes/merchandise'));
const UniversesPage = lazy(() => import('./routes/universes'));
const WalletsPage = lazy(() => import('./routes/wallets'));
const FinancialPage = lazy(() => import('./routes/financial'));
const PaymentGatewaysPage = lazy(() => import('./routes/payment-gateways'));
const EngagementPage = lazy(() => import('./routes/engagement'));
const SearchAnalyticsPage = lazy(() => import('./routes/search'));
const NotificationsPage = lazy(() => import('./routes/notifications'));
const AnnouncementsPage = lazy(() => import('./routes/announcements'));
const AuditLogsPage = lazy(() => import('./routes/audit-logs'));
const OpsPage = lazy(() => import('./routes/ops'));
const ReportsPage = lazy(() => import('./routes/reports'));
const ReportBuilderPage = lazy(() => import('./routes/report-builder'));
const SettingsPage = lazy(() => import('./routes/settings'));
const SubscriptionsPage = lazy(() => import('./routes/subscriptions'));
const PlanDetailPage = lazy(() => import('./routes/plan-detail'));
const FeatureFlagsPage = lazy(() => import('./routes/feature-flags'));
const GlobalFeatureFlagsPage = lazy(() => import('./routes/global-feature-flags'));
const AgbalaPage = lazy(() => import('./routes/agbala'));
const StoryworldDetailPage = lazy(() => import('./routes/storyworld-detail'));
const LiveEventsPage = lazy(() => import('./routes/live-events'));
const BundlePassesPage = lazy(() => import('./routes/bundle-passes'));
const PartnerBanksPage = lazy(() => import('./routes/partner-banks'));
const TippingPage = lazy(() => import('./routes/tipping'));
const AgentsPage = lazy(() => import('./routes/agents'));
const CostDashboardPage = lazy(() => import('./routes/cost-dashboard'));
const TaskRouterPage = lazy(() => import('./routes/task-router'));
const RiskEnginePage = lazy(() => import('./routes/risk-engine'));
const CapacityLedgerPage = lazy(() => import('./routes/capacity-ledger'));
const SystemHealthPage = lazy(() => import('./routes/system-health'));
const ServiceHealthPage = lazy(() => import('./routes/service-health'));
const PerformanceMonitorPage = lazy(() => import('./routes/performance-monitor'));
const RateLimitsPage = lazy(() => import('./routes/rate-limits'));
const AutomationsPage = lazy(() => import('./routes/automations'));
const SupportPage = lazy(() => import('./routes/support'));
const DualControlPage = lazy(() => import('./routes/dual-control'));
const TalentClearancePage = lazy(() => import('./routes/talent-clearance'));
const LifestyleGuidesPage = lazy(() => import('./routes/lifestyle-guides'));
const MenusPage = lazy(() => import('./routes/menus'));
const LoginPage = lazy(() => import('./routes/login'));
const NotFoundPage = lazy(() => import('./routes/not-found'));

// Query client with error interceptor — 401 redirects to login
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      errorHandler: ({
        error,
      }) => {
        if (error.status === 401) {
          const navigate = useNavigate();
          navigate('/auth/login');
        }
      },
    },
  },
});

function RouteFallback() {