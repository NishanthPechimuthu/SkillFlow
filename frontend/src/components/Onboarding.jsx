import React, { useState } from 'react';
import axios from 'axios';
import { Loader2, ArrowLeft } from 'lucide-react';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function Onboarding({ user, onBack, onPlanCreated }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    goal: '',
    currentKnowledge: '',
    pastExperience: '',
    isTech: true,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const res = await axios.post(`${API_URL}/api/generate-plan`, formData);
      
      const newPlan = {
        ...res.data,
        goal: formData.goal,
        uid: user.uid,
        completedMilestones: [],
        createdAt: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, "plans"), newPlan);
      newPlan.id = docRef.id;
      
      onPlanCreated(newPlan);
    } catch (err) {
      console.error(err);
      alert("Failed to generate plan. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass rounded-2xl p-8 max-w-2xl mx-auto relative animate-in fade-in slide-in-from-bottom-4">
      <button onClick={onBack} className="absolute top-8 left-8 text-gray-400 hover:text-white transition-colors">
        <ArrowLeft className="w-5 h-5" />
      </button>
      <h2 className="text-2xl font-semibold mb-6 text-center">What do you want to learn?</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-300">Learning Goal</label>
          <input 
            type="text" 
            required
            className="w-full bg-dark-800 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="e.g. Learn Python for Data Science"
            value={formData.goal}
            onChange={(e) => setFormData({...formData, goal: e.target.value})}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-300">Current Knowledge Level</label>
          <textarea 
            className="w-full bg-dark-800 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="What do you already know about this topic?"
            rows={3}
            value={formData.currentKnowledge}
            onChange={(e) => setFormData({...formData, currentKnowledge: e.target.value})}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-300">Past Experience</label>
          <textarea 
            className="w-full bg-dark-800 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Any related experience or skills?"
            rows={3}
            value={formData.pastExperience}
            onChange={(e) => setFormData({...formData, pastExperience: e.target.value})}
          />
        </div>
        <div className="flex items-center gap-3">
          <input 
            type="checkbox" 
            id="isTech"
            checked={formData.isTech}
            onChange={(e) => setFormData({...formData, isTech: e.target.checked})}
            className="w-5 h-5 rounded border-white/10 bg-dark-800 text-primary-500 focus:ring-primary-500"
          />
          <label htmlFor="isTech" className="text-gray-300">This is a technical skill</label>
        </div>
        
        <button 
          type="submit" 
          disabled={loading}
          className="w-full bg-primary-600 hover:bg-primary-500 text-white font-medium py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? (
            <><Loader2 className="w-5 h-5 animate-spin" /> Generating your path...</>
          ) : (
            'Generate Learning Plan'
          )}
        </button>
      </form>
    </div>
  );
}
