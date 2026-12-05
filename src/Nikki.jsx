import { useState } from 'react';
import LoginPage from './LoginPage.jsx';
import SignInPage from './Sign-inPage.jsx';
import HomePage from './HomePage.jsx';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authView, setAuthView] = useState('login');

  if (isLoggedIn) {
    return <HomePage />;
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
