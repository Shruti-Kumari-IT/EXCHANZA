import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCurrentUser } from './store/slices/authSlice';
import { fetchNotifications } from './store/slices/notificationSlice';
import { getSocket, initSocket } from './services/socket';
import { addNotification } from './store/slices/notificationSlice';
import { addMessage, setUserOnline, setUserOffline, setOnlineUsers, setTyping } from './store/slices/chatSlice';

// Layouts
import MainLayout from './components/layout/MainLayout';
import AuthLayout from './components/layout/AuthLayout';

// Pages
import LandingPage from './pages/Landing';
import LoginPage from './pages/Login';
import RegisterPage from './pages/Register';
import ForgotPasswordPage from './pages/ForgotPassword';
import DashboardPage from './pages/Dashboard';
import ExplorePage from './pages/Explore';
import ProfilePage from './pages/Profile';
import EditProfilePage from './pages/EditProfile';
import ExchangesPage from './pages/Exchanges';
import ExchangeDetailPage from './pages/ExchangeDetail';
import ChatPage from './pages/Chat';
import SessionsPage from './pages/Sessions';
import CommunitiesPage from './pages/Communities';
import CommunityDetailPage from './pages/CommunityDetail';
import LeaderboardPage from './pages/Leaderboard';
import AdminPage from './pages/Admin';
import NotFoundPage from './pages/NotFound';
import OnboardingPage from './pages/Onboarding';
import PricingPage from './pages/Pricing';
import PrivacyPolicyPage from './pages/PrivacyPolicy';
import TermsPage from './pages/Terms';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useSelector(s => s.auth);
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useSelector(s => s.auth);
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
};

const AdminRoute = ({ children }) => {
  const { user, isAuthenticated } = useSelector(s => s.auth);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!user?.isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
};

export default function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, token, user } = useSelector(s => s.auth);

  useEffect(() => {
    if (isAuthenticated && token) {
      dispatch(fetchCurrentUser());
      dispatch(fetchNotifications());
    }
  }, [isAuthenticated, token]);

  useEffect(() => {
    if (!isAuthenticated || !token) return;
    const socket = initSocket(token);

    socket.on('notification', (n) => dispatch(addNotification(n)));
    socket.on('new_message', ({ conversationId, message }) => dispatch(addMessage({ conversationId, message })));
    socket.on('online_users', (users) => dispatch(setOnlineUsers(users)));
    socket.on('user_online', ({ userId }) => dispatch(setUserOnline(userId)));
    socket.on('user_offline', ({ userId }) => dispatch(setUserOffline(userId)));
    socket.on('user_typing', ({ userId, conversationId }) => dispatch(setTyping({ conversationId, userId, isTyping: true })));
    socket.on('user_stop_typing', ({ userId, conversationId }) => dispatch(setTyping({ conversationId, userId, isTyping: false })));

    return () => {
      socket.off('notification');
      socket.off('new_message');
      socket.off('online_users');
      socket.off('user_online');
      socket.off('user_offline');
      socket.off('user_typing');
      socket.off('user_stop_typing');
    };
  }, [isAuthenticated, token]);

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/pricing" element={<PricingPage />} />
      <Route path="/privacy" element={<PrivacyPolicyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      {/* Onboarding */}
      <Route path="/onboarding" element={<ProtectedRoute><OnboardingPage /></ProtectedRoute>} />

      {/* Auth redirect from Google */}
      <Route path="/auth/google/success" element={<GoogleAuthSuccess />} />

      {/* Protected App */}
      <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/profile/:id" element={<ProfilePage />} />
        <Route path="/profile/edit" element={<EditProfilePage />} />
        <Route path="/exchanges" element={<ExchangesPage />} />
        <Route path="/exchanges/:id" element={<ExchangeDetailPage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/chat/:conversationId" element={<ChatPage />} />
        <Route path="/sessions" element={<SessionsPage />} />
        <Route path="/communities" element={<CommunitiesPage />} />
        <Route path="/communities/:id" element={<CommunityDetailPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/admin" element={<AdminRoute><AdminPage /></AdminRoute>} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

function GoogleAuthSuccess() {
  const dispatch = useDispatch();
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const refreshToken = params.get('refreshToken');
    if (token) {
      import('./store/slices/authSlice').then(({ setCredentials }) => {
        dispatch(fetchCurrentUser()).then(action => {
          if (action.payload) {
            dispatch(setCredentials({ user: action.payload, token, refreshToken }));
          }
        });
      });
    }
    window.location.href = '/dashboard';
  }, []);
  return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500" /></div>;
}
