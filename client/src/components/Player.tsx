import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import { usePlayer } from "../lib/stores/usePlayer";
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

export default function Player() {
  const playerRef = useRef<THREE.Mesh>(null);
  const { position, velocity, isGrounded, setPosition, setVelocity, setGrounded } = usePlayer();
  const { playHit } = useAudio();
  const [, getKeys] = useKeyboardControls<Controls>();
  const isMobile = useIsMobile();

  const moveSpeed = 0.1;
  const jumpForce = 0.3;
  const gravity = -0.02;

  useFrame(() => {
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
        console.log("Mobile jumping");
      }
    } else {
      // Keyboard movement
      if (keys.forward) {
        currentVelocity.z -= moveSpeed;
        console.log("Moving forward");
      }
      if (keys.backward) {
        currentVelocity.z += moveSpeed;
        console.log("Moving backward");
      }
      if (keys.leftward) {
        currentVelocity.x -= moveSpeed;
        console.log("Moving left");
      }
      if (keys.rightward) {
        currentVelocity.x += moveSpeed;
        console.log("Moving right");
      }

      // Keyboard jumping
      if (keys.jump && isGrounded) {
        currentVelocity.y = jumpForce;
        setGrounded(false);
        console.log("Jumping");
      }
    }

    // Apply gravity
    currentVelocity.y += gravity;

    // Apply friction to horizontal movement
    currentVelocity.x *= 0.8;
    currentVelocity.z *= 0.8;

    // Update position
    const newPosition = {
      x: position.x + currentVelocity.x,
      y: Math.max(1, position.y + currentVelocity.y), // Don't go below ground (y=1 for box height)
      z: position.z + currentVelocity.z
    };

    // Ground collision
    if (newPosition.y <= 1 && currentVelocity.y <= 0) {
      newPosition.y = 1;
      currentVelocity.y = 0;
      setGrounded(true);
    }

    // Update stores
    setPosition(newPosition);
    setVelocity(currentVelocity);

    // Update mesh position
    playerRef.current.position.set(newPosition.x, newPosition.y, newPosition.z);
  });

  useEffect(() => {
    if (playerRef.current) {
      playerRef.current.name = "player";
    }
  }, []);

  return (
    <mesh ref={playerRef} position={[0, 1, 0]} castShadow>
      <boxGeometry args={[1, 2, 1]} />
      <meshLambertMaterial color="#ff6b6b" />
    </mesh>
  );
}
