
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  FileText, 
  Activity, 
  ClipboardList, 
  Brain, 
  AlertCircle, 
  Heart, 
  XCircle, 
  RefreshCcw,
  Stethoscope,
  Loader2,
  Terminal,
  ArrowRight
} from 'lucide-react';
import { CaseStep, PatientData } from './types';
import { CLINICAL_CONTENT, STORAGE_KEY } from './constants';
import { MedicalCard } from './components/MedicalCard';
import { Badge } from './components/Badge';
import { LandingExperience } from './components/LandingExperience';
import confetti from 'canvas-confetti';

const REJECT_MESSAGES = [
  "Wait, that's not how the story is supposed to go! 🥺",
  "Error: My heart can't handle this choice. Please reconsider?",
  "System alert: Excessive sadness detected. Love.exe has crashed.",
  "Oops! That button seems to be broken. Try the other one? ❤️",
  "Logic Error: Life is 1000% better with you. Rejection is illogical!",
  "Critical Failure: You're way too amazing to say no to.",
  "The 'No' button is currently out of service for maintenance. 🛠️",
  "Wait! I have more cheesy jokes to tell you! Don't go!",
  "Security Alert: Your heart is too precious to be anywhere but with me.",
  "Stack Overflow: Too many reasons to love you. Please try again! 🥰"
];

const GIPHY_URLS = {
  celebration: "https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExOHd6OXZrZDAxZTlycHFyeDNtc2JmdzhudHEzeDh4ZWh1MDB2eHp0aSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/Pk9n41p2yA7CFGJg60/giphy.gif",
  rejected: "https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExaHJwOXBqY2Y5dHlwenB0bHpycWg4cHU0c3IzaWFjd296ZjRhNmtobiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/XjxgUV6B8uCzARN4iD/giphy.gif"
};

/**
 * Giphy Component for celebratory content
 */
const GiphyCelebration: React.FC = () => {
  return (
    <div className="relative group rounded-xl overflow-hidden shadow-2xl border-4 border-white transform transition-transform hover:scale-105 duration-500">
      <img src={GIPHY_URLS.celebration} alt="Celebration" className="w-full h-40 sm:h-48 object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-pink-500/20 to-transparent pointer-events-none" />
    </div>
  );
};

/**
 * Giphy Component for rejection content
 */
const GiphyRejected: React.FC = () => {
  return (
    <div className="relative group rounded-xl overflow-hidden shadow-xl border-4 border-white transform transition-transform hover:scale-[1.02] duration-500 max-w-[240px] sm:max-w-[280px] mx-auto">
      <img src={GIPHY_URLS.rejected} alt="Sad Pleading" className="w-full h-32 sm:h-40 object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/20 to-transparent pointer-events-none" />
    </div>
  );
};

/**
 * FloatingHearts background component
 */
