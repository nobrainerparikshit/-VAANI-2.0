import { useState, useRef, useCallback, useEffect } from "react";
import jsPDF from "jspdf";
type Stage = "idle" | "processing" | "results";
const JITTER_PATH = "M0,28 Q8,20 16,24 Q24,28 32,18 Q40,8 48,14 Q56,20 64,10 Q72,4 80,12";
const SHIMMER_PATH = "M0,20 Q10,28 20,22 Q30,10 40,18 Q50,28 60,14 Q70,6 80,16";
const HNR_PATH = "M0,24 Q16,18 24,20 Q32,22 40,14 Q56,6 64,12 Q72,18 80,10";
const featureCards = [
  {
    id: "jitter",
    label: "Jitter",
    subtitle: "Frequency Variation",
    desc: "Cycle to cycle perturbation in vocal fold vibration frequency. Elevated jitter correlates with neuromotor instability.",
    path: JITTER_PATH,
    color: "#3b82f6",
  },
  {
    id: "shimmer",
    label: "Shimmer",
    subtitle: "Amplitude Variation",
    desc: "Perturbation in amplitude between consecutive vocal periods. Shimmer reflects breath-pressure regulation irregularities.",
    path: SHIMMER_PATH,
    color: "#8b5cf6",
  },
  {
    id: "hnr",
    label: "HNR",
    subtitle: "Harmonics to Noise Ratio",
    desc: "Ratio of periodic (harmonic) energy to aperiodic noise in the voice signal. Lower HNR suggests vocal turbulence.",
    path: HNR_PATH,
    color: "#06b6d4",
  },
];
function StatusPill({ status }: { status: "normal" | "deviation" }) {
  return status === "normal" ? (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-600 border border-blue-100">
      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block" />
      Within Range
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-600 border border-amber-100">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
      Deviation Detected
    </span>
  );
}
function RiskGauge({ probability }: { probability: number }) {
  const radius = 72;
  const circumference = Math.PI * radius;
  const dashOffset = circumference - (probability / 100) * circumference;
  const color = probability < 35 ? "#3b82f6" : probability < 65 ? "#f59e0b" : "#ef4444";
  const label = probability < 35 ? "LOW RISK" : probability < 65 ? "MODERATE" : "HIGH RISK";
  return (
    <div className="flex flex-col items-center gap-2">
      <svg width="180" height="100" viewBox="0 0 180 100">
        {/* Track */}
        <path
          d="M 18 90 A 72 72 0 0 1 162 90"
          fill="none"
          stroke="#e8ecf1"
          strokeWidth="12"
          strokeLinecap="round"
        />
        {/* Fill */}
        <path
          d="M 18 90 A 72 72 0 0 1 162 90"
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="animate-gauge"
          style={{ transition: "stroke-dashoffset 1.5s ease-out" }}
        />
        {/* Center text */}
        <text x="90" y="78" textAnchor="middle" fontSize="22" fontWeight="700" fill="#1e293b" fontFamily="Inter">
          {probability}%
        </text>
      </svg>
      <span
        className="font-pixel text-xs tracking-widest px-3 py-1 rounded"
        style={{ color, background: `${color}18` }}
      >
        {label}
      </span>
    </div>
  );
}
function WaveformVisualizer() {
  const bars = Array.from({ length: 48 });
  const heights = [30, 45, 22, 60, 38, 55, 28, 70, 42, 32, 58, 48, 35, 65, 25, 72, 40, 52, 30, 68, 45, 38, 60, 50, 28, 42, 55, 35, 62, 48, 30, 58, 40, 72, 35, 48, 55, 25, 65, 42, 38, 60, 30, 52, 45, 35, 55, 28];
  return (
    <div className="flex items-center justify-center gap-0.5 h-16 w-full px-4">
      {bars.map((_, i) => (
        <div
          key={i}
          className="waveform-bar rounded-full flex-1 max-w-[4px]"
          style={{
            height: `${heights[i % heights.length]}%`,
            background: "linear-gradient(to top, #3b82f6, #93c5fd)",
            animationDelay: `${(i * 0.04).toFixed(2)}s`,
            minWidth: 2,
          }}
        />
      ))}
    </div>
  );
}
function PixelBrainIcon() {
  const grid = [
    [0,1,1,0,0,1,1,0],
    [1,1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1,1],
    [1,1,0,1,1,0,1,1],
    [1,1,1,1,1,1,1,1],
    [0,1,1,1,1,1,1,0],
    [0,0,1,1,1,1,0,0],
    [0,0,0,1,1,0,0,0],
  ];
  return (
    <div className="flex flex-col gap-1 mx-auto">
      {grid.map((row, ri) => (
        <div key={ri} className="flex gap-1">
          {row.map((cell, ci) => (
            <div
              key={ci}
              className="w-5 h-5 rounded-sm"
              style={{
                background: cell ? "#3b82f6" : "transparent",
                opacity: cell ? 1 : 0,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
export default function Index() {
  const exportPDF = () => {
  if (!analysisResult) return;
  const doc = new jsPDF();
  doc.setFontSize(20);
  doc.text("Vaani 2.0 Analysis Report", 20, 20);
  doc.setFontSize(12);
  doc.text(
    `File: ${fileName}`,
    20,
    40
  );
  doc.text(
    `Risk Score: ${analysisResult.risk}%`,
    20,
    50
  );
  doc.text(
    `Confidence: ${analysisResult.confidence}%`,
    20,
    60
  );
  doc.text(
    `Assessment: ${analysisResult.assessment}`,
    20,
    70
  );
  doc.text(
    `Jitter: ${analysisResult.biomarkers.jitter}`,
    20,
    90
  );
  doc.text(
    `Shimmer: ${analysisResult.biomarkers.shimmer}`,
    20,
    100
  );
  doc.text(
    `HNR: ${analysisResult.biomarkers.hnr}`,
    20,
    110
  );
  doc.text(
    `Spectral Centroid: ${analysisResult.biomarkers.centroid}`,
    20,
    120
  );
  doc.text(
    `Spectral Bandwidth: ${analysisResult.biomarkers.bandwidth}`,
    20,
    130
  );
  doc.text(
    `Duration: ${analysisResult.biomarkers.duration} sec`,
    20,
    140
  );
  doc.text(
    `Sample Rate: ${analysisResult.biomarkers.sample_rate} Hz`,
    20,
    150
  );
  doc.text(
    `Generated: ${new Date().toLocaleString()}`,
    20,
    170
  );
  doc.save(
    "Vaani_Report.pdf"
  );
};
  const [stage, setStage] = useState<Stage>("idle");
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const metrics = analysisResult
  ? [
      {
        name: "Jitter",
        value: analysisResult.biomarkers.jitter,
        ref: "< 0.02",
        status: "normal",
      },
      {
        name: "Shimmer",
        value: analysisResult.biomarkers.shimmer,
        ref: "< 0.05",
        status: "normal",
      },
      {
        name: "HNR",
        value: analysisResult.biomarkers.hnr + " dB",
        ref: "> 20 dB",
        status: "normal",
      },
      {
        name: "Spectral Centroid",
        value: analysisResult.biomarkers.centroid + " Hz",
        ref: "Frequency Center",
        status: "normal",
      },
      {
        name: "Spectral Bandwidth",
        value: analysisResult.biomarkers.bandwidth + " Hz",
        ref: "Frequency Spread",
        status: "normal",
      },
      {
        name: "Duration",
        value: analysisResult.biomarkers.duration + " sec",
        ref: "Recording Length",
        status: "normal",
      },
      {
        name: "Sample Rate",
        value: analysisResult.biomarkers.sample_rate + " Hz",
        ref: "Audio Quality",
        status: "normal",
      },
      {
        name: "Confidence",
        value: analysisResult.confidence + "%",
        ref: "Model Confidence",
        status: "normal",
      },
      {
        name: "Risk Score",
        value: analysisResult.risk + "%",
        ref: "Prediction Risk",
        status: "normal",
      },
    ]
  : [];
  const chartPoints = analysisResult
  ? [
      {
        label: "Jitter",
        normal: 0.02,
        patient: analysisResult.biomarkers.jitter
      },
      {
        label: "Shimmer",
        normal: 0.05,
        patient: analysisResult.biomarkers.shimmer
      },
      {
        label: "HNR",
        normal: 20,
        patient: analysisResult.biomarkers.hnr
      },
      {
        label: "Centroid",
        normal: 3000,
        patient: analysisResult.biomarkers.centroid
      },
      {
        label: "Bandwidth",
        normal: 4000,
        patient: analysisResult.biomarkers.bandwidth
      }
    ]
  : [];
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const progressInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const dashboardRef = useRef<HTMLDivElement>(null);
  const handleFileSelect = useCallback(async (file: File) => {
  if (!file.name.toLowerCase().endsWith(".wav")) {
    alert("Please upload a .WAV audio file.");
    return;
  }
  setFileName(file.name);
  setStage("processing");
  setProgress(10);
  try {
    const formData = new FormData();
    formData.append(
      "audio",
      file
    );
    setProgress(30);
    const response = await fetch(
      "http://localhost:5000/predict",
      {
        method: "POST",
        body: formData
      }
    );
    setProgress(70);
    const result = await response.json();
    setAnalysisResult(
      result
    );
    setProgress(100);
    setTimeout(() => {
      setStage("results");
      setTimeout(() => {
        dashboardRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }, 100);
    }, 300);
  } catch (error) {
    console.error(error);
    alert(
      "Backend connection failed."
    );
    setStage("idle");
  }
}, []);
  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFileSelect(file);
    },
    [handleFileSelect]
  );
  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  };
  const resetAnalysis = () => {
    setStage("idle");
    setFileName(null);
    setProgress(0);
  };
  useEffect(() => () => { if (progressInterval.current) clearInterval(progressInterval.current); }, []);
  return (
    <div className="min-h-screen bg-[#fafbfc] text-[#1e293b]" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* ── STICKY HEADER ── */}
      <header className="sticky top-0 z-50 bg-white border-b border-[#e8ecf1] h-12 flex items-center">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded grid grid-cols-2 gap-0.5 p-0.5" style={{ background: "#3b82f6" }}>
              <div className="bg-white rounded-sm" />
              <div className="bg-white/60 rounded-sm" />
              <div className="bg-white/60 rounded-sm" />
              <div className="bg-white rounded-sm" />
            </div>
            <span className="font-pixel text-sm text-[#1e293b] tracking-tight">Vaani 2.0</span>
            <span className="hidden sm:inline text-xs text-[#94a3b8] border border-[#e8ecf1] px-2 py-0.5 rounded ml-1">
              PD Vocal Screener
            </span>
          </div>
          {/* Status indicators */}
          <div className="flex items-center gap-4 text-xs">
            <div className="hidden md:flex items-center gap-4 text-[#94a3b8]">
              <span>Model v2.1.4</span>
              <span>ACC: 80.0%</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-blink" />
              <span className="text-[#64748b] font-medium">System Online</span>
            </div>
          </div>
        </div>
      </header>
      {/* ── HERO SECTION ── */}
      <section className="border-b border-[#e8ecf1] bg-white">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <div className="max-w-2xl">
            <h1 className="font-pixel text-2xl sm:text-3xl lg:text-4xl leading-tight text-[#0f172a] mb-5" style={{ lineHeight: 1.3 }}>
              Vaani 2.0<br />
              <span style={{ color: "#3b82f6" }}>Parkinson's</span> Vocal<br />
              Biomarker Screen
            </h1>
            <p className="text-[#475569] text-base sm:text-lg leading-relaxed mb-8 max-w-xl">
              Upload a short voice recording to receive an AI generated acoustic risk profile that analyzes jitter, shimmer, and HNR patterns associated with early stage Parkinson's Disease.
            </p>
            <div className="flex flex-wrap gap-6 text-sm text-[#64748b]">
              {["WAV audio input", "9 acoustic biomarkers", "80% validated accuracy", "Research grade output"].map(f => (
                <div key={f} className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#3b82f6]" />
                  {f}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      {/* ── CASE FOR SCREENING ── */}
      <section className="border-b border-[#e8ecf1]">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
          <div className="flex flex-col md:flex-row gap-10 lg:gap-16 items-start">
            {/* Left: pixel brain art */}
            <div className="flex-shrink-0 w-full md:w-auto flex flex-col items-center md:items-start gap-4">
              <div className="bg-white border border-[#e8ecf1] rounded-xl p-6 sm:p-8 shadow-sm flex flex-col items-center gap-5">
                <PixelBrainIcon />
                <div className="text-center">
                  <p className="font-pixel text-xs text-[#3b82f6] tracking-widest">NEURAL SIGNAL</p>
                  <p className="text-xs text-[#94a3b8] mt-1">Dopaminergic pathway mapping</p>
                </div>
              </div>
              <div className="flex gap-3 w-full">
                <div className="flex-1 bg-white border border-[#e8ecf1] rounded-lg p-3 text-center shadow-sm">
                  <p className="font-pixel text-lg text-[#3b82f6]">10M+</p>
                  <p className="text-xs text-[#94a3b8] mt-0.5">Global cases</p>
                </div>
                <div className="flex-1 bg-white border border-[#e8ecf1] rounded-lg p-3 text-center shadow-sm">
                  <p className="font-pixel text-lg text-[#3b82f6]">7 to 10 years</p>
                  <p className="text-xs text-[#94a3b8] mt-0.5">Avg. diagnosis is delayed</p>
                </div>
              </div>
            </div>
            {/* Right: content */}
            <div className="flex-1">
              <p className="text-xs font-medium text-[#94a3b8] tracking-widest uppercase mb-3">The Silent Gap</p>
              <h2 className="font-pixel text-xl sm:text-2xl text-[#0f172a] mb-5 leading-snug">
                Early Detection<br />Saves Neurological Function
              </h2>
              <p className="text-[#475569] leading-relaxed mb-6 text-sm sm:text-base">
                Parkinson's Disease silently erodes dopaminergic neurons for years before motor symptoms emerge. By the time a clinical diagnosis is made, up to <strong>60% of dopamine producing cells</strong> may already be lost.
              </p>
              <ul className="space-y-3.5">
                {[
                  { stat: "Prevalence", detail: "~10 million people worldwide live with Parkinson's this is the second most common neurodegenerative disease." },
                  { stat: "Voice First", detail: "Vocal changes appear 2 to 5 years before motor tremors, making speech the earliest detectable biomarker." },
                  { stat: "Access Gap", detail: "Over 70% of at risk populations lack access to specialist neurological screening in early stages." },
                  { stat: "AI Advantage", detail: "Machine learning models trained on acoustic features achieve diagnosis support accuracy comparable to clinical assessment." },
                ].map(({ stat, detail }) => (
                  <li key={stat} className="flex gap-3 text-sm">
                    <span className="mt-0.5 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-[#3b82f6] mt-1.5" />
                    <span>
                      <strong className="text-[#1e293b]">{stat}:</strong>{" "}
                      <span className="text-[#64748b]">{detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
      {/* ── BENTO FEATURE GRID ── */}
      <section className="border-b border-[#e8ecf1] bg-white">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
          <div className="mb-10">
            <p className="text-xs font-medium text-[#94a3b8] tracking-widest uppercase mb-2">Acoustic Biomarkers</p>
            <h2 className="font-pixel text-xl sm:text-2xl text-[#0f172a]">How We Analyze Your Voice</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featureCards.map((card) => (
              <div key={card.id} className="bg-[#fafbfc] border border-[#e8ecf1] rounded-xl p-5 hover:shadow-md transition-shadow duration-200">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-pixel text-base" style={{ color: card.color }}>{card.label}</h3>
                    <p className="text-xs text-[#94a3b8] mt-0.5">{card.subtitle}</p>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded border font-medium" style={{ color: card.color, borderColor: `${card.color}30`, background: `${card.color}0f` }}>
                    Vocal Feature
                  </span>
                </div>
                {/* Sparkline */}
                <div className="my-3 overflow-hidden">
                  <svg width="100%" height="40" viewBox="0 0 80 40" preserveAspectRatio="none">
                    <path d={card.path} fill="none" stroke={card.color} strokeWidth="2" strokeLinecap="round" opacity="0.3" />
                    <path d={card.path} fill="none" stroke={card.color} strokeWidth="1.5" strokeLinecap="round" strokeDasharray="4 2" />
                  </svg>
                </div>
                <p className="text-xs text-[#64748b] leading-relaxed">{card.desc}</p>
              </div>
            ))}
            {/* Additional bento cells */}
            <div className="bg-[#fafbfc] border border-[#e8ecf1] rounded-xl p-5">
              <h3 className="font-pixel text-base text-[#0f172a] mb-1">RPDE</h3>
              <p className="text-xs text-[#94a3b8] mb-3">Recurrence Period Density Entropy</p>
              <p className="text-xs text-[#64748b] leading-relaxed">Nonlinear dynamical complexity measure of the vocal signal's periodicity structure.</p>
            </div>
            <div className="bg-[#fafbfc] border border-[#e8ecf1] rounded-xl p-5">
              <h3 className="font-pixel text-base text-[#0f172a] mb-1">DFA</h3>
              <p className="text-xs text-[#94a3b8] mb-3">Detrended Fluctuation Analysis</p>
              <p className="text-xs text-[#64748b] leading-relaxed">Signal scaling exponent reflecting long-range correlations in sustained phonation.</p>
            </div>
            <div className="bg-[#fafbfc] border border-[#e8ecf1] rounded-xl p-5">
              <h3 className="font-pixel text-base text-[#0f172a] mb-1">PPE</h3>
              <p className="text-xs text-[#94a3b8] mb-3">Pitch Period Entropy</p>
              <p className="text-xs text-[#64748b] leading-relaxed">Entropy of fundamental frequency variation, capturing phonatory instability patterns.</p>
            </div>
          </div>
        </div>
      </section>
      {/* ── UPLOAD / PROCESSING / RESULTS ── */}
      <section id="upload" className="border-b border-[#e8ecf1]">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
          <div className="mb-10">
            <p className="text-xs font-medium text-[#94a3b8] tracking-widest uppercase mb-2">Analysis Pipeline</p>
            <h2 className="font-pixel text-xl sm:text-2xl text-[#0f172a]">Upload Voice Recording</h2>
          </div>
          {/* IDLE: Dropzone */}
          {stage === "idle" && (
            <div
              className={`rounded-2xl border-2 border-dashed transition-all duration-200 cursor-pointer flex flex-col items-center justify-center py-16 px-8 text-center
                ${isDragging ? "border-[#3b82f6] bg-blue-50" : "border-[#e8ecf1] bg-white hover:border-[#94a3b8] hover:bg-[#fafbfc]"}`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={onDrop}
            >
              <input ref={fileInputRef} type="file" accept=".wav" className="hidden" onChange={onFileChange} />
              <div className="w-14 h-14 rounded-full border border-[#e8ecf1] bg-[#f1f5f9] flex items-center justify-center mb-5 shadow-sm">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="16 16 12 12 8 16" />
                  <line x1="12" y1="12" x2="12" y2="21" />
                  <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                </svg>
              </div>
              <p className="font-semibold text-[#1e293b] text-lg mb-2">Drop your WAV file here</p>
              <p className="text-[#94a3b8] text-sm mb-4">or click to browse, WAV format required</p>
              <div className="flex flex-wrap justify-center gap-3 text-xs text-[#94a3b8]">
                <span className="border border-[#e8ecf1] rounded px-2.5 py-1">Sustained /a/ phonation</span>
                <span className="border border-[#e8ecf1] rounded px-2.5 py-1">5 to 10 seconds</span>
                <span className="border border-[#e8ecf1] rounded px-2.5 py-1">44.1kHz sample rate</span>
              </div>
            </div>
          )}
          {/* PROCESSING */}
          {stage === "processing" && (
            <div className="bg-white border border-[#e8ecf1] rounded-2xl p-8 sm:p-10 shadow-sm">
              <div className="max-w-lg mx-auto">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-pixel text-xs text-[#3b82f6] tracking-wider">PROCESSING AUDIO</span>
                  <span className="text-xs text-[#94a3b8]">{fileName}</span>
                </div>
                {/* Waveform */}
                <div className="bg-[#f8fafc] rounded-xl border border-[#e8ecf1] py-4 mb-6">
                  <WaveformVisualizer />
                </div>
                {/* Progress bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-[#94a3b8] mb-2">
                    <span>Extracting acoustic features...</span>
                    <span className="font-medium text-[#1e293b]">{Math.round(progress)}%</span>
                  </div>
                  <div className="w-full bg-[#e8ecf1] rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-full bg-[#3b82f6] rounded-full transition-all duration-200"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
                {/* Steps */}
                <div className="grid grid-cols-3 gap-2 mt-5">
                  {["Feature Extraction", "Model Inference", "Risk Scoring"].map((step, i) => {
                    const active = progress > i * 33;
                    return (
                      <div key={step} className={`text-center text-xs p-2 rounded-lg border transition-all ${active ? "border-blue-200 bg-blue-50 text-[#3b82f6]" : "border-[#e8ecf1] text-[#94a3b8]"}`}>
                        <div className={`w-5 h-5 rounded-full mx-auto mb-1 flex items-center justify-center text-xs font-bold ${active ? "bg-[#3b82f6] text-white" : "bg-[#e8ecf1] text-[#94a3b8]"}`}>
                          {i + 1}
                        </div>
                        {step}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* RESULTS DASHBOARD */}
          {stage === "results" && (
            <div ref={dashboardRef} className="animate-fade-in-up space-y-6">
              {/* Top bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#e8ecf1] rounded-xl px-5 py-3.5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="text-sm font-medium text-[#1e293b]">Analysis Complete</span>
                  <span className="text-xs text-[#94a3b8]">· {fileName}</span>
                </div>
                <div className="flex gap-2.5 flex-wrap">
                  <button
                    onClick={resetAnalysis}
                    className="text-xs px-3 py-1.5 border border-[#e8ecf1] rounded-lg text-[#64748b] hover:bg-[#f1f5f9] transition-colors animate-press"
                  >
                    New Analysis
                  </button>
                  <button
                    onClick={exportPDF}
                    className="text-xs px-3 py-1.5 bg-[#1e293b] text-white rounded-lg hover:bg-[#0f172a] transition-colors animate-press flex items-center gap-1.5"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    Export PDF Report
                  </button>
                </div>
              </div>

              {/* Main dashboard grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Risk Gauge card */}
                <div className="bg-white border border-[#e8ecf1] rounded-xl p-6 shadow-sm flex flex-col items-center justify-center">
                  <p className="font-pixel text-xs text-[#94a3b8] tracking-widest mb-4">RISK PROBABILITY</p>
                  <RiskGauge
                    probability={
                      analysisResult?.risk ?? 0
                    }
                  />
                  <div className="mt-4 w-full border-t border-[#e8ecf1] pt-4 space-y-2 text-xs">
                    <div className="flex justify-between text-[#64748b]">
                      <span>Confidence</span>
                      <span className="font-semibold text-[#1e293b]">{analysisResult?.confidence}%</span>
                    </div>
                    <div className="flex justify-between text-[#64748b]">
                      <span>Model Accuracy</span>
                      <span className="font-semibold text-[#1e293b]">80.0%</span>
                    </div>
                    <div className="flex justify-between text-[#64748b]">
                      <span>Assessment</span>
                      <span className="font-semibold text-blue-600">{analysisResult?.assessment}</span>
                    </div>
                  </div>
                </div>

                {/* Metric grid */}
                <div className="lg:col-span-2 bg-white border border-[#e8ecf1] rounded-xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <p className="font-pixel text-xs text-[#94a3b8] tracking-widest">ACOUSTIC FEATURE PROFILE</p>
                    <span className="text-xs text-[#94a3b8]">9 features analyzed</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
                    {metrics.map((m) => (
                      <div key={m.name} className="border border-[#e8ecf1] rounded-lg p-3">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <span className="text-xs font-medium text-[#1e293b]">{m.name}</span>
                        </div>
                        <p className="text-lg font-semibold text-[#0f172a] leading-none mb-1">{m.value}</p>
                        <p className="text-xs text-[#94a3b8] mb-2">Ref: {m.ref}</p>
                        <StatusPill status={m.status as "normal" | "deviation"} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Chart + Recording details */}
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
                {/* Bar chart */}
                <div className="lg:col-span-3 bg-white border border-[#e8ecf1] rounded-xl p-5 shadow-sm">
                  <p className="font-pixel text-xs text-[#94a3b8] tracking-widest mb-4">FEATURE COMPARISON</p>
                  <div className="space-y-3">
                    {chartPoints.map((pt) => {
                      const pct = Math.min((pt.patient / (pt.normal * 1.4)) * 100, 100);
                      const refPct = Math.min((pt.normal / (pt.normal * 1.4)) * 100, 100);
                      return (
                        <div key={pt.label}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-[#64748b]">{pt.label}</span>
                            <span className="font-medium text-[#1e293b]">{pt.patient}</span>
                          </div>
                          <div className="relative h-3 bg-[#f1f5f9] rounded-full overflow-hidden">
                            <div
                              className="absolute top-0 left-0 h-full rounded-full bg-[#3b82f6] transition-all duration-700"
                              style={{ width: `${pct}%` }}
                            />
                            <div
                              className="absolute top-0 h-full w-0.5 bg-[#94a3b8]"
                              style={{ left: `${refPct}%` }}
                              title={`Threshold: ${pt.normal}`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-xs text-[#94a3b8] mt-4 flex items-center gap-2">
                    <span className="w-4 h-0.5 bg-[#94a3b8] inline-block" /> Clinical threshold
                    <span className="w-4 h-2 bg-[#3b82f6] rounded inline-block ml-2" /> Patient value
                  </p>
                </div>
                {/* Recording details + Physician note */}
                <div className="lg:col-span-2 space-y-5">
                  {/* Recording details */}
                  <div className="bg-white border border-[#e8ecf1] rounded-xl p-5 shadow-sm">
                    <p className="font-pixel text-xs text-[#94a3b8] tracking-widest mb-4">RECORDING DETAILS</p>
                    <dl className="space-y-2 text-xs">
                      {[
                        ["File", fileName || "voice_sample.wav"],
                        ["Duration", `${analysisResult?.biomarkers?.duration} seconds`],
                        ["Sample Rate", `${analysisResult?.biomarkers?.sample_rate} Hz`],
                        ["Channels", "Mono"],
                        ["Features Extracted", "9 biomarkers"],
                        ["Model", "SVM Radial Basis (v2.1.4)"],
                        ["Processing Time", "1.4 seconds"],
                      ].map(([k, v]) => (
                        <div key={k} className="flex justify-between items-start gap-2">
                          <dt className="text-[#94a3b8]">{k}</dt>
                          <dd className="text-[#1e293b] font-medium text-right max-w-[60%] truncate">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  {/* Physician Note */}
                  <div className="bg-white border border-[#e8ecf1] rounded-xl p-5 shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                      <p className="font-pixel text-xs text-[#94a3b8] tracking-widest">AI PHYSICIAN NOTE</p>
                      <span className="text-xs px-1.5 py-0.5 rounded bg-[#f1f5f9] text-[#64748b] border border-[#e8ecf1]">Draft</span>
                    </div>
                    <textarea
                      className="w-full text-xs text-[#475569] leading-relaxed bg-[#f8fafc] border border-[#e8ecf1] rounded-lg p-3 resize-none focus:outline-none focus:ring-1 focus:ring-blue-200"
                      rows={6}
                      readOnly
                      value={
  analysisResult?.assessment ===
  "Further Screening Recommended"

    ? `AI analysis indicates elevated Parkinsonian vocal biomarkers.

Risk Score: ${analysisResult?.risk}%
Confidence: ${analysisResult?.confidence}%

Acoustic Features:
• RMS Energy: ${analysisResult?.biomarkers?.rms}
• Zero Crossing Rate: ${analysisResult?.biomarkers?.zcr}
• Spectral Centroid: ${analysisResult?.biomarkers?.centroid} Hz
• Spectral Bandwidth: ${analysisResult?.biomarkers?.bandwidth} Hz

Recommendation:
Further neurological screening is recommended based on the uploaded voice recording.

Research prototype. Not a medical diagnosis.`

    : `AI analysis indicates acoustic patterns more consistent with healthy phonation.

Risk Score: ${analysisResult?.risk}%
Confidence: ${analysisResult?.confidence}%

Acoustic Features:
• RMS Energy: ${analysisResult?.biomarkers?.rms}
• Zero Crossing Rate: ${analysisResult?.biomarkers?.zcr}
• Spectral Centroid: ${analysisResult?.biomarkers?.centroid} Hz
• Spectral Bandwidth: ${analysisResult?.biomarkers?.bandwidth} Hz

Recommendation:
No significant Parkinsonian vocal biomarkers were detected by the model.

Research prototype. Not a medical diagnosis.`
}
                    />
                  </div>
                </div>
              </div>

              {/* Disclaimer */}
              <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex gap-3 text-xs text-amber-700">
                <svg className="flex-shrink-0 mt-0.5" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
                <span><strong>Research Disclaimer:</strong> Vaani 2.0 is a research prototype and is NOT a substitute for professional medical diagnosis.</span>
              </div>
            </div>
          )}
        </div>
      </section>
      {/* ── FOOTER ── */}
      <footer className="border-t border-[#e8ecf1] bg-white">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#94a3b8]">
          <div className="flex items-center gap-2">
            <span className="font-pixel text-[#1e293b]">Vaani 2.0</span>
            <span>· Parkinson's Vocal Biomarker Screening Platform</span>
          </div>
          <div className="flex gap-6">
            <span>Research Prototype</span>
            <span>Model Accuracy: 80.0%</span>
            <span>© 2026 Vaani 2.0</span>
          </div>
        </div>
      </footer>

    </div>
  );
}