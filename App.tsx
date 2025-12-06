import React, { useState, useEffect, useCallback } from 'react';
import { 
  Rocket, 
  Lightbulb, 
  CheckSquare, 
  FileText, 
  Clock, 
  Trophy, 
  Sparkles, 
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Loader2,
  Copy
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { generateHackathonIdeas, generateWriteupDraft } from './services/geminiService';
import { HackathonIdea, ChecklistItem, Tab, JudgingCriteria } from './types';

// --- Constants ---
const DEADLINE = new Date("2025-12-12T23:59:00Z").getTime();

const CRITERIA_DATA: JudgingCriteria[] = [
  { name: 'Impact', value: 40, description: 'Solves real problems', color: '#8b5cf6' }, // Violet
  { name: 'Tech Depth', value: 30, description: 'Gemini 3 capabilities', color: '#06b6d4' }, // Cyan
  { name: 'Creativity', value: 20, description: 'Originality & new ways', color: '#ec4899' }, // Pink
  { name: 'Presentation', value: 10, description: 'Video & storytelling', color: '#f59e0b' }, // Amber
];

const INITIAL_CHECKLIST: ChecklistItem[] = [
  { id: '1', text: 'Create Project in AI Studio (Build Tab)', completed: false, category: 'required' },
  { id: '2', text: 'Implement Core Feature (Reasoning/Multimodality)', completed: false, category: 'required' },
  { id: '3', text: 'Record Video Demo (< 2 mins)', completed: false, category: 'required' },
  { id: '4', text: 'Publish App (Public Link)', completed: false, category: 'required' },
  { id: '5', text: 'Write Kaggle Description (< 250 words)', completed: false, category: 'required' },
  { id: '6', text: 'Select Track in Kaggle', completed: false, category: 'required' },
  { id: '7', text: 'Attach Video Link to Writeup', completed: false, category: 'required' },
  { id: '8', text: 'Attach App Link to Writeup', completed: false, category: 'required' },
  { id: '9', text: 'Submit before Dec 12, 11:59 PM UTC', completed: false, category: 'required' },
];

// --- Components ---

const CountdownTimer = () => {
  const [timeLeft, setTimeLeft] = useState<{days: number, hours: number, minutes: number, seconds: number}>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = DEADLINE - now;

      if (distance < 0) {
        clearInterval(interval);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        setTimeLeft({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000),
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="grid grid-cols-4 gap-4 text-center">
      {[
        { label: 'Days', value: timeLeft.days },
        { label: 'Hours', value: timeLeft.hours },
        { label: 'Mins', value: timeLeft.minutes },
        { label: 'Secs', value: timeLeft.seconds },
      ].map((item, idx) => (
        <div key={idx} className="bg-slate-800/50 rounded-lg p-3 border border-slate-700 backdrop-blur-sm">
          <div className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-400">
            {item.value}
          </div>
          <div className="text-xs text-slate-400 uppercase tracking-wider">{item.label}</div>
        </div>
      ))}
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.DASHBOARD);
  
  // Ideation State
  const [domain, setDomain] = useState('');
  const [ideas, setIdeas] = useState<HackathonIdea[]>([]);
  const [loadingIdeas, setLoadingIdeas] = useState(false);

  // Checklist State
  const [checklist, setChecklist] = useState<ChecklistItem[]>(INITIAL_CHECKLIST);

  // Writeup State
  const [writeupInputs, setWriteupInputs] = useState({ title: '', desc: '', impact: '' });
  const [generatedWriteup, setGeneratedWriteup] = useState('');
  const [loadingWriteup, setLoadingWriteup] = useState(false);

  // --- Handlers ---

  const handleGenerateIdeas = useCallback(async () => {
    if (!domain.trim()) return;
    setLoadingIdeas(true);
    try {
      const results = await generateHackathonIdeas(domain);
      setIdeas(results);
    } catch (e) {
      console.error(e);
      alert("Failed to generate ideas. Please check API Key.");
    } finally {
      setLoadingIdeas(false);
    }
  }, [domain]);

  const toggleChecklistItem = (id: string) => {
    setChecklist(prev => prev.map(item => 
      item.id === id ? { ...item, completed: !item.completed } : item
    ));
  };

  const handleGenerateWriteup = useCallback(async () => {
    if (!writeupInputs.title || !writeupInputs.desc) return;
    setLoadingWriteup(true);
    try {
      const text = await generateWriteupDraft(writeupInputs.title, writeupInputs.desc, writeupInputs.impact);
      setGeneratedWriteup(text);
    } catch (e) {
      console.error(e);
      alert("Failed to draft writeup.");
    } finally {
      setLoadingWriteup(false);
    }
  }, [writeupInputs]);

  // --- Renders ---

  const renderDashboard = () => (
    <div className="space-y-6 animate-fadeIn">
      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-cyan-400" /> Time Remaining
          </h2>
          <CountdownTimer />
          <div className="mt-4 text-center text-sm text-slate-400">
            Deadline: Dec 12, 2025 (11:59 PM UTC)
          </div>
        </div>

        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-xl relative overflow-hidden">
           <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
          <h2 className="text-xl font-semibold mb-2 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-400" /> Judging Criteria
          </h2>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={CRITERIA_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {CRITERIA_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }}
                  itemStyle={{ color: '#e2e8f0' }}
                />
                <Legend layout="vertical" verticalAlign="middle" align="right" iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" 
           className="bg-gradient-to-br from-blue-600 to-blue-800 p-4 rounded-xl hover:scale-[1.02] transition-transform cursor-pointer flex items-center justify-between group">
           <div>
             <h3 className="font-bold">Google AI Studio</h3>
             <p className="text-sm text-blue-200">Build your app here</p>
           </div>
           <ExternalLink className="w-5 h-5 text-white opacity-50 group-hover:opacity-100" />
        </a>
        <div className="bg-gradient-to-br from-purple-600 to-purple-800 p-4 rounded-xl hover:scale-[1.02] transition-transform cursor-pointer flex items-center justify-between group"
             onClick={() => setActiveTab(Tab.IDEATION)}>
           <div>
             <h3 className="font-bold">Vibe Brainstorm</h3>
             <p className="text-sm text-purple-200">Get ideas with Gemini</p>
           </div>
           <Sparkles className="w-5 h-5 text-white opacity-50 group-hover:opacity-100" />
        </div>
        <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 p-4 rounded-xl hover:scale-[1.02] transition-transform cursor-pointer flex items-center justify-between group"
             onClick={() => setActiveTab(Tab.CHECKLIST)}>
           <div>
             <h3 className="font-bold">Submission Tracker</h3>
             <p className="text-sm text-emerald-200">{checklist.filter(c => c.completed).length}/{checklist.length} tasks done</p>
           </div>
           <CheckSquare className="w-5 h-5 text-white opacity-50 group-hover:opacity-100" />
        </div>
      </div>
    </div>
  );

  const renderIdeation = () => (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Lightbulb className="w-6 h-6 text-yellow-400" /> Idea Generator
        </h2>
        <p className="text-slate-400 mb-6">
          Enter a domain (e.g., "Sustainable Energy", "Elderly Care", "Music Education") to generate hackathon-winning ideas leveraging Gemini 3 Pro's specific capabilities.
        </p>
        
        <div className="flex gap-4">
          <input 
            type="text" 
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="Enter a domain or problem area..." 
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
            onKeyDown={(e) => e.key === 'Enter' && handleGenerateIdeas()}
          />
          <button 
            onClick={handleGenerateIdeas}
            disabled={loadingIdeas || !domain}
            className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition-colors"
          >
            {loadingIdeas ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            Vibe It
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {ideas.map((idea, idx) => (
          <div key={idx} className="bg-slate-800/80 border border-slate-700 rounded-xl p-6 hover:border-cyan-500/50 transition-colors">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-xl font-bold text-white">{idea.title}</h3>
              <span className="px-3 py-1 bg-purple-500/20 text-purple-300 text-xs rounded-full border border-purple-500/30">
                {idea.category}
              </span>
            </div>
            <p className="text-slate-300 mb-4">{idea.description}</p>
            <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700/50">
              <h4 className="text-sm font-semibold text-cyan-400 mb-1 flex items-center gap-2">
                <Rocket className="w-3 h-3" /> Technical Angle (Gemini 3 Pro)
              </h4>
              <p className="text-sm text-slate-400">{idea.technicalAngle}</p>
            </div>
          </div>
        ))}
        {ideas.length === 0 && !loadingIdeas && (
          <div className="text-center py-12 text-slate-500 border-2 border-dashed border-slate-800 rounded-xl">
            No ideas generated yet. Start typing above!
          </div>
        )}
      </div>
    </div>
  );

  const renderChecklist = () => (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <CheckSquare className="w-6 h-6 text-emerald-400" /> Submission Checklist
        </h2>
        <div className="text-sm text-slate-400">
          {Math.round((checklist.filter(c => c.completed).length / checklist.length) * 100)}% Complete
        </div>
      </div>

      <div className="space-y-3">
        {checklist.map((item) => (
          <div 
            key={item.id}
            onClick={() => toggleChecklistItem(item.id)}
            className={`
              group flex items-center p-4 rounded-xl border transition-all cursor-pointer
              ${item.completed 
                ? 'bg-emerald-900/10 border-emerald-800/50 opacity-75' 
                : 'bg-slate-800 border-slate-700 hover:border-slate-500 shadow-sm'
              }
            `}
          >
            <div className={`
              w-6 h-6 rounded-full border-2 flex items-center justify-center mr-4 transition-colors
              ${item.completed ? 'bg-emerald-500 border-emerald-500' : 'border-slate-500 group-hover:border-emerald-400'}
            `}>
              {item.completed && <CheckSquare className="w-4 h-4 text-white" />}
            </div>
            <div className="flex-1">
              <span className={`text-lg ${item.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                {item.text}
              </span>
            </div>
            {item.category === 'required' && (
              <span className="text-xs uppercase font-bold text-red-400 bg-red-400/10 px-2 py-1 rounded">
                Required
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="mt-8 bg-slate-900/50 p-4 rounded-lg border border-slate-800 text-sm text-slate-400 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
        <p>
          Ensure your <strong>Video Demo</strong> is publicly accessible (YouTube/Loom) and under 2 minutes. 
          The judges prioritize the video heavily (40% Impact + 10% Presentation). Make the first 30 seconds count!
        </p>
      </div>
    </div>
  );

  const renderWriteup = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[calc(100vh-140px)]">
      {/* Input Side */}
      <div className="flex flex-col gap-4 overflow-y-auto pr-2">
        <h2 className="text-2xl font-bold flex items-center gap-2 mb-2">
          <FileText className="w-6 h-6 text-purple-400" /> Writeup Drafter
        </h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Project Title</label>
            <input 
              type="text" 
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 outline-none"
              value={writeupInputs.title}
              onChange={e => setWriteupInputs({...writeupInputs, title: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">What does it do?</label>
            <textarea 
              rows={4}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 outline-none resize-none"
              placeholder="Describe core features and how it uses Gemini..."
              value={writeupInputs.desc}
              onChange={e => setWriteupInputs({...writeupInputs, desc: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Why is it important? (Impact)</label>
            <textarea 
              rows={3}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 outline-none resize-none"
              placeholder="Who does this help? What problem does it solve?"
              value={writeupInputs.impact}
              onChange={e => setWriteupInputs({...writeupInputs, impact: e.target.value})}
            />
          </div>
          <button 
            onClick={handleGenerateWriteup}
            disabled={loadingWriteup}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold py-3 rounded-lg flex justify-center items-center gap-2 transition-all"
          >
            {loadingWriteup ? <Loader2 className="animate-spin" /> : "Draft with Gemini"}
          </button>
        </div>
      </div>

      {/* Output Side */}
      <div className="bg-slate-900 rounded-xl border border-slate-700 p-6 relative flex flex-col h-full">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold text-slate-300">Generated Draft (Markdown)</h3>
          {generatedWriteup && (
            <button 
              onClick={() => navigator.clipboard.writeText(generatedWriteup)}
              className="text-xs flex items-center gap-1 text-slate-400 hover:text-white bg-slate-800 px-3 py-1 rounded transition-colors"
            >
              <Copy className="w-3 h-3" /> Copy
            </button>
          )}
        </div>
        <div className="flex-1 bg-slate-950 rounded-lg p-4 font-mono text-sm text-slate-300 overflow-y-auto whitespace-pre-wrap border border-slate-800">
          {loadingWriteup ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-600 gap-3">
              <Loader2 className="w-8 h-8 animate-spin" />
              <p>Gemini is crafting your story...</p>
            </div>
          ) : generatedWriteup ? (
            generatedWriteup
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-600">
              <p className="text-center">Fill in the details and click "Draft" to generate your Kaggle submission writeup.</p>
              <span className="text-xs mt-2 text-slate-700">Remember: Max 250 words for the description!</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      {/* Navbar */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-400">
              VibeTrack
            </h1>
          </div>
          
          <nav className="flex gap-1">
            {[
              { id: Tab.DASHBOARD, label: 'Dashboard', icon: Rocket },
              { id: Tab.IDEATION, label: 'Ideas', icon: Lightbulb },
              { id: Tab.CHECKLIST, label: 'Checklist', icon: CheckSquare },
              { id: Tab.WRITEUP, label: 'Writeup', icon: FileText },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all
                  ${activeTab === tab.id 
                    ? 'bg-slate-800 text-cyan-400 shadow-lg shadow-cyan-900/20' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }
                `}
              >
                <tab.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === Tab.DASHBOARD && renderDashboard()}
        {activeTab === Tab.IDEATION && renderIdeation()}
        {activeTab === Tab.CHECKLIST && renderChecklist()}
        {activeTab === Tab.WRITEUP && renderWriteup()}
      </main>
    </div>
  );
}