import { useState, useCallback, useMemo } from "react";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import { generateGameObjects } from "../services/aiService";
import { useAudio } from "../lib/stores/useAudio";
import { useIsMobile } from "../hooks/use-is-mobile";
import { mobileMovement } from "./MobileControls";

enum Controls {
  forward = 'forward',
  backward = 'backward',
  leftward = 'leftward',
  rightward = 'rightward',
  jump = 'jump',
  generate = 'generate',
  interact = 'interact'
}

interface AIObject {
  id: string;
  type: string;
  position: [number, number, number];
  scale: [number, number, number];
  color: string;
  description: string;
}

export default function AIGeneratedObjects() {
  const [objects, setObjects] = useState<AIObject[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [, getKeys] = useKeyboardControls<Controls>();
  const { playSuccess } = useAudio();
  const isMobile = useIsMobile();

  // Pre-calculate some initial objects to avoid Math.random in render
  const initialObjects = useMemo(() => [
    {
      id: "tree1",
      type: "tree",
      position: [8, 2, -5] as [number, number, number],
      scale: [1, 4, 1] as [number, number, number],
      color: "#228B22",
      description: "A tall green tree"
    },
    {
      id: "rock1",
      type: "rock",
      position: [-8, 1, 8] as [number, number, number],
      scale: [2, 2, 2] as [number, number, number],
      color: "#696969",
      description: "A large gray rock"
    }
  ], []);

  const handleGenerate = useCallback(async () => {
    if (isGenerating) return;
    
    setIsGenerating(true);
    console.log("Generating AI objects...");
    
    try {
      const newObjects = await generateGameObjects();
      setObjects(prev => [...prev, ...newObjects]);
      playSuccess();
      console.log("Generated objects:", newObjects);
    } catch (error) {
      console.error("Failed to generate objects:", error);
    } finally {
      setIsGenerating(false);
    }
  }, [isGenerating, playSuccess]);

  // Check for generation - keyboard or mobile
  if (!isMobile) {
    const keys = getKeys();
    if (keys.generate && !isGenerating) {
      handleGenerate();
    }
  } else {
    if (mobileMovement.generate && !isGenerating) {
      handleGenerate();
    }
  }

  const allObjects = [...initialObjects, ...objects];

  return (
    <group>
      {allObjects.map((obj) => (
        <mesh
          key={obj.id}
          position={obj.position}
          scale={obj.scale}
          castShadow
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshLambertMaterial color={obj.color} />
        </mesh>
      ))}
      
      {isGenerating && (
        <mesh position={[0, 5, 0]}>
          <sphereGeometry args={[0.5]} />
          <meshBasicMaterial color="#ffff00" />
        </mesh>
      )}
    </group>
  );
}
