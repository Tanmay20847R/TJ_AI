import { CreateMLCEngine } from "@mlc-ai/web-llm";

const MODEL_ID = "SmolLM2-360M-Instruct-q4f32_1-MLC";

let engine: Awaited<ReturnType<typeof CreateMLCEngine>> | null = null;

export async function loadModel(
  onProgress?: (progress: number) => void
) {
  if (engine) return engine;

  try {
    const newEngine = await CreateMLCEngine(
      MODEL_ID,
      {
        initProgressCallback: (progress) => {
          onProgress?.(progress.progress);
        },
      },
      {
        context_window_size: 2048,
      }
    );

    engine = newEngine;
    return engine;
  } catch (error) {
    engine = null;
    throw error;
  }
}

export function isModelReady() {
  return engine !== null;
}

export async function unloadModel() {
  if (engine) {
    const oldEngine = engine;
    engine = null;
    await oldEngine.unload();
  }
}