import React, { useState, useCallback, useEffect } from 'react';
import { generateStoryboardFromScript } from './services/geminiService';
import { StoryboardPanel as StoryboardPanelType } from './types';
import Header from './components/Header';
import ScriptInput from './components/ScriptInput';
import StoryboardPanel from './components/StoryboardPanel';
import Spinner from './components/Spinner';
import ImageModal from './components/ImageModal';

const App: React.FC = () => {
  const [script, setScript] = useState<string>('');
  const [storyboardPanels, setStoryboardPanels] = useState<StoryboardPanelType[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [selectedPanelIndex, setSelectedPanelIndex] = useState<number | null>(null);

  const isModalOpen = selectedPanelIndex !== null;

  const handleGenerate = useCallback(async () => {
    if (!script.trim()) {
      setError('Script cannot be empty.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setStoryboardPanels([]);
    setLoadingMessage('Preparing to generate storyboard...');

    try {
      const panels = await generateStoryboardFromScript(script, (message) => {
        setLoadingMessage(message);
      });
      setStoryboardPanels(panels);
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(`Failed to generate storyboard. ${errorMessage}`);
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, [script]);

  const handleOpenModal = (index: number) => {
    setSelectedPanelIndex(index);
  };

  const handleCloseModal = () => {
    setSelectedPanelIndex(null);
  };

  const handleNextImage = useCallback(() => {
    if (selectedPanelIndex !== null) {
      setSelectedPanelIndex((prevIndex) =>
        prevIndex === null ? 0 : (prevIndex + 1) % storyboardPanels.length
      );
    }
  }, [selectedPanelIndex, storyboardPanels.length]);
  
  const handlePrevImage = useCallback(() => {
    if (selectedPanelIndex !== null) {
      setSelectedPanelIndex((prevIndex) =>
        prevIndex === null ? 0 : (prevIndex - 1 + storyboardPanels.length) % storyboardPanels.length
      );
    }
  }, [selectedPanelIndex, storyboardPanels.length]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isModalOpen) return;

      if (event.key === 'ArrowRight') {
        handleNextImage();
      } else if (event.key === 'ArrowLeft') {
        handlePrevImage();
      } else if (event.key === 'Escape') {
        handleCloseModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isModalOpen, handleNextImage, handlePrevImage]);


  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <p className="text-center text-gray-400 mb-8">
            Upload or paste your story script. The app will split it into scenes and generate a storyboard image for each part.
          </p>
          
          <ScriptInput
            script={script}
            onScriptChange={setScript}
            onGenerate={handleGenerate}
            isLoading={isLoading}
          />

          {error && (
            <div className="mt-6 bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg text-center">
              <p className="font-semibold">Error</p>
              <p>{error}</p>
            </div>
          )}

          {isLoading && (
            <div className="mt-12 flex flex-col items-center justify-center space-y-4">
              <Spinner />
              <p className="text-lg text-indigo-400 animate-pulse">{loadingMessage}</p>
            </div>
          )}

          {!isLoading && storyboardPanels.length > 0 && (
            <div className="mt-12">
              <h2 className="text-3xl font-bold text-center mb-8 text-white">Generated Storyboard</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {storyboardPanels.map((panel, index) => (
                  <StoryboardPanel 
                    key={panel.id} 
                    panel={panel} 
                    onClick={() => handleOpenModal(index)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {isModalOpen && selectedPanelIndex !== null && storyboardPanels[selectedPanelIndex] && (
        <ImageModal
          panel={storyboardPanels[selectedPanelIndex]}
          onClose={handleCloseModal}
          onNext={handleNextImage}
          onPrev={handlePrevImage}
        />
      )}
    </div>
  );
};

export default App;