
export type AspectRatio = "1:1" | "16:9" | "9:16" | "3:4" | "4:3";

export interface Prediction {
  actionDescription: string;
  imagePrompt: string;
}

export interface AnalysisResult {
  predictions: Prediction[];
  characterDescription: string;
}

export interface GeneratedResult {
  originalImage: string;
  predictions: {
    description: string;
    imageUrl: string;
  }[];
}

export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  GENERATING = 'GENERATING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
