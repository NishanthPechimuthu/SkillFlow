import React from 'react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';

export default function Navbar({ user }) {
  if (!user) return null;

  return (
    <nav className="flex items-center justify-between py-4 mb-8 border-b border-white/10">
      <div className="flex items-center gap-4">
        {user.photoURL ? (
          <img src={user.photoURL} alt="Profile" className="w-10 h-10 rounded-full border border-white/20" />
        ) : (
          <div className="w-10 h-10 rounded-full border border-white/20 bg-primary-600 flex items-center justify-center font-bold">
            {user.displayName?.charAt(0) || user.email?.charAt(0)}
          </div>
        )}
        <div>
          <p className="font-medium text-white text-sm">{user.displayName || 'Learner'}</p>
          <p className="text-xs text-gray-400">{user.email}</p>
        </div>
      </div>
      <button 
        onClick={() => signOut(auth)}
        className="text-sm text-gray-400 hover:text-white transition-colors border border-white/10 rounded-lg px-4 py-2 hover:bg-white/5"
      >
        Sign Out
      </button>
    </nav>
  );
}
