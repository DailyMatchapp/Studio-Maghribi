import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Mic2, 
  Volume2, 
  Settings2, 
  Sparkles, 
  Hash, 
  Youtube, 
  Download,
  Share2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ChevronDown,
  User
} from 'lucide-react';
import { generateYouTuberAudio } from './lib/gemini';
import { playPCMAudio, pcmToWavBlob } from './lib/audio-utils';

const TEMPLATES = [
  { id: 'intro', label: 'Intro (Hype)', text: 'السلام الخوت، كيدايرين؟ نتمنى تكونو بخير. ليوم جبت ليكم فيديو ناضي، غير هو قبل مانبداو ماتنساوش لايك و سابسكرايب!' },
  { id: 'review', label: 'Product Review', text: 'شوفو الدراري، هاد لبرودوي واعر بزاف مقارنة مع الثمن ديالو. جربوه وردو عليا فالكومنطيرات.' },
  { id: 'unboxing', label: 'Tech Unboxing', text: 'ليوم غانديرو unboxing لواحد التلفون ناضي بزاف! شوفو الديزاين كي داير، صراحة هاد الشركة بهراتني هاد المرة.' },
  { id: 'vlog', label: 'Travel Vlog', text: 'ليوم حنا فواحد البلاصة واعرة فالمغرب، المنظر هنا كايحمق! خليكم معايا باش تشوفو كاع التفاصيل ديال هاد الرحلة.' },
  { id: 'food', label: 'Food Review', text: 'جيت لواحد البلاصة كاتقول إنها كاتصاوب أحسن ساندويتش فالمدينة. يالاه ندوقو ونشوفو واش بصح داكشي لي كيقولو.' },
  { id: 'qa', label: 'Q&A Session', text: 'هاد المرة قررت نجاوب على الأسئلة ديالكم لي خليتو ليا فالإنستغرام. كاينين شي أسئلة غريبة بزاف ولكن هانية!' },
  { id: 'shoutout', label: 'Fan Shoutout', text: 'واحد الـ big shoutout لواحد المتابع وفي لي ديما كايخلي ليا لي كومنطير الزوينين. شكرا بزاف على الدعم ديالكم الخوت!' },
  { id: 'hype', label: 'Gaming Hype', text: 'أووووه شفتو هاد القطة؟ ناضية بزاف! والله حتى حماقت على هاد الجيم!' },
  { id: 'outro', label: 'Outro (Goodbye)', text: 'كان هادشي لي كاين فهاد الفيديو، تهلاو فالراس و تلاقاو فالفيديو الجاي ان شاء الله، بيس!' },
];

const VOICES = [
  { id: 'Charon', label: 'Simo (Hype King)', desc: 'Energetic & Fast', sample: 'السلام الخوت! ليوم فيديو نااضي بزااف!' },
  { id: 'Puck', label: 'Anas (Playful)', desc: 'Youthful & Chill', sample: 'شكو للي واجد لواحد الفلوق جديد؟ هانية الدراري؟' },
  { id: 'Fenrir', label: 'Moussa (Boss)', desc: 'Deep & Powerful', sample: 'شوفو الدراري، هاد المراجعة غاتكون قاصحة شوية.' },
  { id: 'Kore', label: 'Ghita (Smooth)', desc: 'Friendly & Narrative', sample: 'مرحبا بيكم ففيديو جديد، كنتمنى تكونو على خير.' },
  { id: 'Zephyr', label: 'Omar (Cool)', desc: 'Balanced & Clean', sample: 'ليوم غانهضرو على واحد الموضوع كيهمنا كاملين.' },
];

