// Reference: javascript_gemini blueprint
import { GoogleGenAI } from "@google/genai";
import { randomUUID } from "crypto";
import type { Scene } from "@shared/schema";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ScriptGenerationResult {
  content: string;
  scenes: Scene[];
}

export async function generateMovieScript(
  title: string,
  genre: string,
  description: string,
  style: string,
  projectId: string
): Promise<ScriptGenerationResult> {
  const prompt = `You are a professional screenplay writer. Create a compelling movie script based on the following:

Title: ${title}
Genre: ${genre}
Style: ${style}
Description: ${description}

Generate a screenplay with 6-8 scenes. For each scene, provide:
1. Scene number
2. Scene title (short, descriptive)
3. Scene description (what happens)
4. Dialogue (if applicable)
5. Visual description (for image generation - detailed, cinematic)

Format your response as a JSON object with this structure:
{
  "scenes": [
    {
      "sceneNumber": 1,
      "title": "Opening Scene Title",
      "description": "What happens in this scene",
      "dialogue": "Character dialogue if any",
      "visualDescription": "Detailed visual description for image generation: setting, lighting, mood, composition"
    }
  ]
}

Make sure each visual description is detailed and cinematic, suitable for generating stunning ${style} style imagery in the ${genre} genre.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            scenes: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  sceneNumber: { type: "number" },
                  title: { type: "string" },
                  description: { type: "string" },
                  dialogue: { type: "string" },
                  visualDescription: { type: "string" },
                },
                required: ["sceneNumber", "title", "description", "visualDescription"],
              },
            },
          },
          required: ["scenes"],
        },
      },
      contents: prompt,
    });

    const rawJson = response.text;
    if (!rawJson) {
      throw new Error("Empty response from Gemini");
    }

    const data = JSON.parse(rawJson);
    
    // Convert to our Scene type
    const scenes: Scene[] = data.scenes.map((scene: any) => ({
      id: randomUUID(),
      projectId,
      sceneNumber: scene.sceneNumber,
      title: scene.title,
      description: scene.description,
      dialogue: scene.dialogue || undefined,
      visualDescription: scene.visualDescription,
      imageStatus: 'pending' as const,
    }));

    // Generate full script content
    const content = scenes.map(scene => {
      let sceneText = `\n\nSCENE ${scene.sceneNumber}: ${scene.title}\n\n`;
      sceneText += `${scene.description}\n\n`;
      if (scene.dialogue) {
        sceneText += `DIALOGUE:\n${scene.dialogue}\n\n`;
      }
      sceneText += `VISUAL:\n${scene.visualDescription}`;
      return sceneText;
    }).join('\n');

    return {
      content: `${title}\n${genre} | ${style}\n\n${content}`,
      scenes,
    };
  } catch (error) {
    console.error("Error generating script:", error);
    throw new Error(`Failed to generate script: ${error}`);
  }
}

export async function generateScenePrompt(scene: Scene, genre: string, style: string): Promise<string> {
  // Create a detailed prompt for image generation
  return `${style} style ${genre} movie scene: ${scene.visualDescription}. Cinematic composition, professional film quality, detailed, atmospheric.`;
}
