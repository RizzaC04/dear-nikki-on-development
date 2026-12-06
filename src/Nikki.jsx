import { useEffect, useState } from 'react';
import LoginPage from './LoginPage.jsx';
import SignInPage from './Sign-inPage.jsx';
import HomePage from './HomePage.jsx';
import MyProfile from './MyProfile.jsx';
import { getCurrentUser, logout } from './lib/auth.js';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [authView, setAuthView] = useState('login');
  const [currentPage, setCurrentPage] = useState('home');

  useEffect(() => {
    const controller = new AbortController();
    getCurrentUser(controller.signal)
      .then((user) => {
        setCurrentUser(user || null);
      })
      .catch(() => {
        setCurrentUser(null);
      })
      .finally(() => {
        setIsCheckingAuth(false);
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPage, authView, currentUser]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      // Clear client state even if request fails
    }
    setCurrentUser(null);
    setCurrentPage('home');
    setAuthView('login');
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] flex items-center justify-center text-xs text-[#8D7F77]">
        Opening your diary...
      </div>
    );
  }

  if (currentUser) {
    if (currentPage === 'profile') {
      return (
        <MyProfile
          currentUser={currentUser}
          onNavigateHome={() => setCurrentPage('home')}
          onLogout={handleLogout}
        />
      );
    }
    return (
      <HomePage
        currentUser={currentUser}
        onOpenProfile={() => setCurrentPage('profile')}
        onLogout={handleLogout}
      />
    );
  }

  if (authView === 'signup') {
    return (
      <SignInPage
        onSignUpSuccess={(user) => setCurrentUser(user)}
        onSwitchToLogin={() => setAuthView('login')}
      />
    );
  }

  return (
    <LoginPage
      onLoginSuccess={(user) => setCurrentUser(user)}
      onSwitchToSignUp={() => setAuthView('signup')}
    />
  );
}
