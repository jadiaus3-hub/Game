import { useState } from "react";
import { useGame } from "../lib/stores/useGame";
import { usePlayer } from "../lib/stores/usePlayer";
import { useAudio } from "../lib/stores/useAudio";
import { useIsMobile } from "../hooks/use-is-mobile";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import MobileControls from "./MobileControls";

export default function GameUI() {
  const { phase, start, restart } = useGame();
  const { position } = usePlayer();
  const { toggleMute, isMuted } = useAudio();
  const isMobile = useIsMobile();
  const [showHelp, setShowHelp] = useState(false);

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Game Status */}
      <div className="absolute top-4 left-4 pointer-events-auto">
        <Card className="bg-black/70 text-white border-gray-600">
          <CardContent className="p-4">
            <div className="space-y-2">
              <div>Phase: {phase}</div>
              <div>Position: {position.x.toFixed(1)}, {position.y.toFixed(1)}, {position.z.toFixed(1)}</div>
              {!isMobile && (
                <div className="text-sm text-gray-300">
                  กด G เพื่อสร้างวัตถุด้วย AI
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Controls Help */}
      <div className="absolute top-4 right-4 pointer-events-auto">
        <Button 
          onClick={() => setShowHelp(!showHelp)}
          className="bg-black/70 text-white hover:bg-black/90"
        >
          {showHelp ? "Hide Controls" : "Show Controls"}
        </Button>
        
        {showHelp && (
          <Card className="mt-2 bg-black/70 text-white border-gray-600">
            <CardHeader>
              <CardTitle className="text-lg">Game Controls</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                {isMobile ? (
                  <>
                    <div><strong>แผงจอยสติ๊ก:</strong> เคลื่อนไหว</div>
                    <div><strong>ปุ่มกระโดด:</strong> กระโดด</div>
                    <div><strong>ปุ่มสร้าง AI:</strong> สร้างวัตถุด้วย AI</div>
                  </>
                ) : (
                  <>
                    <div><strong>WASD / ลูกศร:</strong> เคลื่อนไหว</div>
                    <div><strong>Space:</strong> กระโดด</div>
                    <div><strong>G:</strong> สร้างวัตถุด้วย AI</div>
                    <div><strong>E:</strong> โต้ตอบ</div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Game Controls */}
      <div className="absolute bottom-4 left-4 pointer-events-auto">
        <div className="flex gap-2">
          {phase === "ready" && (
            <Button onClick={start} className="bg-green-600 hover:bg-green-700 text-white">
              Start Game
            </Button>
          )}
          
          {phase !== "ready" && (
            <Button onClick={restart} className="bg-blue-600 hover:bg-blue-700 text-white">
              Restart
            </Button>
          )}
          
          <Button 
            onClick={toggleMute}
            className={`${isMuted ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'} text-white`}
          >
            {isMuted ? "Unmute" : "Mute"}
          </Button>
        </div>
      </div>

      {/* Welcome Screen */}
      {phase === "ready" && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center pointer-events-auto">
          <Card className="bg-black/80 text-white border-gray-600 max-w-md">
            <CardHeader>
              <CardTitle className="text-2xl text-center">3D AI Game</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-center text-gray-300">
                {isMobile 
                  ? "สำรวจโลก 3D ด้วยเนื้อหาที่สร้างด้วย AI ใช้จอยสติ๊กเพื่อเคลื่อนไหว และปุ่มต่างๆ เพื่อกระโดดและสร้างวัตถุด้วย AI"
                  : "สำรวจโลก 3D ด้วยเนื้อหาที่สร้างด้วย AI ใช้ WASD เพื่อเคลื่อนไหว Space เพื่อกระโดด และ G เพื่อสร้างวัตถุด้วย AI"
                }
              </p>
              <div className="flex justify-center">
                <Button onClick={start} className="bg-green-600 hover:bg-green-700 text-white">
                  Start Adventure
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      
      {/* Mobile Controls */}
      {isMobile && phase === "playing" && <MobileControls />}
    </div>
  );
}
