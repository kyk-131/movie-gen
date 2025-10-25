import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { RefreshCw, Check, ArrowRight, Loader2, Sparkles } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MovieProject, Script, Scene } from "@shared/schema";
import { useWebSocket } from "@/lib/websocket";

export default function ScriptPage() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);

  // WebSocket for real-time updates
  const { lastMessage } = useWebSocket();

  useEffect(() => {
    if (lastMessage && lastMessage.projectId === id) {
      if (lastMessage.step === 'script' && lastMessage.status === 'completed') {
        setIsGenerating(false);
        queryClient.invalidateQueries({ queryKey: ['/api/projects', id, 'script'] });
        toast({
          title: "Script Generated!",
          description: "Your screenplay is ready for review.",
        });
      }
    }
  }, [lastMessage, id, toast]);

  const { data: project } = useQuery<MovieProject>({
    queryKey: ['/api/projects', id],
  });

  const { data: script } = useQuery<Script | null>({
    queryKey: ['/api/projects', id, 'script'],
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/projects/${id}/generate-script`, {});
    },
    onSuccess: () => {
      setIsGenerating(true);
      toast({
        title: "Generating Script",
        description: "AI is creating your screenplay...",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate script. Please try again.",
        variant: "destructive",
      });
    },
  });

  const approveMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/projects/${id}/approve-script`, {});
    },
    onSuccess: () => {
      toast({
        title: "Script Approved!",
        description: "Starting image generation...",
      });
      setLocation(`/images/${id}`);
    },
  });

  useEffect(() => {
    if (!script && project && !isGenerating && !generateMutation.isPending) {
      generateMutation.mutate();
    }
  }, [script, project]);

  if (!project) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20" />
      
      {/* Content */}
      <div className="relative min-h-screen flex flex-col">
        {/* Header */}
        <header className="border-b border-border/50 glass-morphism sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">{project.title}</h1>
                <div className="flex gap-2 mt-2">
                  <Badge variant="secondary" data-testid="badge-genre">{project.genre}</Badge>
                  <Badge variant="secondary" data-testid="badge-style">{project.style}</Badge>
                </div>
              </div>
              <div className="flex gap-2">
                <Badge variant="outline" className="text-sm font-mono uppercase tracking-wider">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Script Generation
                </Badge>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-4 py-12">
          <div className="max-w-5xl mx-auto">
            {(isGenerating || !script) ? (
              <Card className="glass-morphism">
                <CardContent className="p-12">
                  <div className="text-center space-y-6">
                    <div className="w-20 h-20 mx-auto rounded-full bg-gradient-primary flex items-center justify-center pulse-glow">
                      <Sparkles className="w-10 h-10 text-primary-foreground animate-pulse" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold mb-2">Generating Your Script</h2>
                      <p className="text-muted-foreground">
                        AI is analyzing your concept and creating a professional screenplay...
                      </p>
                    </div>
                    <div className="w-full max-w-xs mx-auto h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-primary shimmer" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-8">
                {/* Script Content */}
                <Card className="glass-morphism">
                  <CardContent className="p-8">
                    <div className="space-y-8">
                      {script.scenes.map((scene: Scene, i: number) => (
                        <div key={scene.id} data-testid={`scene-${i}`}>
                          {i > 0 && <Separator className="my-8" />}
                          
                          <div className="space-y-4">
                            <div className="flex items-start justify-between gap-4">
                              <div className="space-y-2 flex-1">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-md bg-gradient-primary flex items-center justify-center font-bold text-primary-foreground">
                                    {scene.sceneNumber}
                                  </div>
                                  <h3 className="text-2xl font-bold">{scene.title}</h3>
                                </div>
                                <div className="flex gap-2">
                                  <Badge variant="outline" className="text-xs font-mono">
                                    {project.genre}
                                  </Badge>
                                  <Badge variant="outline" className="text-xs font-mono">
                                    {project.style}
                                  </Badge>
                                </div>
                              </div>
                            </div>

                            <div className="space-y-4 pl-13">
                              <div>
                                <h4 className="text-sm uppercase tracking-wide text-muted-foreground mb-2">Description</h4>
                                <p className="text-base leading-relaxed">{scene.description}</p>
                              </div>

                              {scene.dialogue && (
                                <div>
                                  <h4 className="text-sm uppercase tracking-wide text-muted-foreground mb-2">Dialogue</h4>
                                  <p className="text-base leading-relaxed italic text-muted-foreground">{scene.dialogue}</p>
                                </div>
                              )}

                              <div>
                                <h4 className="text-sm uppercase tracking-wide text-muted-foreground mb-2">Visual</h4>
                                <p className="text-base leading-relaxed text-muted-foreground">{scene.visualDescription}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Action Bar */}
                <Card className="glass-morphism sticky bottom-4">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold">Ready to bring your script to life?</p>
                        <p className="text-sm text-muted-foreground">Approve to generate scene visualizations</p>
                      </div>
                      <div className="flex gap-3">
                        <Button
                          variant="outline"
                          onClick={() => generateMutation.mutate()}
                          disabled={generateMutation.isPending}
                          data-testid="button-regenerate-script"
                        >
                          <RefreshCw className={`w-4 h-4 mr-2 ${generateMutation.isPending ? 'animate-spin' : ''}`} />
                          Regenerate
                        </Button>
                        <Button
                          onClick={() => approveMutation.mutate()}
                          disabled={approveMutation.isPending}
                          className="glow-primary uppercase tracking-wide"
                          data-testid="button-approve-script"
                        >
                          {approveMutation.isPending ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Processing...
                            </>
                          ) : (
                            <>
                              <Check className="w-4 h-4 mr-2" />
                              Approve & Continue
                              <ArrowRight className="w-4 h-4 ml-2" />
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
