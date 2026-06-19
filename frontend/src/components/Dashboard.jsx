import React, { useState, useEffect } from 'react';
import { BookOpen, CheckCircle2, PlayCircle, FileText, ArrowLeft, Plus, Target } from 'lucide-react';
import { db } from '../firebase';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';

export default function Dashboard({ user, singlePlanMode, plan: initialPlan, reset, onNewPlan, onViewPlan }) {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(!singlePlanMode);
  
  // Single Plan View State
  const [currentPlan, setCurrentPlan] = useState(initialPlan);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (!singlePlanMode) {
      fetchPlans();
    }
  }, [user, singlePlanMode]);

  const fetchPlans = async () => {
    try {
      const q = query(collection(db, "plans"), where("uid", "==", user.uid));
      const querySnapshot = await getDocs(q);
      const fetchedPlans = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPlans(fetchedPlans);
    } catch (err) {
      console.error("Error fetching plans", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleMilestone = async (idx) => {
    if (!currentPlan || !currentPlan.id || isUpdating) return;
    setIsUpdating(true);
    
    let updatedMilestones = [...(currentPlan.completedMilestones || [])];
    if (updatedMilestones.includes(idx)) {
      updatedMilestones = updatedMilestones.filter(i => i !== idx);
    } else {
      updatedMilestones.push(idx);
    }

    try {
      await updateDoc(doc(db, "plans", currentPlan.id), {
        completedMilestones: updatedMilestones
      });
      setCurrentPlan({ ...currentPlan, completedMilestones: updatedMilestones });
    } catch (err) {
      console.error("Error updating milestone", err);
    } finally {
      setIsUpdating(false);
    }
  };

  const getResourceIcon = (type) => {
    switch(type?.toLowerCase()) {
      case 'video': return <PlayCircle className="w-5 h-5 text-red-400" />;
      case 'article': return <FileText className="w-5 h-5 text-blue-400" />;
      default: return <BookOpen className="w-5 h-5 text-primary-400" />;
    }
  };

  // ---- MULTIPLE PLANS VIEW ----
  if (!singlePlanMode) {
    if (loading) return <div className="text-center py-12">Loading your plans...</div>;

    const completedPlans = plans.filter(p => p.completedMilestones?.length === p.milestones?.length && p.milestones?.length > 0);
    const inProgressPlans = plans.filter(p => p.completedMilestones?.length !== p.milestones?.length || !p.milestones?.length);

    return (
      <div className="space-y-12 animate-in fade-in duration-500">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold">Your Dashboard</h2>
          <button 
            onClick={onNewPlan}
            className="bg-primary-600 hover:bg-primary-500 text-white font-medium py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" /> New Plan
          </button>
        </div>

        <section>
          <h3 className="text-xl font-semibold mb-6 flex items-center gap-2 text-primary-400 border-b border-white/10 pb-2">
            <Target className="w-5 h-5" /> Learning Next (In Progress)
          </h3>
          {inProgressPlans.length === 0 ? (
            <p className="text-gray-500 italic bg-white/5 rounded-xl p-8 text-center border border-white/5">You don't have any ongoing plans.</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {inProgressPlans.map(p => (
                <div key={p.id} onClick={() => onViewPlan(p)} className="glass rounded-xl p-6 cursor-pointer hover:border-primary-500/50 hover:-translate-y-1 transition-all">
                  <h4 className="text-xl font-medium mb-2">{p.goal}</h4>
                  <p className="text-sm text-gray-400 line-clamp-2 mb-4">{p.summary}</p>
                  <div className="w-full bg-dark-900 rounded-full h-2 mb-2 overflow-hidden border border-white/10">
                    <div className="bg-primary-500 h-2 rounded-full transition-all" style={{ width: `${((p.completedMilestones?.length || 0) / (p.milestones?.length || 1)) * 100}%` }}></div>
                  </div>
                  <p className="text-xs text-right text-gray-500">{(p.completedMilestones?.length || 0)} / {p.milestones?.length || 0} complete</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <h3 className="text-xl font-semibold mb-6 flex items-center gap-2 text-green-400 border-b border-white/10 pb-2">
            <CheckCircle2 className="w-5 h-5" /> What You've Learned
          </h3>
          {completedPlans.length === 0 ? (
            <p className="text-gray-500 italic">No completed plans yet. Keep learning!</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {completedPlans.map(p => (
                <div key={p.id} onClick={() => onViewPlan(p)} className="bg-dark-800 rounded-xl p-6 cursor-pointer hover:bg-dark-700 transition-colors border border-green-500/20">
                  <h4 className="text-lg font-medium text-gray-300 line-through decoration-green-500/50">{p.goal}</h4>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  // ---- SINGLE PLAN VIEW ----
  const completed = currentPlan.completedMilestones || [];

  if (showQuiz) {
    return (
      <div className="glass rounded-2xl p-8 relative animate-in fade-in">
        <button onClick={() => setShowQuiz(false)} className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Plan
        </button>
        <h2 className="text-2xl font-semibold mb-8">Knowledge Check</h2>
        <div className="space-y-8">
          {currentPlan.quiz?.map((q, idx) => (
            <div key={idx} className="bg-dark-800 p-6 rounded-xl border border-white/5">
              <p className="text-lg font-medium mb-4">{q.question}</p>
              <div className="space-y-3">
                {q.options.map((opt, oIdx) => (
                  <button
                    key={oIdx}
                    onClick={() => setQuizAnswers({...quizAnswers, [idx]: opt})}
                    className={`w-full text-left p-4 rounded-lg border transition-all ${
                      quizAnswers[idx] === opt 
                        ? quizAnswers[idx] === q.answer 
                          ? 'bg-green-500/10 border-green-500/50 text-green-400'
                          : 'bg-red-500/10 border-red-500/50 text-red-400'
                        : 'bg-dark-900 border-white/10 hover:border-white/30 text-gray-300'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="glass rounded-2xl p-8 text-center relative">
        <button onClick={reset} className="absolute top-8 left-8 flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> Dashboard
        </button>
        <h2 className="text-2xl font-bold mb-2">{currentPlan.goal}</h2>
        <p className="text-gray-300 max-w-2xl mx-auto leading-relaxed">{currentPlan.summary}</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="glass rounded-2xl p-8">
          <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-primary-500" /> Milestones
          </h3>
          <div className="space-y-4">
            {currentPlan.milestones?.map((m, idx) => (
              <div 
                key={idx}
                onClick={() => toggleMilestone(idx)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  completed.includes(idx) 
                  ? 'bg-primary-900/20 border-primary-500/30 text-gray-400' 
                  : 'bg-dark-800 border-white/10 hover:border-white/20'
                } ${isUpdating ? 'opacity-50 pointer-events-none' : ''}`}
              >
                <div className="flex items-start gap-4">
                  <div className={`mt-1 flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                    completed.includes(idx) ? 'border-primary-500 bg-primary-500' : 'border-gray-500'
                  }`}>
                    {completed.includes(idx) && <CheckCircle2 className="w-3 h-3 text-white" />}
                  </div>
                  <div>
                    <h4 className={`font-medium transition-colors ${completed.includes(idx) ? 'line-through text-gray-500' : 'text-white'}`}>
                      {m.title} <span className="text-sm font-normal text-primary-400 ml-2">{m.duration}</span>
                    </h4>
                    <p className={`text-sm mt-1 transition-colors ${completed.includes(idx) ? 'text-gray-600' : 'text-gray-400'}`}>
                      {m.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          <div className="glass rounded-2xl p-8">
            <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-primary-500" /> Free Resources
            </h3>
            <div className="space-y-4">
              {currentPlan.resources?.map((r, idx) => (
                <a 
                  key={idx} 
                  href={r.url} 
                  target="_blank" 
                  rel="noreferrer"
                  className="flex items-center gap-4 p-4 bg-dark-800 rounded-xl border border-white/10 hover:border-white/30 hover:bg-dark-700 transition-all group"
                >
                  {getResourceIcon(r.type)}
                  <div>
                    <h4 className="font-medium group-hover:text-primary-400 transition-colors">{r.name}</h4>
                    <span className="text-xs text-gray-400 uppercase tracking-wider">{r.type}</span>
                  </div>
                </a>
              ))}
            </div>
          </div>

          <div className="glass rounded-2xl p-8 text-center bg-gradient-to-br from-primary-900/40 to-dark-900 border border-primary-500/20">
            <h3 className="text-xl font-semibold mb-2">Ready to test yourself?</h3>
            <p className="text-gray-400 mb-6 text-sm">Take a quick generated quiz to check your current understanding.</p>
            <button 
              onClick={() => setShowQuiz(true)}
              className="w-full bg-white text-dark-900 hover:bg-gray-200 font-medium py-3 px-6 rounded-lg transition-colors shadow-lg shadow-white/10"
            >
              Start Quiz
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
