import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Textarea } from "./ui/textarea";
import { useIsMobile } from "../hooks/use-is-mobile";

interface GameCreatorProps {
  onCreateGame: (prompt: string) => void;
  onModifyGame: (modification: string) => void;
  isGenerating: boolean;
  currentGame?: string;
}

export default function GameCreator({ 
  onCreateGame, 
  onModifyGame, 
  isGenerating, 
  currentGame 
}: GameCreatorProps) {
  const [prompt, setPrompt] = useState("");
  const [modification, setModification] = useState("");
  const isMobile = useIsMobile();

  const handleCreateGame = () => {
    if (prompt.trim() && !isGenerating) {
      onCreateGame(prompt.trim());
      setPrompt("");
    }
  };

  const handleModifyGame = () => {
    if (modification.trim() && !isGenerating) {
      onModifyGame(modification.trim());
      setModification("");
    }
  };

  const examples = [
    "สร้างเกมแข่งรถในเมืองอนาคต มีรถที่บินได้ และมีพลังพิเศษ",
    "สร้างเกมผจญภัยในป่าใหญ่ มีมอนสเตอร์และสมบัติซ่อนอยู่",
    "สร้างเกมปริศนาในอวกาศ ผู้เล่นต้องหาทางออกจากสถานีอวกาศ",
    "สร้างเกมสร้างเมืองแฟนตาซี มีมังกรและเวทมนตร์",
    "สร้างเกมแพลตฟอร์มเมอร์ในโลกขนม มีตัวละครน่ารัก"
  ];

  return (
    <div className="absolute inset-0 bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl bg-black/80 text-white border-purple-500/50">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            🎮 AI Game Creator
          </CardTitle>
          <p className="text-gray-300 mt-2">
            พิมพ์คำสั่งเพื่อให้ AI สร้างเกมที่คุณต้องการ
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {!currentGame ? (
            // Create new game
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  บอก AI ว่าต้องการเกมแนวไหน:
                </label>
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="เช่น: สร้างเกมแข่งรถในอนาคต มีรถบิน มีพลังพิเศษ..."
                  className="min-h-[100px] bg-gray-800/50 border-gray-600 text-white placeholder-gray-400"
                  disabled={isGenerating}
                />
              </div>

              <Button 
                onClick={handleCreateGame}
                disabled={!prompt.trim() || isGenerating}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-3"
              >
                {isGenerating ? "AI กำลังสร้างเกม..." : "🚀 สร้างเกม"}
              </Button>

              {/* Examples */}
              <div className="space-y-2">
                <p className="text-sm text-gray-400">ตัวอย่างคำสั่ง:</p>
                <div className="grid grid-cols-1 gap-2">
                  {examples.map((example, index) => (
                    <button
                      key={index}
                      onClick={() => setPrompt(example)}
                      className="text-left p-2 rounded bg-gray-800/30 hover:bg-gray-700/50 text-sm text-gray-300 transition-colors"
                      disabled={isGenerating}
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            // Modify existing game
            <div className="space-y-4">
              <div className="p-4 bg-green-900/30 border border-green-500/50 rounded">
                <p className="text-green-400 font-medium">เกมปัจจุบัน:</p>
                <p className="text-gray-300 text-sm mt-1">{currentGame}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  ต้องการแก้ไขอะไร:
                </label>
                <Textarea
                  value={modification}
                  onChange={(e) => setModification(e.target.value)}
                  placeholder="เช่น: เพิ่มอาวุธใหม่, เปลี่ยนแผนที่, เพิ่มศัตรู, เปลี่ยนสีของรถ..."
                  className="min-h-[80px] bg-gray-800/50 border-gray-600 text-white placeholder-gray-400"
                  disabled={isGenerating}
                />
              </div>

              <div className="flex gap-3">
                <Button 
                  onClick={handleModifyGame}
                  disabled={!modification.trim() || isGenerating}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {isGenerating ? "AI กำลังแก้ไข..." : "✨ แก้ไขเกม"}
                </Button>
                
                <Button 
                  onClick={() => window.location.reload()}
                  className="flex-1 bg-gray-600 hover:bg-gray-700 text-white"
                  disabled={isGenerating}
                >
                  🔄 สร้างเกมใหม่
                </Button>
              </div>
            </div>
          )}

          {isGenerating && (
            <div className="text-center p-4">
              <div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-2"></div>
              <p className="text-purple-400">AI กำลังสร้างเกมของคุณ...</p>
              <p className="text-sm text-gray-400 mt-1">โปรดรอสักครู่</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}