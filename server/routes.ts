// Reference: javascript_websocket blueprint
import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { generateMovieScript, generateScenePrompt } from "./gemini";
import { 
  insertMovieProjectSchema,
  generateScriptRequestSchema,
  generateImageRequestSchema,
  generateVideoRequestSchema,
  generatePosterRequestSchema,
  type ProgressUpdate 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // WebSocket server on /ws path (separate from Vite HMR)
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  // Broadcast to all connected clients
  function broadcast(message: ProgressUpdate) {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(message));
      }
    });
  }

  wss.on('connection', (ws) => {
    console.log('WebSocket client connected');
    
    ws.on('error', console.error);
    
    ws.on('close', () => {
      console.log('WebSocket client disconnected');
    });
  });

  // Project Management
  app.post("/api/projects", async (req, res) => {
    try {
      const data = insertMovieProjectSchema.parse(req.body);
      const project = await storage.createProject(data);
      res.json(project);
    } catch (error: any) {
      console.error("Error creating project:", error);
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json(project);
    } catch (error: any) {
      console.error("Error fetching project:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/projects/:id/script", async (req, res) => {
    try {
      const script = await storage.getScript(req.params.id);
      res.json(script || null);
    } catch (error: any) {
      console.error("Error fetching script:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Script Generation
  app.post("/api/projects/:id/generate-script", async (req, res) => {
    try {
      const projectId = req.params.id;
      const project = await storage.getProject(projectId);
      
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      // Update project status
      await storage.updateProjectStatus(projectId, 'script_generating');
      
      // Send initial progress update
      broadcast({
        projectId,
        step: 'script',
        progress: 0,
        message: 'Initializing AI script generation...',
        status: 'processing',
      });

      // Acknowledge request immediately
      res.json({ message: "Script generation started" });

      // Generate script asynchronously
      setTimeout(async () => {
        try {
          broadcast({
            projectId,
            step: 'script',
            progress: 30,
            message: 'AI is analyzing your concept...',
            status: 'processing',
          });

          const result = await generateMovieScript(
            project.title,
            project.genre,
            project.description,
            project.style,
            projectId
          );

          broadcast({
            projectId,
            step: 'script',
            progress: 70,
            message: 'Crafting scenes and dialogue...',
            status: 'processing',
          });

          await storage.createScript({
            projectId,
            content: result.content,
            scenes: result.scenes,
          });

          await storage.updateProjectStatus(projectId, 'script_generated');

          broadcast({
            projectId,
            step: 'script',
            progress: 100,
            message: 'Script generation complete!',
            status: 'completed',
          });
        } catch (error) {
          console.error("Error in async script generation:", error);
          broadcast({
            projectId,
            step: 'script',
            progress: 0,
            message: 'Script generation failed',
            status: 'error',
          });
        }
      }, 100);
    } catch (error: any) {
      console.error("Error starting script generation:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/projects/:id/approve-script", async (req, res) => {
    try {
      const projectId = req.params.id;
      await storage.approveScript(projectId);
      await storage.updateProjectStatus(projectId, 'images_generating');
      res.json({ message: "Script approved" });
    } catch (error: any) {
      console.error("Error approving script:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Image Generation
  app.post("/api/projects/:id/generate-image", async (req, res) => {
    try {
      const projectId = req.params.id;
      const { sceneId } = req.body;
      
      const project = await storage.getProject(projectId);
      const script = await storage.getScript(projectId);
      
      if (!project || !script) {
        return res.status(404).json({ error: "Project or script not found" });
      }

      const scene = script.scenes.find(s => s.id === sceneId);
      if (!scene) {
        return res.status(404).json({ error: "Scene not found" });
      }

      // Update scene status
      await storage.updateSceneImageStatus(projectId, sceneId, 'generating');

      // Send progress update
      broadcast({
        projectId,
        step: 'image',
        progress: 0,
        message: `Generating image for Scene ${scene.sceneNumber}...`,
        status: 'processing',
        data: { sceneId },
      });

      // Acknowledge request
      res.json({ message: "Image generation started" });

      // Simulate image generation (in production, would call FLUX/SDXL)
      setTimeout(async () => {
        try {
          const prompt = await generateScenePrompt(scene, project.genre, project.style);
          
          broadcast({
            projectId,
            step: 'image',
            progress: 50,
            message: `Synthesizing Scene ${scene.sceneNumber}...`,
            status: 'processing',
            data: { sceneId },
          });

          // In production, generate actual image with FLUX/SDXL
          // For MVP, use a placeholder
          const imageUrl = `https://placehold.co/1920x1080/1e1b4b/8b5cf6?text=Scene+${scene.sceneNumber}`;
          
          await storage.updateSceneImage(projectId, sceneId, imageUrl);

          broadcast({
            projectId,
            step: 'image',
            progress: 100,
            message: `Scene ${scene.sceneNumber} image complete!`,
            status: 'completed',
            data: { sceneId, imageUrl },
          });
        } catch (error) {
          console.error("Error in async image generation:", error);
          broadcast({
            projectId,
            step: 'image',
            progress: 0,
            message: `Scene ${scene.sceneNumber} image failed`,
            status: 'error',
            data: { sceneId },
          });
        }
      }, 2000); // 2 second delay to simulate generation
    } catch (error: any) {
      console.error("Error starting image generation:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/projects/:id/approve-image", async (req, res) => {
    try {
      const projectId = req.params.id;
      const { sceneId } = req.body;
      
      await storage.updateSceneImageStatus(projectId, sceneId, 'approved');
      res.json({ message: "Image approved" });
    } catch (error: any) {
      console.error("Error approving image:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/projects/:id/approve-all-images", async (req, res) => {
    try {
      const projectId = req.params.id;
      await storage.approveAllImages(projectId);
      await storage.updateProjectStatus(projectId, 'images_generated');
      res.json({ message: "All images approved" });
    } catch (error: any) {
      console.error("Error approving all images:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Video Generation
  app.post("/api/projects/:id/generate-video", async (req, res) => {
    try {
      const projectId = req.params.id;
      const project = await storage.getProject(projectId);
      
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      await storage.updateProjectStatus(projectId, 'video_generating');

      // Send initial progress
      broadcast({
        projectId,
        step: 'video',
        progress: 0,
        message: 'Initializing video synthesis...',
        status: 'processing',
      });

      res.json({ message: "Video generation started" });

      // Simulate video generation progress
      const progressSteps = [
        { progress: 15, message: 'Loading scene images...', delay: 1000 },
        { progress: 30, message: 'Analyzing motion patterns...', delay: 2000 },
        { progress: 45, message: 'Synthesizing frame transitions...', delay: 2000 },
        { progress: 60, message: 'Rendering motion sequences...', delay: 2000 },
        { progress: 75, message: 'Applying visual effects...', delay: 2000 },
        { progress: 90, message: 'Finalizing video...', delay: 2000 },
        { progress: 100, message: 'Video generation complete!', delay: 1000 },
      ];

      let totalDelay = 0;
      progressSteps.forEach(({ progress, message, delay }) => {
        totalDelay += delay;
        setTimeout(() => {
          broadcast({
            projectId,
            step: 'video',
            progress,
            message,
            status: progress === 100 ? 'completed' : 'processing',
          });

          if (progress === 100) {
            storage.updateProjectStatus(projectId, 'video_generated');
          }
        }, totalDelay);
      });
    } catch (error: any) {
      console.error("Error starting video generation:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/projects/:id/continue", async (req, res) => {
    try {
      const projectId = req.params.id;
      await storage.updateProjectStatus(projectId, 'completed');
      res.json({ message: "Project completed" });
    } catch (error: any) {
      console.error("Error completing project:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Poster Generation
  app.post("/api/projects/:id/generate-poster", async (req, res) => {
    try {
      const projectId = req.params.id;
      const project = await storage.getProject(projectId);
      
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }

      // In production, would use Gemini image generation or FLUX
      // For MVP, simulate with delay
      setTimeout(() => {
        broadcast({
          projectId,
          step: 'poster',
          progress: 100,
          message: 'Poster generated!',
          status: 'completed',
        });
      }, 2000);

      res.json({ message: "Poster generation started" });
    } catch (error: any) {
      console.error("Error generating poster:", error);
      res.status(500).json({ error: error.message });
    }
  });

  return httpServer;
}
