import { create } from "zustand";

interface PlayerState {
  position: { x: number; y: number; z: number };
  velocity: { x: number; y: number; z: number };
  isGrounded: boolean;
  health: number;
  
  // Actions
  setPosition: (position: { x: number; y: number; z: number }) => void;
  setVelocity: (velocity: { x: number; y: number; z: number }) => void;
  setGrounded: (grounded: boolean) => void;
  takeDamage: (amount: number) => void;
  heal: (amount: number) => void;
  reset: () => void;
}

export const usePlayer = create<PlayerState>((set) => ({
  position: { x: 0, y: 1, z: 0 },
  velocity: { x: 0, y: 0, z: 0 },
  isGrounded: true,
  health: 100,
  
  setPosition: (position) => set({ position }),
  setVelocity: (velocity) => set({ velocity }),
  setGrounded: (grounded) => set({ isGrounded: grounded }),
  
  takeDamage: (amount) => set((state) => ({ 
    health: Math.max(0, state.health - amount) 
  })),
  
  heal: (amount) => set((state) => ({ 
    health: Math.min(100, state.health + amount) 
  })),
  
  reset: () => set({
    position: { x: 0, y: 1, z: 0 },
    velocity: { x: 0, y: 0, z: 0 },
    isGrounded: true,
    health: 100
  })
}));
