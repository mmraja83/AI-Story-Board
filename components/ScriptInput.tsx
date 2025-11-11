
import React, { useRef } from 'react';
import { UploadIcon } from './icons';

interface ScriptInputProps {
  script: string;
  onScriptChange: (script: string) => void;
  onGenerate: () => void;
  isLoading: boolean;
}

const ScriptInput: React.FC<ScriptInputProps> = ({ script, onScriptChange, onGenerate, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        onScriptChange(text);
      };
      reader.readAsText(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 shadow-lg">
      <textarea
        value={script}
        onChange={(e) => onScriptChange(e.target.value)}
        placeholder="Paste your script here, or upload a .txt file. Separate scenes with a blank line."
        className="w-full h-64 p-4 bg-gray-900 border border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 resize-y text-gray-200 placeholder-gray-500"
        disabled={isLoading}
      />
      <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <button
          onClick={handleUploadClick}
          className="w-full sm:w-auto flex items-center justify-center px-4 py-2 bg-gray-700 text-gray-300 rounded-md hover:bg-gray-600 transition-colors duration-200 disabled:opacity-50"
          disabled={isLoading}
        >
          <UploadIcon className="w-5 h-5 mr-2" />
          Upload Script (.txt)
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".txt"
          className="hidden"
        />
        <button
          onClick={onGenerate}
          className="w-full sm:w-auto px-8 py-3 bg-indigo-600 text-white font-bold rounded-md hover:bg-indigo-500 transition-colors duration-200 disabled:bg-indigo-800 disabled:cursor-not-allowed"
          disabled={isLoading}
        >
          {isLoading ? 'Generating...' : 'Generate Storyboard'}
        </button>
      </div>
    </div>
  );
};

export default ScriptInput;
