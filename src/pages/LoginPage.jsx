import React from 'react';
import Login from '../components/Login';
import { toast } from 'react-toastify';

function LoginPage() {
  const handleLogin = (token) => {
    toast.success('Logged in successfully');
    setTimeout(() => {
      window.location.href = '/dashboard';
    }, 1500); // Delay to allow toast to display
  };

  const handleSwitchToSignup = () => {
    window.location.href = '/signup';
  };

  return <Login onLogin={handleLogin} onSwitchToSignup={handleSwitchToSignup} />;
}

export default LoginPage;
