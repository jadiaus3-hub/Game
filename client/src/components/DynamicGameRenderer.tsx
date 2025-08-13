import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import { usePlayer } from "../lib/stores/usePlayer";
import { useIsMobile } from "../hooks/use-is-mobile";
import { mobileMovement } from "./MobileControls";
import type { GeneratedGame } from "../services/gameGenerationService";

interface DynamicGameRendererProps {
  gameData: GeneratedGame;
}

enum Controls {
  forward = 'forward',
  backward = 'backward',
  leftward = 'leftward',
  rightward = 'rightward',
  jump = 'jump',
  generate = 'generate',
  interact = 'interact'
}

export default function DynamicGameRenderer({ gameData }: DynamicGameRendererProps) {
  const sceneRef = useRef<THREE.Group>(null);
  const playerRef = useRef<THREE.Mesh>(null);
  const { position, velocity, isGrounded, setPosition, setVelocity, setGrounded } = usePlayer();
  const [, getKeys] = useKeyboardControls<Controls>();
  const isMobile = useIsMobile();

  const moveSpeed = gameData.player.speed || 0.1;
  const jumpForce = 0.3;
  const gravity = -0.02;

  // Player movement logic
  useFrame((state) => {
    if (!playerRef.current) return;

    const keys = getKeys();
    const currentVelocity = { ...velocity };

    // Handle movement - keyboard or mobile
    if (isMobile) {
      // Mobile movement
      if (mobileMovement.x !== 0 || mobileMovement.z !== 0) {
        currentVelocity.x += mobileMovement.x * moveSpeed;
        currentVelocity.z += mobileMovement.z * moveSpeed;
      }
      
      // Mobile jump
      if (mobileMovement.jump && isGrounded) {
        currentVelocity.y = jumpForce;
        setGrounded(false);
      }
    } else {
      // Keyboard movement
      if (keys.forward) currentVelocity.z -= moveSpeed;
      if (keys.backward) currentVelocity.z += moveSpeed;
      if (keys.leftward) currentVelocity.x -= moveSpeed;
      if (keys.rightward) currentVelocity.x += moveSpeed;

      // Keyboard jumping
      if (keys.jump && isGrounded) {
        currentVelocity.y = jumpForce;
        setGrounded(false);
      }
    }

    // Apply gravity
    currentVelocity.y += gravity;

    // Apply friction
    currentVelocity.x *= 0.8;
    currentVelocity.z *= 0.8;

    // Update position
    const newPosition = {
      x: position.x + currentVelocity.x,
      y: Math.max(gameData.player.size[1] / 2, position.y + currentVelocity.y),
      z: position.z + currentVelocity.z
    };

    // Ground collision
    if (newPosition.y <= gameData.player.size[1] / 2 && currentVelocity.y <= 0) {
      newPosition.y = gameData.player.size[1] / 2;
      currentVelocity.y = 0;
      setGrounded(true);
    }

    // Update stores
    setPosition(newPosition);
    setVelocity(currentVelocity);

    // Update mesh position
    playerRef.current.position.set(newPosition.x, newPosition.y, newPosition.z);

    // Camera follow
    if (sceneRef.current) {
      const targetPosition = new THREE.Vector3(newPosition.x, newPosition.y, newPosition.z);
      const cameraTarget = targetPosition.clone().add(new THREE.Vector3(0, 5, 10));
      state.camera.position.lerp(cameraTarget, 0.05);
      
      const lookTarget = targetPosition.clone().add(new THREE.Vector3(0, 1, 0));
      state.camera.lookAt(lookTarget);
    }
  });

  useEffect(() => {
    if (playerRef.current) {
      playerRef.current.name = "player";
    }
  }, []);

  return (
    <group ref={sceneRef}>
      {/* Lighting */}
      <ambientLight 
        intensity={gameData.lighting.ambient.intensity} 
        color={gameData.lighting.ambient.color} 
      />
      <directionalLight
        position={gameData.lighting.directional.position}
        intensity={gameData.lighting.directional.intensity}
        color={gameData.lighting.directional.color}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-25}
        shadow-camera-right={25}
        shadow-camera-top={25}
        shadow-camera-bottom={-25}
      />
      
      {/* Terrain */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[gameData.terrain.size, gameData.terrain.size]} />
        <meshLambertMaterial color={gameData.terrain.color} />
        <primitive object={new THREE.Mesh().rotateX(-Math.PI / 2)} />
      </mesh>
      
      {/* Player */}
      <mesh 
        ref={playerRef} 
        position={[0, gameData.player.size[1] / 2, 0]} 
        castShadow
      >
        <boxGeometry args={gameData.player.size} />
        <meshLambertMaterial color={gameData.player.color} />
      </mesh>

      {/* Game Objects */}
      {gameData.objects.map((obj) => (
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

      {/* Enemies (if any) */}
      {gameData.enemies?.map((enemy) => (
        <mesh
          key={enemy.id}
          position={enemy.position}
          scale={enemy.scale}
          castShadow
        >
          <sphereGeometry args={[0.5]} />
          <meshLambertMaterial color={enemy.color} />
        </mesh>
      ))}
    </group>
  );
}