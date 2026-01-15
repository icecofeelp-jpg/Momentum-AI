
import React, { useRef } from 'react';

interface ImageUploadProps {
  onImageSelect: (base64: string) => void;
  disabled: boolean;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onImageSelect, disabled }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        onImageSelect(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBoxClick = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  return (
    <div 
      onClick={handleBoxClick}
      className={`
        w-full max-w-xl mx-auto p-12 border-2 border-dashed rounded-3xl cursor-pointer transition-all duration-300
        flex flex-col items-center justify-center space-y-4
        ${disabled 
          ? 'border-slate-700 opacity-50 cursor-not-allowed' 
          : 'border-slate-700 hover:border-indigo-500 hover:bg-slate-800/50'}
      `}
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleFileChange}
        disabled={disabled}
      />
      
      <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
      
      <div className="text-center">
        <p className="text-lg font-semibold text-slate-200">Upload person image</p>
        <p className="text-sm text-slate-400">Identify characters and predict their next moves</p>
      </div>

      <button className="px-6 py-2 bg-indigo-600 text-white rounded-full font-medium hover:bg-indigo-500 transition-colors">
        Browse Files
      </button>
    </div>
  );
};

export default ImageUpload;