const FloatingHearts: React.FC = () => {
  const hearts = useMemo(() => {
    return Array.from({ length: 25 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 20}s`,
      duration: `${12 + Math.random() * 12}s`,
      size: 14 + Math.random() * 20,
      opacity: 0.1 + Math.random() * 0.25,
      rotation: Math.random() * 360
    }));
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {hearts.map((h) => (
        <div 
          key={h.id}
          className="heart-particle" 
          style={{ 
            '--left': h.left, 
            '--delay': h.delay, 
            '--duration': h.duration,
          } as React.CSSProperties}
        >
          <Heart 
            className="heart-icon"
            size={h.size}
            fill="#f43f5e"
            strokeWidth={0}
            style={{ 
              opacity: h.opacity, 
              transform: `rotate(${h.rotation}deg)` 
            }}
          />
        </div>
      ))}
    </div>
  );
};

const InteractiveButton: React.FC<{
  onClick: () => void;
  className?: string;
  tooltip?: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
}> = ({ onClick, className, tooltip, children, icon }) => (
  <div className="relative group flex items-center justify-center w-full sm:w-auto">
    <button 
      onClick={onClick}
      className={`
        ${className} 
        w-full sm:w-auto relative flex items-center justify-center gap-3 transition-all duration-300 
        hover:scale-[1.03] active:scale-[0.97] shadow-lg hover:shadow-2xl border border-white/10
        px-6 py-4 sm:px-10 sm:py-5 rounded-xl sm:rounded-2xl
      `}
    >
      <span className="relative z-10 flex items-center gap-3 font-bold uppercase tracking-[0.1em] sm:tracking-[0.15em] text-xs sm:text-sm">
        {children}
        {icon}
      </span>
      <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none rounded-xl sm:rounded-2xl" />
    </button>
    {tooltip && (
      <div className="hidden sm:block absolute bottom-full mb-6 left-1/2 -translate-x-1/2 px-4 py-2 bg-slate-900/95 backdrop-blur-sm text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none whitespace-nowrap z-50 shadow-2xl translate-y-2 group-hover:translate-y-0">
        {tooltip}
        <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-slate-900/95" />
      </div>
    )}
  </div>
);

const playSuccessSound = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    const audioCtx = new AudioContextClass();
    const playTone = (freq: number, startTime: number, duration: number) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.1, startTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration);
    };
    const now = audioCtx.currentTime;
    playTone(523.25, now, 0.5); // C5
    playTone(659.25, now + 0.1, 0.5); // E5
    playTone(783.99, now + 0.2, 0.6); // G5
    playTone(1046.50, now + 0.3, 0.8); // C6
  } catch (err) {
    console.warn("Audio playback failed:", err);
  }
};

const App: React.FC = () => {
  const [showLanding, setShowLanding] = useState(true);
  const [step, setStep] = useState<CaseStep>(CaseStep.FILE);
  const [patient, setPatient] = useState<PatientData>({
    name: 'You',
    doctor: 'Myself',
    caseId: `V-${Math.floor(Math.random() * 90000) + 10000}`,
    date: new Date().toLocaleDateString()
  });
  const [rejectMessageIndex, setRejectMessageIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const doctorParam = params.get('doctor');
    const patientParam = params.get('patient');
    if (doctorParam || patientParam) {
      setPatient(prev => ({
        ...prev,
        doctor: doctorParam || prev.doctor,
        name: patientParam || prev.name
      }));
    }
    
    const savedStep = localStorage.getItem(STORAGE_KEY);
    if (savedStep) {
      const parsed = parseInt(savedStep);
      if (Object.values(CaseStep).includes(parsed)) {
        setStep(parsed);
        setShowLanding(false);
      }
    }
    // Randomize initial message
    setRejectMessageIndex(Math.floor(Math.random() * REJECT_MESSAGES.length));
  }, []);

  useEffect(() => {
    if (!showLanding) {
      localStorage.setItem(STORAGE_KEY, step.toString());
    }
    if (step === CaseStep.APPROVED) {
      confetti({
        particleCount: 200,
        spread: 100,
        origin: { y: 0.6 },
        colors: ['#f472b6', '#ec4899', '#db2777', '#be185d']
      });
    }
  }, [step, showLanding]);

  const handleEnterFlow = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setShowLanding(false);
      setIsTransitioning(false);
    }, 800);
  };

  const handleNext = () => {
    if (step < CaseStep.RECOMMENDATION) {
      setStep(prev => prev + 1);
    }
  };

  const handleAccept = () => {
    playSuccessSound();
    setStep(CaseStep.APPROVED);
  };
  
  const handleReject = () => {
    setRejectMessageIndex(Math.floor(Math.random() * REJECT_MESSAGES.length));
    setStep(CaseStep.REJECTED);
  };

  const handleRetry = () => setStep(CaseStep.RECOMMENDATION);
  const handleReset = () => {
    localStorage.removeItem(STORAGE_KEY);
    setStep(CaseStep.FILE);
    setShowLanding(true);
  };

  const doctorLabel = patient.doctor !== 'Myself' ? `Dr. ${patient.doctor}` : 'The Specialist';

  const renderStep = () => {
    switch (step) {
      case CaseStep.FILE:
        return (
          <MedicalCard 
            title="Private Case Details" 
            badgeText="Confidential" 
            badgeVariant="confidential"
            footer={
              <InteractiveButton 
                onClick={handleNext} 
                className="bg-slate-900 text-white" 
                tooltip="Open my heart's secret files"
                icon={<FileText size={18} />}
              >
                OPEN CASE FILE
              </InteractiveButton>
            }
          >
            <div className="space-y-4 sm:space-y-8 py-1 sm:py-2">
              <div className="flex justify-center">
                <div className="p-4 sm:p-6 bg-pink-50 rounded-full shadow-inner animate-pulse">
                  <Heart size={48} className="text-pink-600 fill-pink-500 sm:size-16" />
                </div>
              </div>
              <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 sm:gap-4 mono text-[10px] border border-slate-100 p-4 sm:p-6 rounded-xl bg-slate-50/50 shadow-sm">
                <div className="space-y-0.5">
                  <p className="text-slate-400 uppercase tracking-widest font-bold">THE PATIENT:</p>
                  <p className="font-black text-slate-800 break-words text-xs sm:text-sm">{patient.name}</p>
                </div>
                <div className="space-y-0.5">
                  <p className="text-slate-400 uppercase tracking-widest font-bold">THE EXPERT:</p>
                  <p className="font-black text-slate-800 break-words text-xs sm:text-sm">{doctorLabel}</p>
                </div>
                <div className="space-y-0.5">
                  <p className="text-slate-400 uppercase tracking-widest font-bold">LOVE ID:</p>
                  <p className="font-black text-slate-800 text-xs sm:text-sm">#XOXO-{patient.caseId}</p>
                </div>
                <div className="space-y-0.5">
                  <p className="text-slate-400 uppercase tracking-widest font-bold">DATE:</p>
                  <p className="font-black text-slate-800 text-xs sm:text-sm">{patient.date}</p>
                </div>
              </div>
              <p className="text-slate-500 leading-relaxed italic text-center text-xs sm:text-sm px-2 sm:px-4">
                "There’s something very sweet going on here that requires your immediate attention."
              </p>
            </div>
          </MedicalCard>
        );

      case CaseStep.COMPLAINT:
        return (
          <MedicalCard 
            title="The Main Feeling" 
            badgeText="Ongoing" 
            badgeVariant="ongoing"
            footer={
              <InteractiveButton 
                onClick={handleNext} 
                className="bg-amber-600 text-white" 
                tooltip="Let's look at all the little details"
                icon={<Activity size={18} />}
              >
                REVIEW SYMPTOMS
              </InteractiveButton>
            }
          >
            <div className="space-y-4 sm:space-y-6">
              <h3 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">The Problem...</h3>
              <p className="text-slate-600 leading-relaxed text-base sm:text-lg first-letter:text-5xl sm:first-letter:text-6xl first-letter:font-black first-letter:mr-2 first-letter:float-left first-letter:text-pink-500 first-letter:leading-[0.8]">
                {CLINICAL_CONTENT.complaint}
              </p>
            </div>
          </MedicalCard>
        );

      case CaseStep.SYMPTOMS:
        return (
          <MedicalCard 
            title="Evidence of Love" 
            badgeText="Well Documented" 
            badgeVariant="documented"
            footer={
              <InteractiveButton 
                onClick={handleNext} 
                className="bg-blue-600 text-white" 
                tooltip="Summing up my feelings..."
                icon={<Brain size={18} />}
              >
                GET FINAL ASSESSMENT
              </InteractiveButton>
            }
          >
            <div className="space-y-4 sm:space-y-6">
              <h3 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Things I've Noticed</h3>
              <ul className="space-y-2 sm:space-y-4">
                {CLINICAL_CONTENT.symptoms.map((s, i) => (
                  <li key={i} className="group flex items-start gap-3 sm:gap-4 text-slate-600 p-2 sm:p-3 rounded-lg hover:bg-blue-50/50 transition-colors">
                    <span className="mt-1 flex items-center justify-center size-4 sm:size-5 rounded-full bg-blue-100 text-blue-600 text-[9px] sm:text-[10px] font-bold shrink-0">{i + 1}</span>
                    <span className="leading-relaxed font-medium text-xs sm:text-base">{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </MedicalCard>
        );

      case CaseStep.ASSESSMENT:
        return (
          <MedicalCard 
            title="The Conclusion" 
            badgeText="Serious" 
            badgeVariant="stable"
            footer={
              <InteractiveButton 
                onClick={handleNext} 
                className="bg-emerald-600 text-white" 
                tooltip="Ready for the question?"
                icon={<AlertCircle size={18} />}
              >
                SEE RECOMMENDATION
              </InteractiveButton>
            }
          >
            <div className="space-y-4 sm:space-y-6">
              <h3 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">My Final Thoughts</h3>
              <div className="p-5 sm:p-8 bg-gradient-to-br from-pink-50 to-rose-50 border-2 border-pink-100 rounded-xl sm:rounded-2xl italic text-pink-900 leading-relaxed text-base sm:text-lg shadow-inner">
                "{CLINICAL_CONTENT.assessment}"
              </div>
              <div className="flex items-center justify-center gap-2 py-2 sm:py-4">
                <span className="h-px w-8 sm:w-12 bg-slate-200" />
                <p className="text-[9px] sm:text-[10px] text-slate-400 uppercase tracking-[0.2em] sm:tracking-[0.3em] font-bold mono">Officially Certified</p>
                <span className="h-px w-8 sm:w-12 bg-slate-200" />
              </div>
            </div>
          </MedicalCard>
        );

      case CaseStep.RECOMMENDATION:
        return (
          <MedicalCard title="Decision Time!" badgeText="Urgent" badgeVariant="urgent">
            <div className="space-y-6 sm:space-y-8 text-center py-2 sm:py-4">
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tighter uppercase">The Final Verdict</h3>
              <p className="text-slate-700 leading-relaxed text-lg sm:text-xl font-medium px-2 sm:px-4">
                {patient.name}, {CLINICAL_CONTENT.recommendation}
              </p>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center pt-4 sm:pt-8">
                <InteractiveButton 
                  onClick={handleAccept} 
                  className="bg-pink-500 text-white ring-2 sm:ring-4 ring-pink-500/10"
                  tooltip="Yes! Let's do it! 🥰"
                  icon={<Heart size={20} className="sm:size-6" fill="currentColor" />}
                >
                  YES, ALWAYS! 💌
                </InteractiveButton>
                <InteractiveButton 
                  onClick={handleReject} 
                  className="bg-white text-slate-400 hover:text-slate-600 hover:border-slate-300"
                  tooltip="Wait, don't press this! 🥺"
                  icon={<XCircle size={20} className="sm:size-6" />}
                >
                  NOPE ❌
                </InteractiveButton>
              </div>
            </div>
          </MedicalCard>
        );

      case CaseStep.APPROVED:
        return (
          <div className="text-center space-y-6 sm:space-y-10 animate-in fade-in zoom-in duration-1000 z-10 relative px-2 sm:px-4 w-full max-w-2xl">
            <div className="space-y-4 sm:space-y-6">
              <GiphyCelebration />
              <div className="space-y-2 sm:space-y-4">
                <Badge variant="approved">CASE CLOSED - STATUS: SOULMATES</Badge>
                <h1 className="text-3xl sm:text-7xl font-black text-slate-900 drop-shadow-lg tracking-tighter">
                  You Said Yes! 🎉
                </h1>
              </div>
            </div>
            
            <p className="text-lg sm:text-2xl text-slate-700 font-medium leading-relaxed max-w-xl mx-auto px-2">
              Our expert <span className="text-pink-600 font-black underline decoration-pink-300 underline-offset-4">{doctorLabel}</span> and their favorite person <span className="text-pink-600 font-black underline decoration-pink-300 underline-offset-4">{patient.name}</span> have officially started their happiest chapter ever.
            </p>

            <div className="p-4 sm:p-6 bg-white border-2 border-pink-100 rounded-xl sm:rounded-2xl inline-block shadow-2xl transform -rotate-1 hover:rotate-0 transition-transform duration-500">
              <p className="mono text-[10px] sm:text-sm text-pink-600 font-bold uppercase tracking-widest">
                Certificate of Happiness: LOVE-{new Date().getFullYear()}-{patient.caseId}
              </p>
            </div>

            <div className="flex justify-center pt-4 sm:pt-8">
              <InteractiveButton 
                onClick={handleReset} 
                className="text-slate-500 bg-white/80 backdrop-blur-md ring-1 ring-slate-200 !px-6 !py-3"
                tooltip="Relive the romance"
                icon={<RefreshCcw size={14} />}
              >
                RESTART STORY
              </InteractiveButton>
            </div>
          </div>
        );

      case CaseStep.REJECTED:
        return (
          <div className="text-center space-y-6 sm:space-y-8 max-w-md mx-auto animate-in slide-in-from-top-10 duration-700 z-10 relative px-2 sm:px-4">
            <GiphyRejected />
            
            <div className="space-y-1 sm:space-y-2">
              <div className="text-5xl sm:text-8xl font-black text-pink-200/40 select-none drop-shadow-sm leading-none">OH NO!</div>
              <h2 className="text-xl sm:text-3xl font-black text-slate-800 tracking-tight">System Failure</h2>
            </div>
            
            <p className="text-slate-600 text-sm sm:text-md px-2 sm:px-4 leading-relaxed">
              My heart just hit a <span className="font-bold text-pink-600 underline decoration-pink-200">total failure</span>. It seems there's been a mistake—you're way too perfect for this path!
            </p>
            
            <div className="group bg-white border-2 border-red-100 rounded-2xl sm:rounded-3xl p-0.5 sm:p-1 shadow-2xl overflow-hidden hover:border-red-200 transition-colors">
              <div className="bg-red-50/50 px-3 py-2 sm:px-4 sm:py-3 border-b border-red-50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Terminal size={12} className="text-red-500 sm:size-14" />
                  <span className="mono text-[9px] sm:text-[10px] font-bold text-red-600 uppercase tracking-widest">SAD_LOGS.txt</span>
                </div>
                <div className="flex gap-1">
                  <div className="size-1.5 sm:size-2 rounded-full bg-red-300" />
                  <div className="size-1.5 sm:size-2 rounded-full bg-red-200" />
                </div>
              </div>
              <div className="p-4 sm:p-8 flex items-start gap-4 sm:gap-6 text-left">
                <div className="p-2 sm:p-3 bg-red-100 rounded-xl sm:rounded-2xl shrink-0 group-hover:rotate-12 transition-transform duration-500">
                  <AlertCircle className="text-red-500 size-6 sm:size-7" />
                </div>
                <div className="space-y-0.5 sm:space-y-1 animate-in fade-in duration-500">
                  <p className="text-red-500 mono text-[8px] sm:text-[9px] font-bold uppercase tracking-tighter">HEART_BREAK_EXCEPTION</p>
                  <p className="text-red-900 text-xs sm:text-sm font-semibold leading-relaxed">
                    {REJECT_MESSAGES[rejectMessageIndex]}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 sm:pt-4">
              <InteractiveButton 
                onClick={handleRetry} 
                className="bg-slate-900 text-white w-full border-slate-700 hover:bg-slate-800 ring-4 sm:ring-8 ring-slate-900/5 py-4 sm:py-6"
                tooltip="Let's fix this little error! ❤️"
                icon={<RefreshCcw size={18} className="sm:size-20 animate-spin-slow" />}
              >
                RECONSIDER CASE
              </InteractiveButton>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const progressWidth = `${(step / 5) * 100}%`;

  return (
    <div className="min-h-screen relative overflow-x-hidden bg-gradient-to-br from-rose-50 to-pink-100 selection:bg-pink-200 selection:text-pink-900">
      <FloatingHearts />
      
      <div className={`flex flex-col items-center justify-start sm:justify-center p-4 sm:p-6 min-h-screen relative pt-8 pb-16 sm:pt-16 sm:pb-24 transition-all duration-1000 ${isTransitioning ? 'opacity-0 scale-95 blur-sm' : 'opacity-100 scale-100 blur-0'}`}>
        
        {showLanding ? (
          <LandingExperience 
            doctorName={patient.doctor} 
            onEnter={handleEnterFlow} 
          />
        ) : (
          <div className="relative z-10 flex flex-col items-center w-full max-w-xl">
            <div className="fixed top-0 left-0 w-full h-1 sm:h-2 bg-slate-200/50 overflow-hidden z-40 backdrop-blur-sm">
              <div 
                className="h-full bg-gradient-to-r from-pink-500 to-rose-500 transition-all duration-1000 ease-out shadow-[0_0_20px_rgba(236,72,153,0.8)]" 
                style={{ width: step >= CaseStep.APPROVED ? '100%' : progressWidth }} 
              />
            </div>

            {step <= CaseStep.RECOMMENDATION && (
              <div className="mb-6 sm:mb-12 flex items-center gap-1.5 sm:gap-4 text-[8px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest mono z-20 bg-white/50 backdrop-blur-md px-3 py-2 sm:px-6 sm:py-3 rounded-xl sm:rounded-2xl border border-white/80 shadow-lg max-w-[95%] overflow-x-auto no-scrollbar animate-in fade-in slide-in-from-top-4 duration-1000">
                <span className={`${step >= 1 ? 'text-pink-600' : ''} shrink-0`}>File</span>
                <span className="w-2 sm:w-4 h-px bg-slate-200 shrink-0" />
                <span className={`${step >= 2 ? 'text-pink-600' : ''} shrink-0`}>Complaint</span>
                <span className="w-2 sm:w-4 h-px bg-slate-200 shrink-0" />
                <span className={`${step >= 3 ? 'text-pink-600' : ''} shrink-0`}>Evidence</span>
                <span className="w-2 sm:w-4 h-px bg-slate-200 shrink-0" />
                <span className={`${step >= 4 ? 'text-pink-600' : ''} shrink-0`}>Findings</span>
                <span className="w-2 sm:w-4 h-px bg-slate-200 shrink-0" />
                <span className={`${step >= 5 ? 'text-pink-600' : ''} shrink-0`}>Verdict</span>
              </div>
            )}

            <div className="w-full flex justify-center animate-in fade-in slide-in-from-bottom-8 duration-700 px-1 sm:px-0">
              {renderStep()}
            </div>

            <div className="fixed bottom-3 sm:bottom-10 text-center w-full px-4">
              <p className="text-slate-400 text-[8px] sm:text-[11px] uppercase tracking-[0.2em] sm:tracking-[0.4em] font-black mono flex flex-wrap items-center gap-2 justify-center opacity-60">
                <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-ping" /> Romantic Logistics Board
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
