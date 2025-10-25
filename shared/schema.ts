import { z } from "zod";

// Movie Project Schema
export const movieProjectSchema = z.object({
  id: z.string(),
  title: z.string(),
  genre: z.string(),
  description: z.string(),
  style: z.string(),
  status: z.enum(['configuring', 'script_generating', 'script_generated', 'images_generating', 'images_generated', 'video_generating', 'video_generated', 'audio_generating', 'completed']),
  createdAt: z.string(),
});

export type MovieProject = z.infer<typeof movieProjectSchema>;

export const insertMovieProjectSchema = movieProjectSchema.omit({ id: true, status: true, createdAt: true });
export type InsertMovieProject = z.infer<typeof insertMovieProjectSchema>;

// Scene Schema
export const sceneSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  sceneNumber: z.number(),
  title: z.string(),
  description: z.string(),
  dialogue: z.string().optional(),
  visualDescription: z.string(),
  imageUrl: z.string().optional(),
  imageStatus: z.enum(['pending', 'generating', 'generated', 'approved']).default('pending'),
  videoUrl: z.string().optional(),
});

export type Scene = z.infer<typeof sceneSchema>;

export const insertSceneSchema = sceneSchema.omit({ id: true });
export type InsertScene = z.infer<typeof insertSceneSchema>;

// Script Schema
export const scriptSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  content: z.string(),
  scenes: z.array(sceneSchema),
  approved: z.boolean().default(false),
});

export type Script = z.infer<typeof scriptSchema>;

export const insertScriptSchema = scriptSchema.omit({ id: true, approved: true });
export type InsertScript = z.infer<typeof insertScriptSchema>;

// Progress Update Schema (for WebSocket)
export const progressUpdateSchema = z.object({
  projectId: z.string(),
  step: z.string(),
  progress: z.number(),
  message: z.string(),
  status: z.enum(['processing', 'completed', 'error']),
  data: z.any().optional(),
});

export type ProgressUpdate = z.infer<typeof progressUpdateSchema>;

// Generation Request Schemas
export const generateScriptRequestSchema = z.object({
  projectId: z.string(),
});

export type GenerateScriptRequest = z.infer<typeof generateScriptRequestSchema>;

export const generateImageRequestSchema = z.object({
  projectId: z.string(),
  sceneId: z.string(),
});

export type GenerateImageRequest = z.infer<typeof generateImageRequestSchema>;

export const generateVideoRequestSchema = z.object({
  projectId: z.string(),
});

export type GenerateVideoRequest = z.infer<typeof generateVideoRequestSchema>;

export const generateAudioRequestSchema = z.object({
  projectId: z.string(),
  audioType: z.enum(['voiceover', 'music', 'sfx', 'mix']),
});

export type GenerateAudioRequest = z.infer<typeof generateAudioRequestSchema>;

export const generatePosterRequestSchema = z.object({
  projectId: z.string(),
});

export type GeneratePosterRequest = z.infer<typeof generatePosterRequestSchema>;

// Genre and Style options
export const GENRES = [
  'Action',
  'Comedy',
  'Drama',
  'Horror',
  'Sci-Fi',
  'Fantasy',
  'Thriller',
  'Romance',
  'Mystery',
  'Adventure',
] as const;

export const STYLES = [
  'Cinematic',
  'Documentary',
  'Animation',
  'Noir',
  'Minimalist',
  'Vintage',
  'Futuristic',
  'Dreamlike',
  'Gritty',
  'Vibrant',
] as const;
