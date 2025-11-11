import React from 'react';
import { StoryboardPanel as StoryboardPanelType } from '../types';
import { CloseIcon, ChevronLeftIcon, ChevronRightIcon } from './icons';

interface ImageModalProps {
  panel: StoryboardPanelType;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
}

const ImageModal: React.FC<ImageModalProps> = ({ panel, onClose, onNext, onPrev }) => {
  return (
    <div 
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4" 
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="fixed inset-0" onClick={onClose}></div>

      <div className="relative max-w-4xl max-h-full w-full bg-gray-900 border border-gray-700 rounded-lg shadow-2xl flex flex-col">
        <img 
          src={panel.imageUrl} 
          alt={`Storyboard for: ${panel.text}`} 
          className="w-full h-auto object-contain rounded-t-lg"
          style={{ maxHeight: '75vh' }}
        />
        <div className="p-4 border-t border-gray-700 bg-gray-800/50 rounded-b-lg">
          <p id="modal-title" className="text-gray-300 text-center">{panel.text}</p>
        </div>
      </div>
      
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors p-2 bg-black/50 rounded-full focus:outline-none focus:ring-2 focus:ring-white"
        aria-label="Close"
      >
        <CloseIcon className="w-6 h-6" />
      </button>

      <button
        onClick={onPrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors p-2 bg-black/50 rounded-full focus:outline-none focus:ring-2 focus:ring-white"
        aria-label="Previous image"
      >
        <ChevronLeftIcon className="w-8 h-8" />
      </button>

      <button
        onClick={onNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors p-2 bg-black/50 rounded-full focus:outline-none focus:ring-2 focus:ring-white"
        aria-label="Next image"
      >
        <ChevronRightIcon className="w-8 h-8" />
      </button>
    </div>
  );
};

export default ImageModal;