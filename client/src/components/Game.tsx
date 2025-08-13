import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import Player from "./Player";
import Terrain from "./Terrain";
import Lights from "./Lights";
import AIGeneratedObjects from "./AIGeneratedObjects";
import { useGame } from "../lib/stores/useGame";

export default function Game() {
  const { phase } = useGame();
  const sceneRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    // Update camera to follow player smoothly
    if (sceneRef.current) {
      const player = sceneRef.current.getObjectByName("player");
      if (player) {
        const targetPosition = new THREE.Vector3();
        player.getWorldPosition(targetPosition);
        
        // Position camera behind and above player
        const cameraTarget = targetPosition.clone().add(new THREE.Vector3(0, 5, 10));
        state.camera.position.lerp(cameraTarget, 0.05);
        
        // Look at player
        const lookTarget = targetPosition.clone().add(new THREE.Vector3(0, 1, 0));
        state.camera.lookAt(lookTarget);
      }
    }
  });

  return (
    <group ref={sceneRef}>
      <Lights />
      <Terrain />
      <Player />
      <AIGeneratedObjects />
    </group>
  );
}
