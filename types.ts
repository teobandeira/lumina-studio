
export interface EditHistoryItem {
  id: string;
  originalUrl: string;
  editedUrl: string;
  prompt: string;
  timestamp: number;
}

export interface ProcessingState {
  isProcessing: boolean;
  message: string;
}

export enum EditPreset {
  REMOVE_BG = "Remove the background completely.",
  ANIME = "Transform this photo into a vibrant high-quality anime style.",
  CYBERPUNK = "Add a cyberpunk aesthetic with neon lights and futuristic elements.",
  OIL_PAINTING = "Turn this photo into a classical oil painting.",
  PENCIL_SKETCH = "Convert this image into a detailed pencil sketch.",
  RESTORE = "Enhance the quality and restore the details of this photo."
}
