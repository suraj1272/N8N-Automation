import React from 'react';
import Signup from '../components/Signup';
import { toast } from 'react-toastify';

function SignupPage() {
  const handleSignup = (token) => {
    toast.success('Signed up successfully');
    setTimeout(() => {
      window.location.href = '/dashboard';
    }, 1500); // Delay to allow toast to display
  };

  const handleSwitchToLogin = () => {
    window.location.href = '/login';
  };

  return <Signup onSignup={handleSignup} onSwitchToLogin={handleSwitchToLogin} />;
}

export default SignupPage;

