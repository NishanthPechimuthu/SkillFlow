import React, { useState } from 'react';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';

function App() {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="min-h-screen p-6 md:p-12">
      <header className="mb-12 text-center">
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-primary-600 mb-2">SkillFlow</h1>
        <p className="text-gray-400">AI-Powered Learning Paths</p>
      </header>

      <main className="max-w-4xl mx-auto">
        {!plan ? (
          <Onboarding setPlan={setPlan} loading={loading} setLoading={setLoading} />
        ) : (
          <Dashboard plan={plan} reset={() => setPlan(null)} />
        )}
      </main>
    </div>
  );
}

export default App;
