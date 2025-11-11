import { GoogleGenAI, Modality, Type } from "@google/genai";
import { StoryboardPanel } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// The schema for the script analysis model to ensure consistent JSON output
const storyboardSchema = {
    type: Type.OBJECT,
    properties: {
        panels: {
            type: Type.ARRAY,
            description: 'An array of storyboard panels, broken down from the script.',
            items: {
                type: Type.OBJECT,
                properties: {
                    panel_text: {
                        type: Type.STRING,
                        description: 'The specific snippet of the script corresponding to this panel.',
                    },
                    image_prompt: {
                        type: Type.STRING,
                        description: 'A detailed, self-contained prompt for an image generation model. This prompt must include consistent visual descriptions of any characters mentioned and specify a consistent art style.',
                    },
                },
                required: ['panel_text', 'image_prompt'],
            },
        },
    },
    required: ['panels'],
};

export const generateStoryboardFromScript = async (
  script: string,
  onProgress: (message: string) => void
): Promise<StoryboardPanel[]> => {
  onProgress('Analyzing script and creating shot list...');

  // Step 1: Use a powerful text model to analyze the script and break it down into panels.
  const analysisPrompt = `
    You are a professional storyboard artist. Your task is to analyze the following movie script and break it down into a sequence of visual panels.

    Follow these steps carefully:
    1.  First, read the entire script to understand the characters and plot. Identify the main characters and create a consistent, simple visual description for each to be used across all images. For example, "JANE (30s, sharp detective, wears a trench coat)" or "MARK (20s, nervous tech whiz, wears glasses and a hoodie)".
    2.  Break the script down into small, distinct visual moments or shots. Each moment will be a single storyboard panel.
    3.  For each panel, create a detailed image generation prompt. This prompt must include:
        - The consistent visual descriptions of any characters in the shot.
        - The specific action they are performing.
        - The setting and key background elements.
        - The emotional tone of the scene.
        - CRITICAL: Every prompt must end with this exact phrase to maintain style: ", in a vibrant, cinematic style with rich colors, focusing on dynamic lighting and mood."
    4.  Provide the original script text that corresponds to that specific panel.
    5.  Format your final output as a single JSON object that adheres to the provided schema. Do not include any text or markdown formatting before or after the JSON object.

    Here is the script:
    ---
    ${script}
    ---
  `;

  let analysisResponse;
  try {
    analysisResponse = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: analysisPrompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: storyboardSchema,
        },
    });
  } catch(e) {
    console.error("Error during script analysis:", e);
    throw new Error("The AI failed to analyze the script. It might be too complex or in an unexpected format. Please try again.");
  }
  
  const responseText = analysisResponse.text.trim();
  let parsedJson;
  try {
    parsedJson = JSON.parse(responseText);
  } catch (e) {
    console.error("Failed to parse JSON from analysis model:", responseText);
    throw new Error("The AI returned an invalid structure. Could not create storyboard panels.");
  }

  const scenes = parsedJson.panels;

  if (!scenes || !Array.isArray(scenes) || scenes.length === 0) {
    throw new Error("Could not parse any scenes from the script. Try a different script or be more descriptive.");
  }

  const generatedPanels: StoryboardPanel[] = [];

  // Step 2: Generate an image for each scene prompt from the analysis.
  for (let i = 0; i < scenes.length; i++) {
    const scene = scenes[i];
    if (!scene.panel_text || !scene.image_prompt) {
        console.warn(`Skipping invalid panel object at index ${i}:`, scene);
        continue;
    }
    const sceneText = scene.panel_text;
    const imagePrompt = scene.image_prompt;

    onProgress(`Generating panel ${i + 1} of ${scenes.length}: "${sceneText.substring(0, 30)}..."`);
    
    try {
      const imageResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: imagePrompt }],
        },
        config: {
          responseModalities: [Modality.IMAGE],
        },
      });

      const firstPart = imageResponse.candidates?.[0]?.content?.parts?.[0];
      if (firstPart && firstPart.inlineData) {
        const base64ImageBytes: string = firstPart.inlineData.data;
        const imageUrl = `data:${firstPart.inlineData.mimeType};base64,${base64ImageBytes}`;
        generatedPanels.push({
          id: i,
          text: sceneText,
          imageUrl: imageUrl,
        });
      } else {
        console.warn(`Could not generate image for scene ${i + 1}. Skipping.`);
        onProgress(`Could not generate image for panel ${i + 1}. Skipping...`);
      }
    } catch (error) {
        console.error(`Error generating panel ${i + 1}:`, error);
        onProgress(`Failed to generate panel ${i + 1}. Skipping...`);
    }
  }

  if (generatedPanels.length === 0) {
    throw new Error("Image generation failed for all scenes.");
  }

  return generatedPanels;
};