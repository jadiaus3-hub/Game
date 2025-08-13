import { Canvas } from "@react-three/fiber";
import { Suspense, useState } from "react";
import { KeyboardControls } from "@react-three/drei";
import { useIsMobile } from "./hooks/use-is-mobile";
import GameCreator from "./components/GameCreator";
import DynamicGameRenderer from "./components/DynamicGameRenderer";
import MobileControls from "./components/MobileControls";
import { generateCompleteGame, modifyGame, type GeneratedGame } from "./services/gameGenerationService";
import { Button } from "./components/ui/button";
import { Card, CardContent } from "./components/ui/card";
import "@fontsource/inter";

// Define control keys for the game
enum Controls {
  forward = 'forward',
  backward = 'backward',
  leftward = 'leftward',
  rightward = 'rightward',
  jump = 'jump',
  generate = 'generate',
  interact = 'interact'
}

const keyMap = [
  { name: Controls.forward, keys: ['KeyW', 'ArrowUp'] },
  { name: Controls.backward, keys: ['KeyS', 'ArrowDown'] },
  { name: Controls.leftward, keys: ['KeyA', 'ArrowLeft'] },
  { name: Controls.rightward, keys: ['KeyD', 'ArrowRight'] },
  { name: Controls.jump, keys: ['Space'] },
  { name: Controls.generate, keys: ['KeyG'] },
  { name: Controls.interact, keys: ['KeyE'] }
];

function App() {
  const [currentGame, setCurrentGame] = useState<GeneratedGame | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showGame, setShowGame] = useState(false);
  const isMobile = useIsMobile();

  const handleCreateGame = async (prompt: string) => {
    setIsGenerating(true);
    try {
      const gameData = await generateCompleteGame(prompt);
      setCurrentGame(gameData);
      setShowGame(true);
    } catch (error) {
      console.error('Failed to create game:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleModifyGame = async (modification: string) => {
    if (!currentGame) return;
    
    setIsGenerating(true);
    try {
      const modifiedGame = await modifyGame(currentGame, modification);
      setCurrentGame(modifiedGame);
    } catch (error) {
      console.error('Failed to modify game:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleBackToCreator = () => {
    setShowGame(false);
    setCurrentGame(null);
  };

  // Show game creator if no game is loaded or game is not being shown
  if (!showGame || !currentGame) {
    return (
      <GameCreator 
        onCreateGame={handleCreateGame}
        onModifyGame={handleModifyGame}
        isGenerating={isGenerating}
        currentGame={currentGame?.description}
      />
    );
  }

  // Show the generated game
  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <KeyboardControls map={keyMap}>
        <Canvas
          shadows
          camera={{
            position: [0, 5, 10],
            fov: 60,
            near: 0.1,
            far: 1000
          }}
          gl={{
            antialias: true,
            powerPreference: "high-performance"
          }}
        >
          <color attach="background" args={[currentGame.ui.backgroundColor]} />
          
          <Suspense fallback={null}>
            <DynamicGameRenderer gameData={currentGame} />
          </Suspense>
        </Canvas>
        
        {/* Game UI Overlay */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Game Info */}
          <Card className="absolute top-4 left-4 pointer-events-auto bg-black/70 text-white border-gray-600">
            <CardContent className="p-4">
              <div className="space-y-2">
                <div className="font-bold" style={{ color: currentGame.ui.primaryColor }}>
                  {currentGame.title}
                </div>
                <div className="text-sm text-gray-300">
                  {currentGame.gameRules.objective}
                </div>
                <div className="text-xs text-gray-400">
                  เป้าหมาย: {currentGame.gameRules.winCondition}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Controls Info */}
          <Card className="absolute top-4 right-4 pointer-events-auto bg-black/70 text-white border-gray-600">
            <CardContent className="p-3">
              <div className="space-y-1 text-xs">
                {currentGame.ui.instructions.map((instruction, index) => (
                  <div key={index}>{instruction}</div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Game Controls */}
          <div className="absolute bottom-4 left-4 pointer-events-auto flex gap-2">
            <Button 
              onClick={handleBackToCreator}
              className="bg-gray-600 hover:bg-gray-700 text-white"
              disabled={isGenerating}
            >
              🏠 กลับเมนู
            </Button>
            
            <Button 
              onClick={() => setShowGame(false)}
              className="bg-blue-600 hover:bg-blue-700 text-white"
              disabled={isGenerating}
            >
              ✏️ แก้ไขเกม
            </Button>
          </div>
        </div>

        {/* Mobile Controls */}
        {isMobile && <MobileControls />}
      </KeyboardControls>
    </div>
  );
}

export default App;
