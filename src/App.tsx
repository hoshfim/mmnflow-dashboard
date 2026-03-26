import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/lib/auth-context';
import { ThemeProvider } from '@/lib/theme-context';
import { ToastProvider } from '@/components/ui/Toast';
import LoginPage        from '@/pages/LoginPage';
import RegisterPage     from '@/pages/RegisterPage';
import DashboardPage    from '@/pages/DashboardPage';
import IntegrationsPage from '@/pages/IntegrationsPage';
import LiquidityPage    from '@/pages/LiquidityPage';
import ProfilePage      from '@/pages/ProfilePage';
import BillingPage      from '@/pages/BillingPage';
import OAuthCallbackPage from '@/pages/OAuthCallbackPage';

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <Routes>
              <Route path="/"                element={<Navigate to="/dashboard" replace />} />
              <Route path="/auth/login"      element={<LoginPage />} />
              <Route path="/auth/register"   element={<RegisterPage />} />
              <Route path="/auth/callback"   element={<OAuthCallbackPage />} />
              <Route path="/dashboard"       element={<DashboardPage />} />
              <Route path="/integrations"    element={<IntegrationsPage />} />
              <Route path="/liquidity"       element={<LiquidityPage />} />
              <Route path="/billing"         element={<BillingPage />} />
              <Route path="/profile"         element={<ProfilePage />} />
              <Route path="*"               element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
