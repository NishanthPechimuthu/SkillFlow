import React, { useState } from 'react';
import { BookOpen, CheckCircle2, PlayCircle, FileText, ArrowLeft } from 'lucide-react';

export default function Dashboard({ plan, reset }) {
  const [completedMilestones, setCompletedMilestones] = useState([]);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});

  const toggleMilestone = (idx) => {
    if (completedMilestones.includes(idx)) {
      setCompletedMilestones(completedMilestones.filter(i => i !== idx));
    } else {
      setCompletedMilestones([...completedMilestones, idx]);
    }
  };

  const getResourceIcon = (type) => {
    switch(type?.toLowerCase()) {
      case 'video': return <PlayCircle className="w-5 h-5 text-red-400" />;
      case 'article': return <FileText className="w-5 h-5 text-blue-400" />;
      default: return <BookOpen className="w-5 h-5 text-primary-400" />;
    }
  };

  if (showQuiz) {
    return (
      <div className="glass rounded-2xl p-8 relative">
        <button onClick={() => setShowQuiz(false)} className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Plan
        </button>
        <h2 className="text-2xl font-semibold mb-8">Knowledge Check</h2>
        <div className="space-y-8">
          {plan.quiz?.map((q, idx) => (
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
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="glass rounded-2xl p-8 text-center relative">
        <button onClick={reset} className="absolute top-8 left-8 flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> Start Over
        </button>
        <h2 className="text-2xl font-bold mb-4">Your Personalized Plan</h2>
        <p className="text-gray-300 max-w-2xl mx-auto leading-relaxed">{plan.summary}</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="glass rounded-2xl p-8">
          <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-primary-500" /> Milestones
          </h3>
          <div className="space-y-4">
            {plan.milestones?.map((m, idx) => (
              <div 
                key={idx}
                onClick={() => toggleMilestone(idx)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  completedMilestones.includes(idx) 
                  ? 'bg-primary-900/20 border-primary-500/30 text-gray-400' 
                  : 'bg-dark-800 border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`mt-1 flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                    completedMilestones.includes(idx) ? 'border-primary-500 bg-primary-500' : 'border-gray-500'
                  }`}>
                    {completedMilestones.includes(idx) && <CheckCircle2 className="w-3 h-3 text-white" />}
                  </div>
                  <div>
                    <h4 className={`font-medium transition-colors ${completedMilestones.includes(idx) ? 'line-through text-gray-500' : 'text-white'}`}>
                      {m.title} <span className="text-sm font-normal text-primary-400 ml-2">{m.duration}</span>
                    </h4>
                    <p className={`text-sm mt-1 transition-colors ${completedMilestones.includes(idx) ? 'text-gray-600' : 'text-gray-400'}`}>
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
              {plan.resources?.map((r, idx) => (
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
