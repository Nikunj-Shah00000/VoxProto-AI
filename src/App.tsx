import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mic, 
  MicOff, 
  Layers, 
  Code, 
  Download, 
  Github, 
  Zap, 
  Check, 
  X, 
  Play, 
  ShieldCheck,
  Globe,
  Settings,
  ChevronRight
} from 'lucide-react';
import { cn } from './lib/utils';
import { UserTier, GeneratedPrototype } from './types';
import { generatePrototype } from './services/ai';
import ReactMarkdown from 'react-markdown';

// --- Constants & Data ---

const PLANS = [
  {
    tier: UserTier.FREE,
    name: "Free",
    price: "$0",
    description: "Explorer plan for casual builders",
    features: [
      { label: "Voice to Text Input", included: true },
      { label: "AI Prototype Generation", included: true },
      { label: "View Code", included: true },
      { label: "Download Code", included: false },
      { label: "GitHub Integration", included: false },
      { label: "Vercel Deployment", included: false },
    ]
  },
  {
    tier: UserTier.PRO,
    name: "Pro",
    price: "$19",
    description: "For individual developers",
    features: [
      { label: "Voice to Text Input", included: true },
      { label: "AI Prototype Generation", included: true },
      { label: "View Code", included: true },
      { label: "Download (1 Project)", included: true },
      { label: "GitHub Integration", included: false },
      { label: "Vercel Deployment", included: false },
    ]
  },
  {
    tier: UserTier.MAX,
    name: "Max",
    price: "$49",
    description: "Advanced workflow features",
    features: [
      { label: "Voice to Text Input", included: true },
      { label: "AI Prototype Generation", included: true },
      { label: "View Code", included: true },
      { label: "Download (5 Projects)", included: true },
      { label: "GitHub Sync", included: true },
      { label: "Vercel Deployment", included: false },
    ]
  },
  {
    tier: UserTier.ELITE,
    name: "Elite",
    price: "$99",
    description: "Enterprise grade deployment",
    features: [
      { label: "All Max Features", included: true },
      { label: "Vercel One-Click Deploy", included: true },
      { label: "Priority AI Credits", included: true },
      { label: "Custom Domain Support", included: true },
    ]
  }
];

