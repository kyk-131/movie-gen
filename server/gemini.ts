// Reference: javascript_gemini blueprint
import { GoogleGenAI } from "@google/genai";
import { randomUUID } from "crypto";
import type { Scene } from "@shared/schema";

const apiKey = process.env.GEMINI_API_KEY || "";
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export interface ScriptGenerationResult {
  content: string;
  scenes: Scene[];
}

function generateFallbackScript(
  title: string,
  genre: string,
  description: string,
  style: string,
  projectId: string
): ScriptGenerationResult {
  console.log("Using fallback script generation (no Gemini API key or API failed)");
  
  const scenes: Scene[] = [
    {
      id: randomUUID(),
      projectId,
      sceneNumber: 1,
      title: "Opening Scene",
      description: `The story opens with ${description.substring(0, 100)}...`,
      dialogue: "This is where our journey begins.",
      visualDescription: `${style} cinematic opening shot in ${genre} genre: dramatic lighting, establishing shot of the main setting, atmospheric and moody composition`,
      imageStatus: 'pending' as const,
    },
    {
      id: randomUUID(),
      projectId,
      sceneNumber: 2,
      title: "The Call to Adventure",
      description: "The protagonist discovers something that changes everything.",
      dialogue: "Something incredible is about to happen.",
      visualDescription: `${style} style ${genre} scene: the protagonist in a moment of realization, dramatic close-up, cinematic lighting with strong contrast`,
      imageStatus: 'pending' as const,
    },
    {
      id: randomUUID(),
      projectId,
      sceneNumber: 3,
      title: "Rising Tension",
      description: "Challenges emerge and the stakes become clear.",
      visualDescription: `${style} cinematic ${genre} scene: tense atmosphere, dynamic composition showing conflict, dramatic shadows and highlights`,
      imageStatus: 'pending' as const,
    },
    {
      id: randomUUID(),
      projectId,
      sceneNumber: 4,
      title: "The Turning Point",
      description: "Everything changes in this pivotal moment.",
      dialogue: "There's no going back now.",
      visualDescription: `${style} style ${genre} climactic scene: powerful visual metaphor, striking composition, intense dramatic lighting`,
      imageStatus: 'pending' as const,
    },
    {
      id: randomUUID(),
      projectId,
      sceneNumber: 5,
      title: "The Climax",
      description: "The ultimate confrontation or revelation unfolds.",
      visualDescription: `${style} cinematic ${genre} action scene: dynamic movement, epic scale, spectacular lighting and effects`,
      imageStatus: 'pending' as const,
    },
    {
      id: randomUUID(),
      projectId,
      sceneNumber: 6,
      title: "Resolution",
      description: "The story concludes with newfound understanding.",
      dialogue: "This is just the beginning.",
      visualDescription: `${style} style ${genre} finale: hopeful or reflective mood, beautiful composition, warm cinematic lighting suggesting closure`,
      imageStatus: 'pending' as const,
    },
  ];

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
    content: `${title}\n${genre} | ${style}\n\n[Note: Generated with fallback mode - Gemini API not available]\n${content}`,
    scenes,
  };
}

export async function generateMovieScript(
  title: string,
  genre: string,
  description: string,
  style: string,
  projectId: string
): Promise<ScriptGenerationResult> {
  // Use fallback if no API key or AI client not initialized
  if (!ai) {
    return generateFallbackScript(title, genre, description, style, projectId);
  }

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
    console.error("Error generating script with Gemini, using fallback:", error);
    // Fall back to mock data if Gemini fails
    return generateFallbackScript(title, genre, description, style, projectId);
  }
}

export async function generateScenePrompt(scene: Scene, genre: string, style: string): Promise<string> {
  // Create a detailed prompt for image generation
  return `${style} style ${genre} movie scene: ${scene.visualDescription}. Cinematic composition, professional film quality, detailed, atmospheric.`;
}
