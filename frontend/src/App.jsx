import React, { useState, useEffect } from 'react';

export default function VeriFaceDashboard() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [showVerdict, setShowVerdict] = useState(false); // Controls the anime text reveal

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
    setResult(null); 
    setShowVerdict(false);
    
    // Create a local URL to preview the video instantly
    if (file) {
      setVideoPreviewUrl(URL.createObjectURL(file));
    } else {
      setVideoPreviewUrl(null);
    }
  };

  const runAnalysis = async () => {
    if (!selectedFile) return alert("Please select a video file first.");

    setIsAnalyzing(true);
    setResult(null);
    setShowVerdict(false);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/analyze', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      
      if (data.status === "success") {
        setResult(data);
        // Delay the text reveal slightly for dramatic effect
        setTimeout(() => setShowVerdict(true), 100);
      } else {
        alert("Analysis failed: " + data.message);
      }
    } catch (error) {
      console.error("API Error:", error);
      alert("Backend connection failed.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Upgraded Terminology
  const isFake = result?.classification === 'FAKE';
  const displayVerdict = isFake ? 'MANIPULATED' : 'AUTHENTIC';
  
  // Anime-style visual effects
  const accentText = isFake ? 'text-red-500' : 'text-emerald-400';
  const accentBorder = isFake ? 'border-red-500 shadow-[0_0_50px_rgba(239,68,68,0.4)]' : 'border-emerald-500 shadow-[0_0_50px_rgba(16,185,129,0.3)]';
  const animeBackground = isFake 
    ? 'bg-gradient-to-br from-red-950 via-[#0b1120] to-[#0b1120]' 
    : 'bg-gradient-to-br from-emerald-950 via-[#0b1120] to-[#0b1120]';

  return (
    <div className="min-h-screen bg-[#050810] text-slate-300 font-sans p-6 md:p-10 flex flex-col items-center selection:bg-cyan-500 selection:text-white">
      
      {/* HEADER */}
      <div className="w-full max-w-6xl mb-8 border-b border-slate-800 pb-6 flex justify-between items-end">
        <div>
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-widest uppercase">
            VeriFace <span className="text-cyan-500">Ultra</span>
            </h1>
            <p className="text-slate-500 text-sm tracking-[0.3em] mt-2 font-bold">
            CITIZEN FORENSIC & PROTECTION PORTAL
            </p>
        </div>
        <div className="hidden md:block text-right">
            <p className="text-red-500 font-bold tracking-widest text-sm animate-pulse">EMERGENCY HELPLINE: 1930</p>
            <p className="text-slate-500 text-xs">cybercrime.gov.in</p>
        </div>
      </div>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: UPLOAD & PREVIEW */}
        <div className="flex flex-col gap-6">
          <div className="bg-[#0e1526] p-6 rounded-2xl border border-slate-800 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-1 bg-cyan-500"></div>
            <h2 className="text-xs font-bold text-slate-400 tracking-[0.2em] mb-4">TARGET MEDIA</h2>
            
            <input 
              type="file" 
              accept="video/mp4,video/x-m4v,video/*" 
              onChange={handleFileChange}
              className="w-full bg-[#050810] text-slate-300 text-xs p-3 rounded-xl border border-slate-700 mb-4 cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-cyan-900 file:text-cyan-400 hover:file:bg-cyan-800 transition-all"
            />

            {/* LIVE VIDEO PREVIEW PLAYER */}
            {videoPreviewUrl && (
              <div className="relative mb-6 rounded-xl overflow-hidden border border-slate-700 bg-black aspect-video shadow-inner">
                <video 
                  src={videoPreviewUrl} 
                  controls 
                  className="w-full h-full object-contain opacity-90 hover:opacity-100 transition-opacity"
                />
                <div className="absolute top-2 right-2 bg-black/80 text-cyan-400 text-[10px] px-2 py-1 rounded font-mono border border-cyan-900 tracking-widest uppercase">
                  Feed Active
                </div>
              </div>
            )}

            <button 
              onClick={runAnalysis}
              disabled={isAnalyzing || !selectedFile}
              className={`w-full py-4 rounded-xl font-black text-lg tracking-[0.1em] transition-all duration-300 flex justify-center items-center gap-2 uppercase ${
                isAnalyzing 
                  ? 'bg-slate-800 text-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.2)]' 
                  : !selectedFile 
                    ? 'bg-slate-900 text-slate-600 cursor-not-allowed border border-slate-800'
                    : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.4)]'
              }`}
            >
              {isAnalyzing ? 'Uplinking to Engine...' : 'Initiate Scan'}
            </button>
          </div>

          {/* CYBERCRIME HOTLINE CARD */}
          <div className="bg-[#0e1526] p-6 rounded-2xl border border-red-900/50 relative overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-1 bg-red-600"></div>
             <h2 className="text-xs font-bold text-red-400 tracking-[0.2em] mb-3">REPORT CYBER FRAUD</h2>
             <p className="text-xs text-slate-400 mb-4 leading-relaxed">
               If you are a victim of deepfake blackmail, financial fraud, or identity theft, report it immediately.
             </p>
             <div className="bg-[#050810] p-4 rounded-lg border border-red-900/30 text-center">
                 <p className="text-[10px] text-slate-500 tracking-widest mb-1">NATIONAL HELPLINE</p>
                 <a href="tel:1930" className="text-3xl font-black text-red-500 hover:text-red-400 transition-colors">1930</a>
                 <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="block mt-2 text-xs text-cyan-500 hover:underline">www.cybercrime.gov.in</a>
             </div>
          </div>
        </div>

        {/* RIGHT COLUMN: ANIME VERDICT DISPLAY */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          <div className={`flex-1 flex flex-col justify-center min-h-[350px] bg-[#0e1526] p-10 rounded-2xl border relative overflow-hidden transition-all duration-700 ease-in-out ${result ? accentBorder : 'border-slate-800'} ${result ? animeBackground : ''}`}>
            
            {/* Anime Scanner Overlay Effect */}
            {result && !isFake && (
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent via-emerald-500/10 to-transparent animate-[translate-y_2s_ease-in-out_infinite] pointer-events-none"></div>
            )}

            <div className="relative z-10 flex flex-col items-center justify-center text-center h-full w-full">
              <h3 className={`text-xs font-bold tracking-[0.4em] mb-4 uppercase transition-opacity duration-500 ${isAnalyzing ? 'text-cyan-400 animate-pulse' : 'text-slate-500'}`}>
                {isAnalyzing ? 'Decrypting Neural Patterns...' : result ? 'Analysis Complete' : 'Awaiting Media Stream'}
              </h3>
              
              {result ? (
                <div className="flex flex-col items-center justify-center w-full">
                    
                    {/* THE CINEMATIC TEXT REVEAL */}
                    <div className="h-32 flex items-center justify-center overflow-visible">
                        <h1 className={`text-6xl md:text-8xl font-black tracking-tighter uppercase drop-shadow-2xl transition-all duration-1000 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] ${showVerdict ? 'scale-100 translate-y-0 opacity-100' : 'scale-50 translate-y-10 opacity-0 tracking-[0.5em]'} ${accentText} ${isFake ? 'animate-pulse' : ''}`}>
                            {displayVerdict}
                        </h1>
                    </div>

                    <div className={`mt-6 transition-all duration-1000 delay-300 ${showVerdict ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                        <h3 className="text-slate-500 text-xs font-bold tracking-[0.3em] mb-1">CONFIDENCE RATING</h3>
                        <h1 className={`text-5xl font-bold ${accentText}`}>
                           {result.confidence}%
                        </h1>
                    </div>
                </div>
              ) : (
                <div className="h-48 flex items-center justify-center">
                    <h1 className="text-5xl md:text-7xl font-black text-slate-800 tracking-tighter uppercase">STANDBY</h1>
                </div>
              )}
            </div>

            {/* PROGRESS BAR */}
            {result && (
              <div className="absolute bottom-0 left-0 w-full bg-[#050810] h-3 border-t border-slate-800 z-10">
                <div 
                  className={`h-full transition-all duration-[1500ms] ease-out ${isFake ? 'bg-red-500 shadow-[0_0_15px_#ef4444]' : 'bg-emerald-500 shadow-[0_0_15px_#10b981]'}`}
                  style={{ width: showVerdict ? `${result.confidence}%` : '0%' }}
                ></div>
              </div>
            )}
          </div>

          {/* EDUCATIONAL DISCLAIMER */}
          <div className="bg-[#0e1526] p-8 rounded-2xl border border-slate-800">
             <h3 className="text-cyan-500 text-sm font-bold tracking-[0.2em] mb-3 uppercase flex items-center gap-2">
                 <span>ℹ</span> Educational Disclaimer
             </h3>
             <p className="text-slate-400 text-sm leading-relaxed mb-4">
                 Generative AI and Deepfake technologies are evolving rapidly. Manipulated media is frequently used in <strong>financial scams, political misinformation, and identity theft</strong>. Always verify the source of sensitive videos. 
             </p>
             <p className="text-slate-500 text-xs leading-relaxed italic">
                 Note: This dashboard is a forensic analysis tool designed for educational and preliminary verification purposes. While highly accurate, no AI detection model is completely infallible. If you suspect criminal activity, rely on official law enforcement cyber-forensics.
             </p>
          </div>

        </div>
      </div>
    </div>
  );
}