import { randomUUID } from "crypto";
import type { MovieProject, InsertMovieProject, Script, InsertScript, Scene, InsertScene } from "@shared/schema";

export interface IStorage {
  // Project operations
  createProject(project: InsertMovieProject): Promise<MovieProject>;
  getProject(id: string): Promise<MovieProject | undefined>;
  updateProjectStatus(id: string, status: MovieProject['status']): Promise<void>;

  // Script operations
  createScript(script: InsertScript): Promise<Script>;
  getScript(projectId: string): Promise<Script | undefined>;
  updateScript(projectId: string, script: InsertScript): Promise<void>;
  approveScript(projectId: string): Promise<void>;

  // Scene operations
  updateSceneImage(projectId: string, sceneId: string, imageUrl: string): Promise<void>;
  updateSceneImageStatus(projectId: string, sceneId: string, status: Scene['imageStatus']): Promise<void>;
  approveAllImages(projectId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private projects: Map<string, MovieProject>;
  private scripts: Map<string, Script>;

  constructor() {
    this.projects = new Map();
    this.scripts = new Map();
  }

  // Project operations
  async createProject(insertProject: InsertMovieProject): Promise<MovieProject> {
    const id = randomUUID();
    const project: MovieProject = {
      ...insertProject,
      id,
      status: 'configuring',
      createdAt: new Date().toISOString(),
    };
    this.projects.set(id, project);
    return project;
  }

  async getProject(id: string): Promise<MovieProject | undefined> {
    return this.projects.get(id);
  }

  async updateProjectStatus(id: string, status: MovieProject['status']): Promise<void> {
    const project = this.projects.get(id);
    if (project) {
      project.status = status;
      this.projects.set(id, project);
    }
  }

  // Script operations
  async createScript(insertScript: InsertScript): Promise<Script> {
    const id = randomUUID();
    const script: Script = {
      ...insertScript,
      id,
      approved: false,
    };
    this.scripts.set(insertScript.projectId, script);
    return script;
  }

  async getScript(projectId: string): Promise<Script | undefined> {
    return this.scripts.get(projectId);
  }

  async updateScript(projectId: string, insertScript: InsertScript): Promise<void> {
    const existing = this.scripts.get(projectId);
    const id = existing?.id || randomUUID();
    const script: Script = {
      ...insertScript,
      id,
      approved: false,
    };
    this.scripts.set(projectId, script);
  }

  async approveScript(projectId: string): Promise<void> {
    const script = this.scripts.get(projectId);
    if (script) {
      script.approved = true;
      this.scripts.set(projectId, script);
    }
  }

  // Scene operations
  async updateSceneImage(projectId: string, sceneId: string, imageUrl: string): Promise<void> {
    const script = this.scripts.get(projectId);
    if (script) {
      const scene = script.scenes.find(s => s.id === sceneId);
      if (scene) {
        scene.imageUrl = imageUrl;
        scene.imageStatus = 'generated';
        this.scripts.set(projectId, script);
      }
    }
  }

  async updateSceneImageStatus(projectId: string, sceneId: string, status: Scene['imageStatus']): Promise<void> {
    const script = this.scripts.get(projectId);
    if (script) {
      const scene = script.scenes.find(s => s.id === sceneId);
      if (scene) {
        scene.imageStatus = status;
        this.scripts.set(projectId, script);
      }
    }
  }

  async approveAllImages(projectId: string): Promise<void> {
    const script = this.scripts.get(projectId);
    if (script) {
      script.scenes.forEach(scene => {
        if (scene.imageStatus === 'generated') {
          scene.imageStatus = 'approved';
        }
      });
      this.scripts.set(projectId, script);
    }
  }
}

export const storage = new MemStorage();
