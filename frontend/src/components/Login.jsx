import React from 'react';
import { auth, googleProvider } from '../firebase';
import { signInWithPopup } from 'firebase/auth';

export default function Login() {
  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
      alert("Failed to login with Google");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="glass rounded-2xl p-12 text-center max-w-md w-full">
        <h2 className="text-3xl font-bold mb-4">Welcome Back</h2>
        <p className="text-gray-400 mb-8">Sign in to save and track your learning paths across all devices.</p>
        <button 
          onClick={handleLogin}
          className="w-full bg-white text-dark-900 hover:bg-gray-200 font-medium py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-3"
        >
          <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google logo" />
          Sign in with Google
        </button>
      </div>
    </div>
  );
}