export default function App() {
  const [text, setText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [status, setStatus] = useState<'idle' | 'generating' | 'playing' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [activeTemplate, setActiveTemplate] = useState('intro');
  const [speed, setSpeed] = useState(1.0);
  const [selectedVoice, setSelectedVoice] = useState(VOICES[0]);
  const [isVoiceDropdownOpen, setIsVoiceDropdownOpen] = useState(false);
  const currentAudioRef = useRef<string | null>(null);

  const handleGenerateAndPlay = async () => {
    if (!text.trim()) return;

    try {
      setIsGenerating(true);
      setStatus('generating');
      setErrorMessage('');

      const base64 = await generateYouTuberAudio(text, selectedVoice.id);

      if (base64) {
        currentAudioRef.current = base64;
        setStatus('playing');
        await playPCMAudio(base64, 24000, speed);
        setStatus('idle');
      } else {
        throw new Error('No audio data received');
      }
    } catch (err) {
      console.error(err);
      setStatus('error');
      setErrorMessage('Chbe7 mouchkila f l-audio. Try again fam!');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTemplateClick = (templateId: string, templateText: string) => {
    setText(templateText);
    setActiveTemplate(templateId);
  };

  const handleDownload = () => {
    if (!currentAudioRef.current) return;
    const blob = pcmToWavBlob(currentAudioRef.current);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `YouTuber_Audio_${Date.now()}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePreviewVoice = async (e: React.MouseEvent, voiceId: string, sampleText: string) => {
    e.stopPropagation();
    try {
      setStatus('generating');
      const base64 = await generateYouTuberAudio(sampleText, voiceId);
      if (base64) {
        setStatus('playing');
        await playPCMAudio(base64, 24000, 1.0);
        setStatus('idle');
      }
    } catch (err) {
      console.error(err);
      setStatus('idle');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 overflow-hidden">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel w-full max-w-[1024px] min-h-[660px] grid grid-cols-1 lg:grid-cols-[240px_1fr_220px] gap-5 p-6 relative"
      >
        {/* Sidebar Left - Templates & Branding */}
        <div className="flex flex-col gap-6">
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-1">
              <Youtube className="text-accent-secondary" size={24} />
              <h1 className="text-xl font-extrabold tracking-tight text-accent-secondary uppercase">Studio <span className="text-white">Maghribi</span></h1>
            </div>
            <p className="text-[11px] font-mono text-white/40 uppercase tracking-[0.2em] px-1">AI Voice Creator v3.1</p>
          </div>

          <div className="flex flex-col gap-3 h-full max-h-[380px] overflow-y-auto pr-2 custom-scrollbar">
            <span className="text-[10px] font-mono text-white/30 uppercase tracking-widest px-1 sticky top-0 bg-[#0f0c29]/80 backdrop-blur-sm pb-1 z-10">Content Presets</span>
            {TEMPLATES.map((t) => (
              <div
                key={t.id}
                onClick={() => handleTemplateClick(t.id, t.text)}
                className={`nav-item-glass ${activeTemplate === t.id ? 'active' : ''}`}
              >
                <div className="text-sm font-medium mb-0.5">{t.label}</div>
                <div className="text-[10px] opacity-50 uppercase font-mono tracking-tighter">Energy Level: 0.85</div>
              </div>
            ))}
          </div>

          <div className="mt-auto p-4 rounded-xl bg-accent-secondary/10 border border-accent-secondary/20 text-center">
            <div className="text-[10px] opacity-60 uppercase mb-1 font-mono tracking-widest">CREDITS REMAINING</div>
            <div className="text-xl font-bold">1,450 🇲🇦</div>
          </div>
        </div>

        {/* Main Content - Script & Interaction */}
        <main className="flex flex-col gap-4">
          <div className="flex-grow glass-panel bg-black/20 border-white/5 p-6 relative flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="text-[11px] font-mono uppercase tracking-[0.2em] opacity-40">Input Script (Darija)</div>
              <div className="flex items-center gap-2">
                 <div className={`w-2 h-2 rounded-full ${status === 'idle' ? 'bg-white/10' : 'bg-accent-green recording-pulse'}`} />
                 <span className="text-[10px] font-mono text-white/40 uppercase">Live Engine</span>
              </div>
            </div>
            
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Khlik naddi... ktb hna ay haja bghiti l-voice iybouha..."
              className="flex-grow w-full bg-transparent border-none text-white placeholder:text-white/10 focus:outline-none font-sans text-2xl leading-relaxed resize-none text-right"
              dir="rtl"
            />
            
            <div className="mt-4 flex items-center justify-between text-white/30 text-[11px] font-mono uppercase tracking-widest">
              <div>{text.length} Characters | Audio Prep: Ready</div>
              <Sparkles size={14} className="text-accent-green opacity-40" />
            </div>
          </div>

          {/* Audio Visualizer */}
          <div className="flex flex-col gap-3">
            <div className="h-[120px] glass-panel bg-white/[0.02] border-white/5 flex items-center justify-center gap-1.5 px-8 relative overflow-hidden">
              {[...Array(24)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={status === 'playing' ? {
                    height: [10, Math.random() * 80 + 10, 10],
                  } : { height: 12 }}
                  transition={{
                    duration: 0.5,
                    repeat: Infinity,
                    delay: i * 0.05
                  }}
                  className="visualizer-bar-glass flex-1 max-w-[4px]"
                  style={{ opacity: 0.3 + (i / 24) * 0.7 }}
                />
              ))}
              
              {/* Overlay speed badge when playing */}
              {status === 'playing' && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute bottom-2 right-4 px-2 py-1 bg-accent-secondary/20 rounded-md border border-accent-secondary/30 text-[9px] font-mono font-bold text-accent-secondary"
                >
                  SPEED: {speed.toFixed(1)}X
                </motion.div>
              )}
            </div>

            <div className="glass-panel p-4 bg-white/[0.01] border-white/5 flex items-center gap-6">
              <div className="flex-grow space-y-2">
                <div className="flex justify-between items-center text-[10px] font-mono uppercase tracking-widest text-white/30">
                  <span>Playback Speed</span>
                  <span className="text-white/60">{speed.toFixed(2)}x</span>
                </div>
                <input 
                  type="range"
                  min="0.5"
                  max="2.0"
                  step="0.1"
                  value={speed}
                  onChange={(e) => setSpeed(parseFloat(e.target.value))}
                  className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-accent-secondary"
                />
              </div>
              <div className="flex gap-2">
                {[0.5, 1.0, 1.5, 2.0].map((v) => (
                  <button
                    key={v}
                    onClick={() => setSpeed(v)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-mono border transition-all ${speed === v ? 'bg-accent-secondary/20 border-accent-secondary/40 text-accent-secondary' : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'}`}
                  >
                    {v.toFixed(1)}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              disabled={isGenerating || !text.trim()}
              onClick={handleGenerateAndPlay}
              className={`flex-grow h-[56px] btn-glass-primary shadow-lg ${isGenerating || !text.trim() ? 'opacity-40 grayscale cursor-not-allowed' : ''}`}
            >
              {isGenerating ? (
                <div className="flex items-center justify-center gap-3">
                  <Loader2 className="animate-spin" size={20} />
                  <span>PREPARING ENGINE...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-3">
                  <Mic2 size={20} />
                  <span>GENERATE STUDIO AUDIO</span>
                </div>
              )}
            </button>
            <button 
              onClick={() => setText('')}
              className="w-[56px] h-[56px] glass-panel hover:bg-white/[0.08] flex items-center justify-center transition-all"
            >
              <AlertCircle size={20} className="text-white/40" />
            </button>
          </div>
        </main>

        {/* Sidebar Right - Settings & Viral Info */}
        <aside className="flex flex-col gap-6">
          <div className="space-y-4">
            <div className="text-[12px] font-bold tracking-widest uppercase mb-4">Voice Settings</div>
            
            <div className="space-y-4 mb-6">
              <label className="text-[11px] opacity-40 uppercase font-mono tracking-widest block">AI Persona (Voice Model)</label>
              <div className="relative">
                <button 
                  onClick={() => setIsVoiceDropdownOpen(!isVoiceDropdownOpen)}
                  className="w-full bg-white/[0.03] border border-white/10 rounded-xl p-3 flex items-center justify-between hover:bg-white/[0.06] transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-accent-secondary/20 flex items-center justify-center text-accent-secondary">
                      <User size={16} />
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-bold">{selectedVoice.label}</div>
                      <div className="text-[9px] opacity-40 font-mono uppercase">{selectedVoice.desc}</div>
                    </div>
                  </div>
                  <ChevronDown size={16} className={`transition-transform duration-300 ${isVoiceDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {isVoiceDropdownOpen && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute top-full left-0 right-0 mt-2 z-50 glass-panel border-white/10 overflow-hidden shadow-2xl"
                    >
                      {VOICES.map((v) => (
                        <button
                          key={v.id}
                          onClick={() => {
                            setSelectedVoice(v);
                            setIsVoiceDropdownOpen(false);
                          }}
                          className={`w-full p-3 text-left hover:bg-white/5 transition-colors flex items-center justify-between border-b border-white/5 last:border-0 ${selectedVoice.id === v.id ? 'bg-accent-secondary/10' : ''}`}
                        >
                          <div className="flex flex-col">
                            <span className="text-xs font-bold">{v.label}</span>
                            <span className="text-[9px] opacity-40 uppercase font-mono">{v.desc}</span>
                          </div>
                          <div 
                            onClick={(e) => handlePreviewVoice(e, v.id, v.sample)}
                            className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all"
                          >
                            <Play size={12} />
                          </div>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <label className="text-[11px] opacity-40 uppercase font-mono tracking-widest block">Energy Level (0.85)</label>
              <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '85%' }}
                  className="h-full bg-accent-secondary"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <label className="text-[11px] opacity-40 uppercase font-mono tracking-widest block">Human Fillers (الخوت، صافي)</label>
              <div className="flex items-center gap-3 bg-white/[0.03] p-2 rounded-lg border border-white/5">
                <div className="w-8 h-4 bg-accent-green rounded-full relative">
                  <div className="w-3 h-3 bg-white rounded-full absolute right-0.5 top-0.5" />
                </div>
                <span className="text-[11px] font-medium text-accent-green">Auto-Injection ON</span>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-white/10 pt-6">
            <div className="text-[12px] font-bold tracking-widest uppercase mb-4">Viral Potential</div>
            <div className="space-y-3">
              <div className="stat-pill-glass">High Hook Detection</div>
              <div className="stat-pill-glass bg-blue-500/10 text-blue-400">Shareable Format</div>
              <p className="text-[10px] text-white/30 italic leading-relaxed pt-2">
                "Hna kan khlliwha high energy bach n-fam dyalk t-hype. Mn b3d asahbi ghir bartegui l-video!"
              </p>
            </div>
          </div>

          <div className="mt-auto space-y-2">
            <AnimatePresence>
              {currentAudioRef.current && (
                <motion.button
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  onClick={handleDownload}
                  className="w-full h-12 bg-accent-green/10 hover:bg-accent-green/20 border border-accent-green/20 rounded-2xl flex items-center justify-center gap-3 text-accent-green transition-all group shadow-lg shadow-accent-green/5"
                >
                  <Download size={18} className="group-hover:translate-y-0.5 transition-transform" />
                  <span className="font-mono text-xs font-bold uppercase tracking-widest">Save .WAV Audio</span>
                </motion.button>
              )}
            </AnimatePresence>
            
            <button className="w-full h-10 glass-panel bg-white/[0.03] border-white/5 flex items-center justify-center gap-2 text-[10px] uppercase font-mono tracking-[0.2em] hover:bg-white/[0.08] transition-all group">
              <Settings2 size={14} className="group-hover:rotate-45 transition-transform" />
              <span>Studio Config</span>
            </button>
          </div>
        </aside>

        {/* Status Error Display */}
        <AnimatePresence>
          {status === 'error' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-dark-bg/60 backdrop-blur-md rounded-[24px]"
            >
              <div className="glass-panel p-8 max-w-sm text-center space-y-4 border-red-500/20">
                <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle size={32} className="text-red-500" />
                </div>
                <div className="font-display text-xl uppercase text-red-500 tracking-widest">Engine Error</div>
                <p className="text-sm text-white/60">{errorMessage}</p>
                <button 
                  onClick={() => setStatus('idle')}
                  className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors font-bold uppercase text-[12px] tracking-widest"
                >
                  Return to Studio
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Marquee Background */}
      <div className="fixed bottom-0 left-0 w-full overflow-hidden border-t border-white/5 bg-black/50 backdrop-blur-xl py-2 z-0">
        <div className="marquee-text font-mono text-[9px] uppercase tracking-[0.5em] text-white/20">
          STUDIO MAGHRIBI • DARIJA_AI_V3.1 • FROSTED_GLASS_UI • HIGH_ENERGY_FLOW • NO_BOT_TONE • FAMILY_FRIENDLY • STUDIO_MAGHRIBI • DARIJA_AI_V3.1 • 
        </div>
      </div>
    </div>
  );
}

