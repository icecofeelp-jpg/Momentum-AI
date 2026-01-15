
import React, { useState } from 'react';
import Header from './components/Header';
import ImageUpload from './components/ImageUpload';
import LoadingOverlay from './components/LoadingOverlay';
import { analyzePersonInImage, generateFutureImage } from './services/geminiService';
import { AppState, GeneratedResult, AspectRatio } from './types';

const RATIO_OPTIONS: { label: string; value: AspectRatio; icon: string }[] = [
  { label: '1:1', value: '1:1', icon: 'M4 4h16v16H4z' },
  { label: '16:9', value: '16:9', icon: 'M2 6h20v12H2z' },
  { label: '9:16', value: '9:16', icon: 'M6 2h12v20H6z' },
  { label: '3:4', value: '3:4', icon: 'M5 3h14v18H5z' },
  { label: '4:3', value: '4:3', icon: 'M3 5h18v14H3z' },
];

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [result, setResult] = useState<GeneratedResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedRatio, setSelectedRatio] = useState<AspectRatio>('1:1');

  const handleImageSelect = async (base64: string) => {
    try {
      setError(null);
      setState(AppState.ANALYZING);
      
      // Step 1: Analyze
      const analysis = await analyzePersonInImage(base64);
      
      setState(AppState.GENERATING);
      
      // Step 2: Generate both future images
      const generationPromises = analysis.predictions.map(async (prediction) => {
        const imageUrl = await generateFutureImage(base64, prediction, analysis.characterDescription, selectedRatio);
        return {
          description: prediction.actionDescription,
          imageUrl
        };
      });

      const generatedImages = await Promise.all(generationPromises);

      setResult({
        originalImage: `data:image/jpeg;base64,${base64}`,
        predictions: generatedImages
      });
      
      setState(AppState.SUCCESS);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
      setState(AppState.ERROR);
    }
  };

  const handleDownload = (dataUrl: string, fileName: string) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${fileName.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const reset = () => {
    setResult(null);
    setState(AppState.IDLE);
    setError(null);
  };

  return (
    <div className="min-h-screen pb-20 overflow-x-hidden">
      <LoadingOverlay state={state} />
      
      <div className="container mx-auto px-4 max-w-6xl">
        <Header />

        {state === AppState.IDLE && (
          <div className="mt-12 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Aspect Ratio Selector */}
            <div className="max-w-xl mx-auto flex flex-col items-center space-y-4">
              <label className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Select Generation Ratio</label>
              <div className="flex flex-wrap justify-center gap-3 p-1.5 bg-slate-800/50 rounded-2xl border border-slate-700">
                {RATIO_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setSelectedRatio(opt.value)}
                    className={`
                      flex items-center space-x-2 px-4 py-2 rounded-xl transition-all
                      ${selectedRatio === opt.value 
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' 
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'}
                    `}
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d={opt.icon} fillOpacity={selectedRatio === opt.value ? "1" : "0.5"} />
                    </svg>
                    <span className="font-medium text-sm">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <ImageUpload onImageSelect={handleImageSelect} disabled={false} />
            
            <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 px-4 opacity-50 grayscale hover:grayscale-0 hover:opacity-100 transition-all">
              <div className="glass-panel p-6 rounded-3xl text-center space-y-4">
                <div className="text-3xl">🔍</div>
                <h3 className="font-bold text-indigo-300">Context Analysis</h3>
                <p className="text-sm text-slate-400">Identifies poses, clothing, and environment details.</p>
              </div>
              <div className="glass-panel p-6 rounded-3xl text-center space-y-4">
                <div className="text-3xl">🔮</div>
                <h3 className="font-bold text-indigo-300">Action Prediction</h3>
                <p className="text-sm text-slate-400">Reasoning about logical human behavior and intent.</p>
              </div>
              <div className="glass-panel p-6 rounded-3xl text-center space-y-4">
                <div className="text-3xl">✨</div>
                <h3 className="font-bold text-indigo-300">Visual Continuity</h3>
                <p className="text-sm text-slate-400">Generating character-consistent future outcomes.</p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-8 max-w-xl mx-auto p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-center">
            {error}
            <button onClick={reset} className="ml-4 underline font-medium">Try again</button>
          </div>
        )}

        {result && state === AppState.SUCCESS && (
          <div className="mt-8 space-y-12 animate-in fade-in duration-700">
            <div className="flex flex-col items-center">
              <button 
                onClick={reset}
                className="mb-8 px-8 py-3 bg-slate-800 text-slate-300 border border-slate-700 rounded-full hover:bg-slate-700 transition-all font-medium flex items-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1z" clipRule="evenodd" />
                  <path fillRule="evenodd" d="M12.793 12.374a1 1 0 111.885-.666A5.002 5.002 0 0014.001 13H11a1 1 0 010-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 011.885-.666z" clipRule="evenodd" />
                </svg>
                Try Another Image
              </button>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full items-start">
                {/* Original */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-slate-400 mb-2 font-medium uppercase tracking-wider text-xs">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-500"></div>
                    Current Moment
                  </div>
                  <div className="relative group overflow-hidden rounded-[2.5rem] border border-slate-700">
                    <img 
                      src={result.originalImage} 
                      alt="Original" 
                      className="w-full object-cover shadow-2xl"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6 opacity-0 group-hover:opacity-100 transition-opacity">
                      <p className="text-white text-sm">Reference Context</p>
                    </div>
                  </div>
                </div>

                {/* Predictions */}
                {result.predictions.map((pred, idx) => (
                  <div key={idx} className="space-y-4">
                    <div className="flex items-center gap-2 text-indigo-400 mb-2 font-medium uppercase tracking-wider text-xs">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                      Potential Future {idx + 1}
                    </div>
                    <div className="relative group overflow-hidden rounded-[2.5rem] border border-indigo-500/30">
                      <img 
                        src={pred.imageUrl} 
                        alt={pred.description} 
                        className="w-full object-cover shadow-2xl shadow-indigo-500/10"
                      />
                      
                      {/* Download Button */}
                      <button 
                        onClick={() => handleDownload(pred.imageUrl, pred.description)}
                        className="absolute top-4 right-4 p-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-white/20 active:scale-90"
                        title="Download Prediction"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                      </button>

                      <div className="absolute inset-0 bg-gradient-to-t from-indigo-950/80 via-transparent to-transparent flex flex-col justify-end p-6 pointer-events-none">
                        <span className="text-xs text-indigo-300 font-bold uppercase tracking-widest mb-1">Prediction</span>
                        <p className="text-white font-medium leading-snug">{pred.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <footer className="mt-20 border-t border-slate-800 pt-8 text-center text-slate-500 text-sm">
        <p>&copy; 2024 Momentum AI. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default App;
