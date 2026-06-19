import React, { useState, useEffect } from 'react';
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import Navbar from './components/Navbar';
import { Loader2 } from 'lucide-react';

function App() {
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [view, setView] = useState('dashboard'); // 'dashboard' | 'onboarding' | 'view_plan'
  const [currentPlan, setCurrentPlan] = useState(null); // When viewing a specific plan

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoadingAuth(false);
    });
    return unsubscribe;
  }, []);

  if (loadingAuth) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary-500" /></div>;
  }

  return (
    <div className="min-h-screen p-6 md:p-12">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-primary-600 mb-2">SkillFlow</h1>
        <p className="text-gray-400">AI-Powered Learning Paths</p>
      </header>

      <main className="max-w-4xl mx-auto">
        {!user ? (
          <Login />
        ) : (
          <>
            <Navbar user={user} />
            {view === 'dashboard' && (
              <Dashboard 
                user={user} 
                onNewPlan={() => setView('onboarding')} 
                onViewPlan={(plan) => {
                  setCurrentPlan(plan);
                  setView('view_plan');
                }} 
              />
            )}
            {view === 'onboarding' && (
              <Onboarding 
                user={user}
                onBack={() => setView('dashboard')}
                onPlanCreated={(plan) => {
                  setCurrentPlan(plan);
                  setView('view_plan');
                }} 
              />
            )}
            {view === 'view_plan' && currentPlan && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <Dashboard 
                  user={user}
                  singlePlanMode={true}
                  plan={currentPlan}
                  reset={() => {
                    setCurrentPlan(null);
                    setView('dashboard');
                  }} 
                />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
