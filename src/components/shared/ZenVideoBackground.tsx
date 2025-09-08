import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';

interface ZenVideoBackgroundProps {
  videoSrc: string;
  fallbackImage: string;
  className?: string;
  enableControls?: boolean;
}

export const ZenVideoBackground: React.FC<ZenVideoBackgroundProps> = ({
  videoSrc,
  fallbackImage,
  className = '',
  enableControls = true
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [userPreference, setUserPreference] = useState<'video' | 'static' | null>(null);

  // Rispetta le preferenze di accessibilità
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isLowBandwidth = navigator.connection?.effectiveType === 'slow-2g' || 
                          navigator.connection?.effectiveType === '2g';
    
    if (prefersReducedMotion || isLowBandwidth) {
      setUserPreference('static');
    }
  }, []);

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVideoLoad = () => {
    setIsLoaded(true);
    if (videoRef.current) {
      videoRef.current.play().catch(() => {
        // Autoplay fallback
        setIsPlaying(false);
      });
    }
  };

  const handleVideoError = () => {
    setHasError(true);
    setUserPreference('static');
  };

  // Mostra immagine statica se preferenze utente o errori
  if (userPreference === 'static' || hasError) {
    return (
      <div 
        className={`absolute inset-0 bg-cover bg-center bg-no-repeat ${className}`}
        style={{ backgroundImage: `url(${fallbackImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-transparent to-teal-900/20" />
      </div>
    );
  }

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {/* Video Background */}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        autoPlay
        muted={isMuted}
        loop
        playsInline
        preload="metadata"
        onLoadedData={handleVideoLoad}
        onError={handleVideoError}
        style={{ filter: 'brightness(0.7) contrast(1.1)' }}
      >
        <source src={videoSrc} type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {/* Overlay gradiente per leggibilità */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/30 via-transparent to-teal-900/30" />
      
      {/* Loading State */}
      <AnimatePresence>
        {!isLoaded && !hasError && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center"
          >
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-slate-600">Preparando l'esperienza zen...</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controlli discreti */}
      {enableControls && isLoaded && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="absolute bottom-4 right-4 flex space-x-2"
        >
          <button
            onClick={togglePlayPause}
            className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-all duration-300"
            aria-label={isPlaying ? 'Pausa video' : 'Riproduci video'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          
          <button
            onClick={toggleMute}
            className="p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-all duration-300"
            aria-label={isMuted ? 'Attiva audio' : 'Disattiva audio'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setUserPreference('static')}
            className="px-3 py-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-all duration-300 text-xs"
            aria-label="Disattiva video"
          >
            Statico
          </button>
        </motion.div>
      )}

      {/* Indicatore preferenze ridotte */}
      {userPreference === null && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 3 }}
          className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 text-sm text-slate-700 max-w-xs"
        >
          <p className="mb-2">Preferisci un'esperienza più statica?</p>
          <div className="flex space-x-2">
            <button
              onClick={() => setUserPreference('video')}
              className="px-3 py-1 bg-emerald-500 text-white rounded text-xs hover:bg-emerald-600 transition-colors"
            >
              Mantieni video
            </button>
            <button
              onClick={() => setUserPreference('static')}
              className="px-3 py-1 bg-slate-500 text-white rounded text-xs hover:bg-slate-600 transition-colors"
            >
              Usa statico
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
};