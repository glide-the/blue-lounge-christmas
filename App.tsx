
import React, { useState, useEffect } from 'react';
import SnowBackground from './components/SnowBackground';
import WindowCard from './components/WindowCard';
import CandleWidget from './components/CandleWidget';
import OrnamentNav from './components/OrnamentNav';
import { generateChristmasVision, generateChristmasImage } from './services/gemini';
import { AppState } from './types';
import { DREAMSCAPE_CONTENT, MEMORIES_CONTENT, WISHES_CONTENT, ECHOES_CONTENT } from './constants';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [vision, setVision] = useState<string | null>(null);
  const [imageUrl, setVisionImageUrl] = useState<string | null>(null);
  const [isLongContent, setIsLongContent] = useState(false);
  const [isImageFocused, setIsImageFocused] = useState(false);
  const [currentSectionText, setCurrentSectionText] = useState<string | null>(null);
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [interactionCount, setInteractionCount] = useState(0);

  const allSectionsContent = `${DREAMSCAPE_CONTENT}\n${MEMORIES_CONTENT}\n${WISHES_CONTENT}\n${ECHOES_CONTENT}`;

  const incrementInteraction = () => {
    setInteractionCount(prev => prev + 1);
  };

  const handleInspire = async (customPrompt?: string, specialContent?: string) => {
    // Logic: If interactionCount reaches 10, stop API calls and use cached content
    if (interactionCount >= 10) {
      if (vision || imageUrl || specialContent) {
        setState(AppState.LOADING);
        if (specialContent) {
          setIsImageFocused(false);
          setCurrentSectionText(specialContent);
          setVision(specialContent);
          setVisionImageUrl(null);
          setIsLongContent(true);
        }
        await new Promise(r => setTimeout(r, 600)); // Minimal dramatic pause
        setState(AppState.RESULT);
        return;
      }
    }

    incrementInteraction();

    if (specialContent) {
      setState(AppState.LOADING);
      setIsImageFocused(false);
      setCurrentSectionText(specialContent);
      // Simulate loading for better UX
      await new Promise(r => setTimeout(r, 1000));
      setVision(specialContent);
      setVisionImageUrl(null);
      setIsLongContent(true);
      setState(AppState.RESULT);
      return;
    }

    const activePrompt = customPrompt || prompt || "A silent night in the forest";
    const enrichedPrompt = `Context:\n${allSectionsContent}\n\nRequest: ${activePrompt}`;
    
    setState(AppState.LOADING);
    setIsLongContent(false);
    setIsImageFocused(false);
    setCurrentSectionText(null);
    
    try {
      const [text, img] = await Promise.all([
        generateChristmasVision(enrichedPrompt),
        generateChristmasImage(enrichedPrompt)
      ]);
      setVision(text || null);
      setVisionImageUrl(img || null);
      setState(AppState.RESULT);
    } catch (e) {
      setState(AppState.ERROR);
    }
  };

  const handleCandleClick = async () => {
    // Logic: If interactionCount reaches 10, stop API calls and use cached content
    if (interactionCount >= 10) {
      if (imageUrl) {
        setState(AppState.LOADING);
        setIsImageFocused(true);
        await new Promise(r => setTimeout(r, 600));
        setState(AppState.RESULT);
        return;
      }
    }

    incrementInteraction();
    const context = currentSectionText || allSectionsContent;
    const activePrompt = prompt || "A peaceful winter lounge";
    const enrichedPrompt = `Context:\n${context}\n\nVisual Request: ${activePrompt}`;

    setState(AppState.LOADING);
    
    try {
      const img = await generateChristmasImage(enrichedPrompt);
      if (img) {
        setVisionImageUrl(img);
        setIsImageFocused(true);
        if (state === AppState.IDLE) {
          setVision("The flame reveals a vision of quiet beauty...");
          setIsLongContent(false);
        }
        setState(AppState.RESULT);
      } else {
        setState(AppState.ERROR);
      }
    } catch (e) {
      setState(AppState.ERROR);
    }
  };

  const handleNavSelect = (id: string) => {
    if (id === 'dream') {
      handleInspire(undefined, DREAMSCAPE_CONTENT);
      return;
    }
    if (id === 'memory') {
      handleInspire(undefined, MEMORIES_CONTENT);
      return;
    }
    if (id === 'wish') {
      handleInspire(undefined, WISHES_CONTENT);
      return;
    }
    if (id === 'echo') {
      handleInspire(undefined, ECHOES_CONTENT);
      return;
    }

    const prompts: Record<string, string> = {
      default: "A quiet winter moment"
    };
    handleInspire(prompts[id] || prompts.default);
  };

  const renderVision = () => {
    if (!vision) return null;

    if (isLongContent) {
      return (
        <div className="w-full text-left font-serif space-y-6 text-blue-50/90 py-8 px-4 max-w-3xl animate-in fade-in slide-in-from-bottom-4 duration-1000">
          {vision.split('\n').map((line, i) => {
            if (line.startsWith('# ')) {
              return <h1 key={i} className="text-4xl md:text-5xl font-bold border-b border-blue-400/20 pb-4 mt-12 mb-8 text-white">{line.replace('# ', '')}</h1>;
            }
            if (line.startsWith('## ')) {
              return <h2 key={i} className="text-2xl md:text-3xl font-bold mt-10 mb-6 text-blue-100">{line.replace('## ', '')}</h2>;
            }
            if (line.startsWith('> ')) {
              return <blockquote key={i} className="border-l-4 border-blue-500/50 pl-6 py-2 italic text-blue-200/80 bg-blue-900/10 my-6 whitespace-pre-wrap">{line.replace('> ', '')}</blockquote>;
            }
            if (line.startsWith('![img]')) {
              const urlMatch = line.match(/\((.*?)\)/);
              const url = urlMatch ? urlMatch[1] : '';
              return (
                <div key={i} className="my-8 rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                  <img src={url} alt="Content Image" className="w-full h-auto" />
                </div>
              );
            }
            if (line.trim() === '') return <div key={i} className="h-4" />;
            if (line.startsWith('---') || line.startsWith('===')) return <hr key={i} className="border-blue-400/10 my-12" />;
            
            const processedLine = line
              .replace(/\*\*(.*?)\*\*/g, '<b class="text-blue-300">$1</b>')
              .replace(/👉(.*?)/g, '<span class="text-blue-400 mr-2">👉</span>$1')
              .replace(/🔹(.*?)/g, '<span class="text-indigo-400 mr-2">🔹</span>$1');

            return <p key={i} className="text-lg leading-relaxed mb-4 whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: processedLine }} />;
          })}
        </div>
      );
    }

    return (
      <p className={`text-xl md:text-2xl font-light text-white leading-relaxed tracking-wide transition-all animate-in fade-in duration-1000 ${isImageFocused ? 'opacity-0 h-0 overflow-hidden' : 'opacity-90'}`}>
        "{vision}"
      </p>
    );
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center p-4 overflow-hidden">
      <SnowBackground intensity={interactionCount} />

      <WindowCard 
        isLoading={state === AppState.LOADING} 
        isMistDisabled={interactionCount >= 10}
      >
        {state === AppState.IDLE ? (
          <div className="text-center max-w-2xl space-y-8 py-12">
            <h1 className="text-5xl md:text-7xl font-serif text-white/90 tracking-tight leading-tight">
              Blue Lounge <br />
              <span className="italic text-blue-300">Christmas</span>
            </h1>
            <p className="text-lg text-blue-100/70 font-light leading-relaxed">
              Whisper a winter vision to the frosted glass, <br />
              and watch the dream manifest.
            </p>
            
            <div className="relative group max-w-md mx-auto mt-12">
              <input 
                type="text" 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleInspire()}
                placeholder="Describe your winter dream..."
                className="w-full bg-white/5 border border-white/20 rounded-full px-8 py-4 text-white placeholder:text-blue-200/40 focus:outline-none focus:ring-2 focus:ring-blue-400/50 transition-all backdrop-blur-md"
              />
              <button 
                onClick={() => handleInspire()}
                className="absolute right-2 top-2 bg-blue-500 hover:bg-blue-400 text-white px-6 py-2 rounded-full font-bold transition-all shadow-lg active:scale-95"
              >
                Inspire
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center w-full min-h-full py-8">
            {imageUrl && (
              <div className="absolute inset-0 z-0 overflow-hidden rounded-3xl animate-in fade-in duration-1000">
                <img 
                  src={imageUrl} 
                  alt="AI Vision" 
                  className={`w-full h-full object-cover transition-all duration-1000 ${isImageFocused ? 'opacity-100 blur-0 scale-100' : 'opacity-40 blur-sm scale-105'}`} 
                />
                <div className={`absolute inset-0 transition-opacity duration-1000 bg-gradient-to-t from-[#0B1026] via-transparent to-transparent ${isImageFocused ? 'opacity-40' : 'opacity-100'}`} />
              </div>
            )}
            
            <div className="relative z-10 text-center space-y-6 max-w-3xl w-full">
              {!isLongContent && !isImageFocused && (
                <h2 className="text-4xl font-serif italic text-blue-100 drop-shadow-lg mb-8 animate-in slide-in-from-top-4">
                  The Vision Manifests
                </h2>
              )}
              {renderVision()}
            </div>

            <div className="relative z-20 flex gap-4 mt-12 mb-8">
              <button 
                onClick={() => {
                  setState(AppState.IDLE);
                  setIsLongContent(false);
                  setIsImageFocused(false);
                  setCurrentSectionText(null);
                  setVisionImageUrl(null);
                }}
                className="px-8 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full text-sm uppercase tracking-widest font-bold transition-all backdrop-blur-md text-white/80 shadow-xl"
              >
                Return to Lounge
              </button>
              {isImageFocused && (
                <button 
                  onClick={() => setIsImageFocused(false)}
                  className="px-8 py-3 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-400/20 rounded-full text-sm uppercase tracking-widest font-bold transition-all backdrop-blur-md text-blue-100 shadow-xl"
                >
                  Show Text
                </button>
              )}
            </div>
          </div>
        )}
      </WindowCard>

      <OrnamentNav onSelect={handleNavSelect} />

      <div className="fixed bottom-12 left-12 z-40 transition-transform duration-500 hover:scale-105">
        <CandleWidget 
          status={state === AppState.LOADING ? 'active' : 'idle'} 
          onClick={handleCandleClick}
        />
      </div>

      <div className="fixed bottom-12 right-12 z-40 flex items-center gap-2 group cursor-pointer opacity-50 hover:opacity-100 transition-opacity">
        <div className="flex gap-1">
          {[1,2,3].map(i => (
            <div key={i} className={`w-[2px] h-4 bg-blue-300 rounded-full animate-pulse`} style={{ animationDelay: `${i * 0.2}s` }} />
          ))}
        </div>
        <span className="text-[10px] uppercase tracking-tighter text-blue-200/80 font-bold">Silent Night Ambient</span>
      </div>

      <div className="fixed inset-0 pointer-events-none z-0 shadow-[inset_0_0_200px_rgba(0,0,0,0.8)]" />
    </div>
  );
};

export default App;
