import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { RefreshCw, Check, ArrowRight, Loader2, Image as ImageIcon, Sparkles, X } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MovieProject, Script, Scene } from "@shared/schema";
import { useWebSocket } from "@/lib/websocket";

export default function ImagesPage() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedScene, setSelectedScene] = useState<Scene | null>(null);
  const [generatingScenes, setGeneratingScenes] = useState<Set<string>>(new Set());

  const { lastMessage } = useWebSocket();

  useEffect(() => {
    if (lastMessage && lastMessage.projectId === id) {
      if (lastMessage.step === 'image' && lastMessage.status === 'completed') {
        queryClient.invalidateQueries({ queryKey: ['/api/projects', id, 'script'] });
        if (lastMessage.data?.sceneId) {
          setGeneratingScenes(prev => {
            const next = new Set(prev);
            next.delete(lastMessage.data.sceneId);
            return next;
          });
        }
      }
    }
  }, [lastMessage, id]);

  const { data: project } = useQuery<MovieProject>({
    queryKey: ['/api/projects', id],
  });

  const { data: script } = useQuery<Script>({
    queryKey: ['/api/projects', id, 'script'],
  });

  const generateImageMutation = useMutation({
    mutationFn: async (sceneId: string) => {
      return await apiRequest("POST", `/api/projects/${id}/generate-image`, { sceneId });
    },
    onSuccess: (_, sceneId) => {
      setGeneratingScenes(prev => new Set(prev).add(sceneId));
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate image. Please try again.",
        variant: "destructive",
      });
    },
  });

  const approveImageMutation = useMutation({
    mutationFn: async (sceneId: string) => {
      return await apiRequest("POST", `/api/projects/${id}/approve-image`, { sceneId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', id, 'script'] });
      setSelectedScene(null);
      toast({
        title: "Image Approved",
        description: "Scene visualization confirmed.",
      });
    },
  });

  const approveAllMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/projects/${id}/approve-all-images`, {});
    },
    onSuccess: () => {
      toast({
        title: "All Images Approved!",
        description: "Starting video generation...",
      });
      setLocation(`/video/${id}`);
    },
  });

  useEffect(() => {
    if (script && script.scenes.length > 0) {
      script.scenes.forEach(scene => {
        if (scene.imageStatus === 'pending' && !generatingScenes.has(scene.id)) {
          generateImageMutation.mutate(scene.id);
        }
      });
    }
  }, [script]);

  if (!project || !script) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const allApproved = script.scenes.every(s => s.imageStatus === 'approved');
  const generatedCount = script.scenes.filter(s => s.imageStatus === 'generated' || s.imageStatus === 'approved').length;

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20" />
      
      <div className="relative min-h-screen flex flex-col">
        <header className="border-b border-border/50 glass-morphism sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">{project.title}</h1>
                <div className="flex gap-2 mt-2">
                  <Badge variant="secondary">{project.genre}</Badge>
                  <Badge variant="secondary">{project.style}</Badge>
                </div>
              </div>
              <div className="flex gap-2">
                <Badge variant="outline" className="text-sm font-mono uppercase tracking-wider">
                  <ImageIcon className="w-3 h-3 mr-1" />
                  Generating Images: {generatedCount}/{script.scenes.length}
                </Badge>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-12">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Progress Header */}
            <Card className="glass-morphism">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold mb-1">Scene Visualization</h2>
                    <p className="text-muted-foreground">AI is generating stunning 4K images for each scene</p>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-gradient-primary">{generatedCount}/{script.scenes.length}</div>
                    <p className="text-sm text-muted-foreground">Complete</p>
                  </div>
                </div>
                <div className="mt-4 w-full h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-primary transition-all duration-500"
                    style={{ width: `${(generatedCount / script.scenes.length) * 100}%` }}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Scene Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {script.scenes.map((scene, i) => {
                const isGenerating = generatingScenes.has(scene.id) || scene.imageStatus === 'generating';
                const isPending = scene.imageStatus === 'pending';
                const isGenerated = scene.imageStatus === 'generated';
                const isApproved = scene.imageStatus === 'approved';

                return (
                  <Card 
                    key={scene.id}
                    className={`overflow-hidden hover-elevate transition-all ${
                      isApproved ? 'border-primary glow-primary' : ''
                    }`}
                    data-testid={`scene-card-${i}`}
                  >
                    <div className="aspect-video bg-muted relative">
                      {isPending && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="text-center space-y-2">
                            <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
                            <p className="text-sm text-muted-foreground">Queued...</p>
                          </div>
                        </div>
                      )}
                      
                      {isGenerating && (
                        <div className="absolute inset-0 flex items-center justify-center glass-morphism">
                          <div className="text-center space-y-3">
                            <div className="w-16 h-16 mx-auto rounded-full bg-gradient-primary flex items-center justify-center pulse-glow">
                              <Sparkles className="w-8 h-8 text-primary-foreground animate-pulse" />
                            </div>
                            <p className="text-sm font-mono uppercase tracking-wider">Synthesizing...</p>
                          </div>
                        </div>
                      )}

                      {(isGenerated || isApproved) && scene.imageUrl && (
                        <>
                          <img 
                            src={scene.imageUrl} 
                            alt={scene.title}
                            className="w-full h-full object-cover"
                          />
                          {isApproved && (
                            <div className="absolute top-2 right-2 w-8 h-8 rounded-full bg-primary flex items-center justify-center glow-primary">
                              <Check className="w-5 h-5 text-primary-foreground" />
                            </div>
                          )}
                          <div 
                            className="absolute inset-0 bg-black/0 hover:bg-black/50 transition-colors flex items-center justify-center opacity-0 hover:opacity-100 cursor-pointer"
                            onClick={() => setSelectedScene(scene)}
                          >
                            <Button variant="secondary" size="sm">
                              View Full
                            </Button>
                          </div>
                        </>
                      )}
                    </div>

                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-md bg-gradient-primary flex items-center justify-center text-sm font-bold text-primary-foreground">
                            {scene.sceneNumber}
                          </div>
                          <h3 className="font-semibold">{scene.title}</h3>
                        </div>
                      </div>
                      
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                        {scene.visualDescription}
                      </p>

                      {(isGenerated || isApproved) && (
                        <div className="flex gap-2">
                          {!isApproved && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => generateImageMutation.mutate(scene.id)}
                                disabled={generateImageMutation.isPending}
                                className="flex-1"
                                data-testid={`button-regenerate-${i}`}
                              >
                                <RefreshCw className="w-3 h-3 mr-1" />
                                Regenerate
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => approveImageMutation.mutate(scene.id)}
                                disabled={approveImageMutation.isPending}
                                className="flex-1"
                                data-testid={`button-approve-${i}`}
                              >
                                <Check className="w-3 h-3 mr-1" />
                                Approve
                              </Button>
                            </>
                          )}
                          {isApproved && (
                            <Badge variant="secondary" className="w-full justify-center">
                              <Check className="w-3 h-3 mr-1" />
                              Approved
                            </Badge>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Continue Button */}
            {allApproved && (
              <Card className="glass-morphism sticky bottom-4">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold">All scenes visualized!</p>
                      <p className="text-sm text-muted-foreground">Ready to synthesize video</p>
                    </div>
                    <Button
                      onClick={() => approveAllMutation.mutate()}
                      disabled={approveAllMutation.isPending}
                      className="glow-primary uppercase tracking-wide"
                      data-testid="button-continue-to-video"
                    >
                      {approveAllMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          Continue to Video
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>

      {/* Full Image Modal */}
      <Dialog open={!!selectedScene} onOpenChange={() => setSelectedScene(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-gradient-primary flex items-center justify-center font-bold text-primary-foreground">
                {selectedScene?.sceneNumber}
              </div>
              {selectedScene?.title}
            </DialogTitle>
            <DialogDescription>
              {selectedScene?.description}
            </DialogDescription>
          </DialogHeader>
          
          {selectedScene?.imageUrl && (
            <div className="space-y-4">
              <img 
                src={selectedScene.imageUrl} 
                alt={selectedScene.title}
                className="w-full rounded-md"
              />
              
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    generateImageMutation.mutate(selectedScene.id);
                    setSelectedScene(null);
                  }}
                  disabled={generateImageMutation.isPending}
                  className="flex-1"
                  data-testid="button-modal-regenerate"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Regenerate
                </Button>
                {selectedScene.imageStatus !== 'approved' && (
                  <Button
                    onClick={() => approveImageMutation.mutate(selectedScene.id)}
                    disabled={approveImageMutation.isPending}
                    className="flex-1 glow-primary"
                    data-testid="button-modal-approve"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Approve
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
