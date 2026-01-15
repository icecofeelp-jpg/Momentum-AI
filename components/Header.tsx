
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="py-8 text-center space-y-2">
      <div className="inline-flex items-center space-x-2 bg-indigo-500/10 border border-indigo-500/20 px-4 py-1.5 rounded-full mb-4">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
        </span>
        <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Powered by Gemini AI</span>
      </div>
      <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">Momentum AI</h1>
      <p className="text-slate-400 max-w-2xl mx-auto text-lg px-4">
        Upload a photo to predict and visualize the immediate future of characters.
      </p>
    </header>
  );
};

export default Header;