export default function App() {
  const [tier, setTier] = useState<UserTier>(UserTier.FREE);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [prototype, setPrototype] = useState<GeneratedPrototype | null>(null);
  const [showPricing, setShowPricing] = useState(false);
  const [lang, setLang] = useState('en-US');

  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = lang;

      recognitionRef.current.onresult = (event: any) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptPart = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            setTranscript(prev => prev + ' ' + transcriptPart);
          } else {
            interimTranscript += transcriptPart;
          }
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech Recognition Error', event.error);
        setIsListening(false);
      };
    }
  }, [lang]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setTranscript('');
      recognitionRef.current?.start();
    }
    setIsListening(!isListening);
  };

  const handleBuild = async () => {
    if (!transcript.trim()) return;
    setIsGenerating(true);
    try {
      const generated = await generatePrototype(transcript);
      setPrototype(generated);
    } catch (err) {
      alert("Error generating prototype. Check console.");
    } finally {
      setIsGenerating(false);
    }
  };

  const [downloadCount, setDownloadCount] = useState(0);
  const [isSyncingGithub, setIsSyncingGithub] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);

  const canDownload = () => {
    if (tier === UserTier.FREE) return false;
    if (tier === UserTier.PRO) return downloadCount < 1;
    if (tier === UserTier.MAX) return downloadCount < 5;
    return true; // ELITE
  };

  const handleDownload = () => {
    if (!prototype) return;
    if (!canDownload()) {
      alert(`Download limit reached for ${tier} plan. Please upgrade.`);
      return;
    }
    
    const blob = new Blob([prototype.code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${prototype.title.replace(/\s+/g, '_').toLowerCase()}.tsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setDownloadCount(prev => prev + 1);
  };

  const handleGithubSync = async () => {
    if (tier !== UserTier.MAX && tier !== UserTier.ELITE) {
      setShowPricing(true);
      return;
    }
    setIsSyncingGithub(true);
    setTimeout(() => {
      setIsSyncingGithub(false);
      alert("Successfully synced to GitHub!");
    }, 1500);
  };

  const handleDeploy = async () => {
    if (tier !== UserTier.ELITE) {
      setShowPricing(true);
      return;
    }
    setIsDeploying(true);
    setTimeout(() => {
      setIsDeploying(false);
      alert("Deployed successfully to Vercel!");
    }, 2500);
  };

  const currentPlan = PLANS.find(p => p.tier === tier);

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-indigo-500/30">
      {/* Navigation */}
      <nav className="h-16 border-b border-white/10 bg-black/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto h-full px-8 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-xl italic shadow-lg shadow-indigo-500/20">
              V
            </div>
            <div>
              <h1 className="text-xl font-serif tracking-tight">VOX<span className="text-indigo-400">PROTO</span></h1>
            </div>
          </div>

          <div className="flex items-center gap-8">
            <div className="hidden md:flex items-center gap-8 text-[11px] uppercase tracking-widest font-semibold text-white/40">
              <button className="hover:text-white transition-colors">Engine</button>
              <button className="hover:text-white transition-colors">Showcase</button>
              <button onClick={() => setShowPricing(true)} className="hover:text-white transition-colors">Pricing</button>
            </div>
            
            <button 
              onClick={() => setShowPricing(true)}
              className="px-4 py-2 bg-white/5 border border-white/20 rounded-full text-[10px] font-bold uppercase tracking-tight hover:bg-white/10 transition-all flex items-center gap-2"
            >
              <Zap className="w-3 h-3 text-indigo-400" />
              {currentPlan?.name} TIED
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Left Column: Command Center */}
        <div className="lg:col-span-6 flex flex-col gap-8">
          
          <div className="space-y-4">
            <h1 className="text-6xl font-serif leading-tight">
              Speak your <span className="italic text-indigo-400 font-normal underline decoration-indigo-400/30 underline-offset-8">vision</span>.
              <br/>
              We build the code.
            </h1>
            <p className="text-white/40 text-lg max-w-md">Multi-lingual voice-to-prototype engine powered by advanced LLMs.</p>
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-8 bg-[#0a0a0a] border border-white/10 rounded-[2.5rem] space-y-6 relative overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-indigo-500/10 rounded-lg">
                  <Globe className="w-5 h-5 text-indigo-400" />
                </div>
                <h2 className="text-sm font-bold uppercase tracking-widest text-white/60">Voice Hub</h2>
              </div>
              <select 
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="bg-black/40 border border-white/10 rounded-full text-[10px] px-3 py-1 outline-none font-bold uppercase tracking-tighter"
              >
                <option value="en-US">English (US)</option>
                <option value="es-ES">Spanish</option>
                <option value="fr-FR">French</option>
                <option value="hi-IN">Hindi</option>
                <option value="zh-CN">Chinese</option>
              </select>
            </div>

            {/* Voice Wave Visualizer */}
            <div className="h-24 flex items-center justify-center gap-1.5 py-4">
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={isListening ? { 
                    height: [16, Math.random() * 64 + 16, 16],
                    opacity: [0.3, 1, 0.3]
                  } : { 
                    height: 8,
                    opacity: 0.1
                  }}
                  transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.05 }}
                  className="w-1.5 bg-indigo-500 rounded-full"
                />
              ))}
            </div>

            <div className="bg-black/40 rounded-2xl border border-white/5 p-6 min-h-[120px]">
              <p className={cn(
                "text-sm leading-relaxed font-mono",
                transcript ? "text-indigo-200/80" : "text-white/20 italic"
              )}>
                {transcript || (isListening ? "Listening to your request..." : "Start speaking to describe your component...")}
              </p>
            </div>

            <div className="flex gap-4">
              <button
                onClick={toggleListening}
                className={cn(
                  "flex-1 h-16 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all text-sm uppercase tracking-widest",
                  isListening 
                    ? "bg-red-500 text-white shadow-lg shadow-red-500/20" 
                    : "bg-indigo-600 text-white hover:bg-indigo-500 shadow-[0_0_30px_rgba(79,70,229,0.3)]"
                )}
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                {isListening ? "Stop engine" : "Initialize Voice"}
              </button>
              <button
                disabled={!transcript || isGenerating}
                onClick={handleBuild}
                className="w-16 h-16 bg-white text-black rounded-2xl font-bold disabled:opacity-30 disabled:cursor-not-allowed hover:scale-105 transition-all flex items-center justify-center"
              >
                {isGenerating ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                    <Settings className="w-6 h-6" />
                  </motion.div>
                ) : (
                  <Play className="w-6 h-6 fill-current" />
                )}
              </button>
            </div>
          </motion.div>

          <div className="flex items-center justify-between pt-4 border-t border-white/10">
            <div className="text-center">
              <div className="text-xl font-serif">124+</div>
              <div className="text-[10px] text-white/40 uppercase font-extrabold tracking-widest mt-1">Languages</div>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div className="text-center">
              <div className="text-xl font-serif">0.8s</div>
              <div className="text-[10px] text-white/40 uppercase font-extrabold tracking-widest mt-1">Latency</div>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div className="text-center">
              <div className="text-xl font-serif">Pro</div>
              <div className="text-[10px] text-white/40 uppercase font-extrabold tracking-widest mt-1">LLM Mesh</div>
            </div>
          </div>

        </div>

        {/* Right Column: Preview & Controls */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          <div className="flex-1 bg-[#0a0a0a] border border-white/10 rounded-[2.5rem] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-8 py-5 border-b border-white/10 bg-white/[0.01]">
              <h3 className="text-[10px] font-bold text-white/30 uppercase tracking-[0.3em] flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                Prototype Terminal
              </h3>
              <div className="flex items-center gap-3">
                <button 
                  onClick={handleGithubSync}
                  title="GitHub Sync"
                  className={cn(
                    "p-2 rounded-full transition-all",
                    (tier === UserTier.MAX || tier === UserTier.ELITE) ? "text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20" : "text-white/10"
                  )}
                >
                  <Github className={cn("w-4 h-4", isSyncingGithub && "animate-spin")} />
                </button>
                <button 
                  onClick={handleDownload}
                  title="Download Source"
                  className={cn(
                    "p-2 rounded-full transition-all",
                    canDownload() ? "text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20" : "text-white/10"
                  )}
                >
                  <Download className="w-4 h-4" />
                </button>
                <button 
                  onClick={handleDeploy}
                  disabled={isDeploying}
                  className={cn(
                    "px-4 py-1.5 text-[10px] font-bold rounded-full uppercase tracking-widest transition-all",
                    tier === UserTier.ELITE ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20" : "bg-white/5 text-white/20"
                  )}
                >
                  {isDeploying ? "Deploying..." : "Deploy"}
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-hidden relative bg-black/20">
              <AnimatePresence mode="wait">
                {!prototype ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-full flex flex-col items-center justify-center p-12 text-center"
                  >
                    <div className="w-20 h-20 rounded-full border border-white/5 flex items-center justify-center mb-8 bg-indigo-500/[0.02]">
                      <Layers className="w-8 h-8 text-white/10" />
                    </div>
                    <h3 className="text-lg font-serif italic text-white/60 mb-2">Awaiting Instructions</h3>
                    <p className="text-xs text-white/30 max-w-[200px] leading-relaxed uppercase tracking-widest">The engine is ready for your verbal blueprint.</p>
                  </motion.div>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="h-full flex flex-col"
                  >
                    <div className="p-8 pb-4">
                      <h3 className="text-3xl font-serif italic text-indigo-400">{prototype.title}</h3>
                      <p className="text-[11px] text-white/40 uppercase tracking-widest mt-1">{prototype.description}</p>
                    </div>

                    <div className="flex-1 overflow-y-auto px-8 pb-8 scrollbar-hide">
                       <div className="prose prose-invert prose-indigo prose-sm max-w-none">
                          <ReactMarkdown>{prototype.explanation}</ReactMarkdown>
                       </div>
                       
                       <div className="mt-8 rounded-2xl bg-black/40 border border-white/5 overflow-hidden">
                          <div className="px-4 py-2 bg-white/[0.02] border-b border-white/5 flex items-center justify-between">
                            <span className="text-[10px] font-mono text-white/20 italic">generated_source.tsx</span>
                            <div className="flex gap-1.5">
                              <div className="w-2 h-2 rounded-full bg-white/5" />
                              <div className="w-2 h-2 rounded-full bg-white/5" />
                            </div>
                          </div>
                          <pre className="p-6 text-[11px] font-mono leading-relaxed text-indigo-200/40">
                             <code>{prototype.code}</code>
                          </pre>
                       </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>

      {/* Pricing Modal */}
      <AnimatePresence>
        {showPricing && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6"
          >
            <div className="absolute inset-0 bg-black/95 backdrop-blur-2xl" onClick={() => setShowPricing(false)} />
            
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-5xl bg-[#050505] border border-white/10 rounded-[3rem] p-16 overflow-hidden shadow-2xl"
            >
              <button onClick={() => setShowPricing(false)} className="absolute top-10 right-10 p-2 text-white/20 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>

              <div className="mb-12">
                <h2 className="text-4xl font-serif italic mb-2">Access Tiers</h2>
                <p className="text-white/40 text-sm">Choose your level of creation power.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {PLANS.map((p) => (
                  <div 
                    key={p.tier}
                    className={cn(
                      "p-6 rounded-3xl border transition-all flex flex-col gap-6 relative group",
                      tier === p.tier 
                        ? "bg-indigo-600/5 border-indigo-500/50" 
                        : "bg-white/[0.02] border-white/5 hover:border-white/10"
                    )}
                  >
                    {p.tier === UserTier.MAX && (
                      <div className="absolute -top-3 right-6 px-2 py-1 bg-indigo-600 text-[9px] font-bold rounded uppercase tracking-tighter shadow-lg shadow-indigo-500/30">Popular</div>
                    )}
                    
                    <div>
                      <span className={cn("text-[10px] font-bold uppercase tracking-widest text-white/40 group-hover:text-indigo-400 transition-colors", tier === p.tier && "text-indigo-400")}>{p.name}</span>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-3xl font-serif italic">{p.price}</span>
                        <span className="text-[10px] text-white/20 uppercase font-bold">/mo</span>
                      </div>
                    </div>

                    <div className="flex-1 space-y-3">
                      {p.features.map((f, idx) => (
                        <div key={idx} className="flex items-center gap-3">
                          {f.included ? (
                            <Check className="w-3 h-3 text-indigo-400 shrink-0" />
                          ) : (
                            <X className="w-3 h-3 text-white/10 shrink-0" />
                          )}
                          <span className={cn("text-[11px] font-medium tracking-tight", f.included ? "text-white/80" : "text-white/20")}>{f.label}</span>
                        </div>
                      ))}
                    </div>

                    <button 
                      onClick={() => {
                        setTier(p.tier);
                        setShowPricing(false);
                      }}
                      className={cn(
                        "w-full py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all",
                        tier === p.tier 
                          ? "bg-white text-black" 
                          : "bg-white/[0.05] border border-white/10 hover:bg-white/10 text-white"
                      )}
                    >
                      {tier === p.tier ? "Current tier" : "Select Tier"}
                    </button>
                  </div>
                ))}
              </div>

              {/* Aesthetic Accents */}
              <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-indigo-600/10 blur-[100px] rounded-full" />
              <div className="absolute -top-24 -right-24 w-80 h-80 bg-indigo-600/5 blur-[100px] rounded-full" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="max-w-7xl mx-auto px-8 py-16 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-8 text-[9px] text-white/20 uppercase tracking-[0.4em] font-bold">
        <div className="flex items-center gap-12">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-white/5 rounded flex items-center justify-center text-[8px] italic">V</div>
            <span>VoxProto AI v2.0</span>
          </div>
          <a href="#" className="hover:text-white transition-colors">Privacy</a>
          <a href="#" className="hover:text-white transition-colors">Terms</a>
        </div>
        <div className="flex items-center gap-8">
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-3 h-3 text-indigo-400/50" />
            Zero-Trust Env
          </span>
          <span className="flex items-center gap-2">
            <Globe className="w-3 h-3 text-indigo-400" />
            Global Edge
          </span>
        </div>
      </footer>
    </div>
  );
}

