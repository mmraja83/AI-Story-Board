import React from 'react';
import { StoryboardPanel as StoryboardPanelType } from '../types';

interface StoryboardPanelProps {
  panel: StoryboardPanelType;
  onClick: () => void;
}

const StoryboardPanel: React.FC<StoryboardPanelProps> = ({ panel, onClick }) => {
  return (
    <button 
      onClick={onClick}
      className="bg-gray-800 rounded-lg overflow-hidden shadow-xl border border-gray-700 flex flex-col transform hover:scale-105 transition-transform duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-900 text-left"
      aria-label={`View larger image for scene: ${panel.text}`}
    >
      <div className="aspect-w-16 aspect-h-9 bg-gray-900">
        <img src={panel.imageUrl} alt={`Storyboard for: ${panel.text.substring(0, 30)}...`} className="w-full h-full object-cover" />
      </div>
      <div className="p-4 flex-grow flex flex-col">
        <p className="text-gray-400 text-sm leading-relaxed flex-grow">
          {panel.text}
        </p>
      </div>
    </button>
  );
};

export default StoryboardPanel;