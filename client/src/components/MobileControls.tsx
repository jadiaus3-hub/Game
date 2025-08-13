import { useState, useRef } from "react";
import { generateGameObjects } from "../services/aiService";
import { useAudio } from "../lib/stores/useAudio";

// Create a global movement state
export const mobileMovement = {
  x: 0,
  z: 0,
  jump: false,
  generate: false
};

export default function MobileControls() {
  const [isJumping, setIsJumping] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const { playSuccess } = useAudio();
  const moveStickRef = useRef<HTMLDivElement>(null);
  const moveKnobRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleJump = () => {
    if (!isJumping) {
      setIsJumping(true);
      mobileMovement.jump = true;
      
      setTimeout(() => {
        setIsJumping(false);
        mobileMovement.jump = false;
      }, 100);
    }
  };

  const handleGenerate = async () => {
    if (isGenerating) return;
    
    setIsGenerating(true);
    mobileMovement.generate = true;
    
    setTimeout(() => {
      mobileMovement.generate = false;
    }, 100);
    
    try {
      await generateGameObjects();
      playSuccess();
    } catch (error) {
      console.error("Failed to generate objects:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    setIsDragging(true);
    updateJoystick(e.touches[0]);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    e.preventDefault();
    if (isDragging) {
      updateJoystick(e.touches[0]);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault();
    setIsDragging(false);
    mobileMovement.x = 0;
    mobileMovement.z = 0;
    
    if (moveKnobRef.current) {
      moveKnobRef.current.style.transform = 'translate(-50%, -50%)';
    }
  };

  const updateJoystick = (touch: React.Touch) => {
    if (!moveStickRef.current || !moveKnobRef.current) return;

    const rect = moveStickRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const deltaX = touch.clientX - centerX;
    const deltaY = touch.clientY - centerY;
    
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const maxDistance = rect.width / 2 - 20; // Leave some margin
    
    let normalizedX = deltaX / maxDistance;
    let normalizedY = deltaY / maxDistance;
    
    if (distance > maxDistance) {
      normalizedX = (deltaX / distance) * (maxDistance / maxDistance);
      normalizedY = (deltaY / distance) * (maxDistance / maxDistance);
    }
    
    // Clamp values
    normalizedX = Math.max(-1, Math.min(1, normalizedX));
    normalizedY = Math.max(-1, Math.min(1, normalizedY));
    
    // Update visual position
    const knobX = normalizedX * maxDistance;
    const knobY = normalizedY * maxDistance;
    moveKnobRef.current.style.transform = `translate(calc(-50% + ${knobX}px), calc(-50% + ${knobY}px))`;
    
    // Set movement direction
    mobileMovement.x = normalizedX;
    mobileMovement.z = normalizedY;
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {/* Movement Joystick */}
      <div className="absolute bottom-20 left-6 pointer-events-auto">
        <div 
          ref={moveStickRef}
          className="relative w-24 h-24 bg-black/30 rounded-full border-2 border-white/50"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div 
            ref={moveKnobRef}
            className="absolute top-1/2 left-1/2 w-8 h-8 bg-white/80 rounded-full transform -translate-x-1/2 -translate-y-1/2 transition-transform"
          />
        </div>
        <div className="text-white/70 text-xs text-center mt-2">เคลื่อนไหว</div>
      </div>

      {/* Action Buttons */}
      <div className="absolute bottom-20 right-6 pointer-events-auto flex flex-col gap-4">
        {/* Jump Button */}
        <button
          onTouchStart={handleJump}
          className={`w-16 h-16 rounded-full border-2 border-white/50 text-white font-bold text-sm
            ${isJumping ? 'bg-yellow-500/80' : 'bg-black/30'} 
            active:scale-95 transition-all`}
          disabled={isJumping}
        >
          กระโดด
        </button>
        
        {/* Generate Button */}
        <button
          onTouchStart={handleGenerate}
          className={`w-16 h-16 rounded-full border-2 border-white/50 text-white font-bold text-xs
            ${isGenerating ? 'bg-purple-500/80' : 'bg-black/30'} 
            active:scale-95 transition-all`}
          disabled={isGenerating}
        >
          {isGenerating ? '...' : 'สร้าง AI'}
        </button>
      </div>

      {/* Status indicators */}
      <div className="absolute top-20 left-4 text-white/70 text-xs">
        {isDragging && (
          <div>เคลื่อนไหว: {mobileMovement.x.toFixed(1)}, {mobileMovement.z.toFixed(1)}</div>
        )}
      </div>
    </div>
  );
}