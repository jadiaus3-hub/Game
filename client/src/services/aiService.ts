interface AIObject {
  id: string;
  type: string;
  position: [number, number, number];
  scale: [number, number, number];
  color: string;
  description: string;
}

interface AIGenerationResponse {
  objects: Array<{
    type: string;
    color: string;
    description: string;
    size: "small" | "medium" | "large";
  }>;
}

export async function generateGameObjects(): Promise<AIObject[]> {
  try {
    const response = await fetch('/api/generate-objects', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: "Generate 2-3 interesting game objects for a 3D fantasy world. Include variety like buildings, natural features, or magical items.",
        count: 3
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: AIGenerationResponse = await response.json();
    
    // Convert AI response to game objects
    return data.objects.map((obj, index) => {
      // Generate random positions avoiding the center where player starts
      const angle = (Math.PI * 2 * index) / data.objects.length;
      const distance = 15 + Math.random() * 10;
      const x = Math.cos(angle) * distance;
      const z = Math.sin(angle) * distance;
      
      const scaleMultiplier = obj.size === "small" ? 1 : obj.size === "medium" ? 2 : 3;
      
      return {
        id: `ai-${Date.now()}-${index}`,
        type: obj.type,
        position: [x, scaleMultiplier / 2, z] as [number, number, number],
        scale: [scaleMultiplier, scaleMultiplier, scaleMultiplier] as [number, number, number],
        color: obj.color,
        description: obj.description
      };
    });
  } catch (error) {
    console.error('Failed to generate AI objects:', error);
    
    // Fallback objects if AI generation fails
    return [
      {
        id: `fallback-${Date.now()}`,
        type: "crystal",
        position: [12, 1, 7] as [number, number, number],
        scale: [1, 2, 1] as [number, number, number],
        color: "#9932cc",
        description: "A mysterious purple crystal"
      }
    ];
  }
}

export async function generateTerrain(size: number = 50): Promise<{
  heightMap: number[][];
  description: string;
}> {
  try {
    const response = await fetch('/api/generate-terrain', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        size,
        prompt: "Generate a varied terrain with hills, valleys, and interesting features for a fantasy game world"
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Failed to generate terrain:', error);
    
    // Fallback flat terrain
    const heightMap = Array(size).fill(null).map(() => Array(size).fill(0));
    return {
      heightMap,
      description: "A flat grassy plain"
    };
  }
}
