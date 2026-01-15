
import React from 'react';
import { AppState } from '../types';

interface LoadingOverlayProps {
  state: AppState;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ state }) => {
  if (state !== AppState.ANALYZING && state !== AppState.GENERATING) return null;

  const getMessage = () => {
    switch (state) {
      case AppState.ANALYZING:
        return "Analyzing current scene and predicting timelines...";
      case AppState.GENERATING:
        return "Visualizing future possibilities...";
      default:
        return "Processing...";
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-md">
      <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-6"></div>
      <p className="text-xl font-medium text-indigo-200 animate-pulse">{getMessage()}</p>
      <p className="text-sm text-slate-400 mt-2">This may take a moment as our AI processes your request.</p>
    </div>
  );
};

export default LoadingOverlay;
