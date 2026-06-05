import React from 'react';
import { motion } from 'framer-motion';
import { BallData } from '../types';

interface BallProps {
  data: BallData;
  isSelected: boolean;
  isBlurred: boolean;
  onClick: () => void;
  disabled: boolean;
  isRevealed: boolean; // For the crack effect
  resultText?: string;
}

export const Ball: React.FC<BallProps> = ({ 
  data, 
  isSelected, 
  isBlurred, 
  onClick, 
  disabled,
  isRevealed,
  resultText
}) => {
  // Styles for the ball appearance
  const ballStyle: React.CSSProperties = {
    background: `radial-gradient(circle at 30% 30%, #ffffff 0%, ${data.color} 40%, #000000 100%)`,
    boxShadow: isSelected 
      ? `0 0 30px ${data.color}, 0 0 60px ${data.color}` 
      : 'inset -5px -5px 10px rgba(0,0,0,0.5), 2px 2px 5px rgba(0,0,0,0.5)',
  };

  return (
    <motion.div
      layout
      initial={false}
      animate={{
        x: data.x,
        y: data.y,
        rotate: data.rotation,
        scale: isSelected ? 2.5 : 1, // Big zoom on selection
        opacity: disabled && !isSelected ? 0.1 : 1,
        filter: isBlurred ? 'blur(4px)' : 'blur(0px)',
      }}
      transition={{
        type: "spring",
        stiffness: isSelected ? 200 : 500, // Snap to center if selected
        damping: 20
      }}
      className={`absolute w-12 h-12 rounded-full flex items-center justify-center cursor-pointer select-none`}
      style={{
        // Centering offset
        marginLeft: -24,
        marginTop: -24,
        zIndex: isSelected ? 50 : 1
      }}
      onClick={!disabled ? onClick : undefined}
      whileHover={!disabled ? { scale: 1.2, zIndex: 10 } : {}}
    >
      {/* The Ball Shell */}
      {!isRevealed && (
        <div 
          className="w-full h-full rounded-full flex items-center justify-center border border-white/20"
          style={ballStyle}
        >
            <span className="text-white font-bold text-lg drop-shadow-md mix-blend-overlay">
                {data.id + 1}
            </span>
        </div>
      )}

      {/* Cracked Open State */}
      {isRevealed && (
        <div className="relative w-full h-full">
            {/* Left/Top Half */}
            <motion.div 
                initial={{ x: 0, opacity: 1 }}
                animate={{ x: -40, opacity: 0, rotate: -20 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="absolute inset-0 w-full h-full rounded-full overflow-hidden"
                style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%, 0 100%)', ...ballStyle }}
            />
             {/* Right/Bottom Half */}
             <motion.div 
                initial={{ x: 0, opacity: 1 }}
                animate={{ x: 40, opacity: 0, rotate: 20 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="absolute inset-0 w-full h-full rounded-full overflow-hidden"
                style={{ clipPath: 'polygon(100% 0, 100% 100%, 50% 100%, 0 0)', ...ballStyle }}
            />
            
            {/* The Result Glow */}
            <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.5, type: "spring" }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
                style={{ width: '200%', height: '200%', left: '-50%', top: '-50%' }}
            >
                <div className="text-center">
                    <div className="text-yellow-300 font-display text-4xl drop-shadow-[0_0_10px_rgba(253,224,71,0.8)] whitespace-nowrap">
                        {resultText}
                    </div>
                </div>
            </motion.div>
        </div>
      )}
    </motion.div>
  );
};
