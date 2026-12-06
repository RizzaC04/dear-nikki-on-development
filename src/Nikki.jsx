import { useState } from 'react';
import LoginPage from './LoginPage.jsx';
import SignInPage from './Sign-inPage.jsx';
import HomePage from './HomePage.jsx';
import MyProfile from './MyProfile.jsx';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authView, setAuthView] = useState('login');
  const [currentPage, setCurrentPage] = useState('home');

  if (isLoggedIn) {
    if (currentPage === 'profile') {
      return <MyProfile onNavigateHome={() => setCurrentPage('home')} />;
    }
    return <HomePage onOpenProfile={() => setCurrentPage('profile')} />;
  }

  if (authView === 'signup') {
    return (
      <SignInPage
        onSignUpSuccess={() => setIsLoggedIn(true)}
        onSwitchToLogin={() => setAuthView('login')}
      />
    );
  }

  return (
    <LoginPage
      onLoginSuccess={() => setIsLoggedIn(true)}
      onSwitchToSignUp={() => setAuthView('signup')}
    />
  );
}
