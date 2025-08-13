import { useTexture } from "@react-three/drei";
import * as THREE from "three";

export default function Terrain() {
  const grassTexture = useTexture("/textures/grass.png");
  
  // Configure texture tiling
  grassTexture.wrapS = grassTexture.wrapT = THREE.RepeatWrapping;
  grassTexture.repeat.set(20, 20);

  return (
    <group>
      {/* Main ground plane */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshLambertMaterial map={grassTexture} />
        <primitive object={new THREE.Mesh().rotateX(-Math.PI / 2)} />
      </mesh>
      
      {/* Some basic terrain features */}
      <mesh position={[10, 1, -10]} castShadow>
        <boxGeometry args={[4, 2, 4]} />
        <meshLambertMaterial color="#8B4513" />
      </mesh>
      
      <mesh position={[-15, 0.5, 5]} castShadow>
        <boxGeometry args={[6, 1, 6]} />
        <meshLambertMaterial color="#654321" />
      </mesh>
      
      <mesh position={[5, 1.5, 15]} castShadow>
        <boxGeometry args={[3, 3, 3]} />
        <meshLambertMaterial color="#696969" />
      </mesh>
    </group>
  );
}
