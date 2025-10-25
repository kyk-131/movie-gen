import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Loader2, Video as VideoIcon, Sparkles } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MovieProject } from "@shared/schema";
import { useWebSocket } from "@/lib/websocket";

export default function VideoPage() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState("Initializing video synthesis...");

  const { lastMessage } = useWebSocket();

  useEffect(() => {
    if (lastMessage && lastMessage.projectId === id) {
      if (lastMessage.step === 'video') {
        setProgress(lastMessage.progress);
        setStatusMessage(lastMessage.message);
        
        if (lastMessage.status === 'completed') {
          queryClient.invalidateQueries({ queryKey: ['/api/projects', id] });
          toast({
            title: "Video Generated!",
            description: "Your movie is ready.",
          });
        }
      }
    }
  }, [lastMessage, id, toast]);

  const { data: project } = useQuery<MovieProject>({
    queryKey: ['/api/projects', id],
  });

  const generateVideoMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/projects/${id}/generate-video`, {});
    },
    onSuccess: () => {
      setStatusMessage("Video synthesis started...");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate video. Please try again.",
        variant: "destructive",
      });
    },
  });

  const continueMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/projects/${id}/continue`, {});
    },
    onSuccess: () => {
      setLocation(`/preview/${id}`);
    },
  });

  useEffect(() => {
    if (project && project.status === 'images_generated' && !generateVideoMutation.isPending) {
      generateVideoMutation.mutate();
    }
  }, [project]);

  if (!project) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const isComplete = project.status === 'video_generated' || project.status === 'audio_generating' || project.status === 'completed';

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
                  <VideoIcon className="w-3 h-3 mr-1" />
                  Video Synthesis
                </Badge>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-12 flex items-center justify-center">
          <div className="max-w-4xl mx-auto w-full">
            <Card className="glass-morphism">
              <CardContent className="p-12">
                <div className="text-center space-y-8">
                  <div className="w-24 h-24 mx-auto rounded-full bg-gradient-primary flex items-center justify-center pulse-glow">
                    {isComplete ? (
                      <VideoIcon className="w-12 h-12 text-primary-foreground" />
                    ) : (
                      <Sparkles className="w-12 h-12 text-primary-foreground animate-pulse" />
                    )}
                  </div>

                  <div>
                    <h2 className="text-3xl font-bold mb-2">
                      {isComplete ? "Video Generated!" : "Synthesizing Video"}
                    </h2>
                    <p className="text-lg text-muted-foreground">
                      {isComplete 
                        ? "Your cinematic masterpiece is ready" 
                        : statusMessage}
                    </p>
                  </div>

                  {!isComplete && (
                    <>
                      <div className="space-y-4">
                        <div className="w-full max-w-md mx-auto h-3 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-primary transition-all duration-500"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <div className="text-4xl font-bold text-gradient-primary">
                          {Math.round(progress)}%
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto pt-4">
                        <div className="text-center space-y-1">
                          <div className="text-2xl font-mono font-bold">4K</div>
                          <div className="text-xs text-muted-foreground uppercase tracking-wider">Resolution</div>
                        </div>
                        <div className="text-center space-y-1">
                          <div className="text-2xl font-mono font-bold">60</div>
                          <div className="text-xs text-muted-foreground uppercase tracking-wider">FPS</div>
                        </div>
                        <div className="text-center space-y-1">
                          <div className="text-2xl font-mono font-bold">GPU</div>
                          <div className="text-xs text-muted-foreground uppercase tracking-wider">Accelerated</div>
                        </div>
                        <div className="text-center space-y-1">
                          <div className="text-2xl font-mono font-bold">AI</div>
                          <div className="text-xs text-muted-foreground uppercase tracking-wider">Powered</div>
                        </div>
                      </div>
                    </>
                  )}

                  {isComplete && (
                    <div className="pt-4">
                      <Button
                        size="lg"
                        onClick={() => continueMutation.mutate()}
                        disabled={continueMutation.isPending}
                        className="glow-primary uppercase tracking-wide"
                        data-testid="button-continue-to-preview"
                      >
                        {continueMutation.isPending ? (
                          <>
                            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            View Your Movie
                            <ArrowRight className="w-5 h-5 ml-2" />
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
