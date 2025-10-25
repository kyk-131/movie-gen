import { useState } from "react";
import { useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Download, Share2, Image as ImageIcon, Loader2, Sparkles, FileVideo } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MovieProject } from "@shared/schema";

export default function PreviewPage() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [posterDialogOpen, setPosterDialogOpen] = useState(false);

  const { data: project } = useQuery<MovieProject>({
    queryKey: ['/api/projects', id],
  });

  const generatePosterMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/projects/${id}/generate-poster`, {});
    },
    onSuccess: () => {
      toast({
        title: "Poster Generated!",
        description: "Your movie poster is ready for download.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate poster. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDownload = () => {
    toast({
      title: "Download Started",
      description: "Your movie is being downloaded...",
    });
  };

  const handleShare = () => {
    toast({
      title: "Share Link Copied",
      description: "Movie link copied to clipboard.",
    });
  };

  if (!project) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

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
                  <Badge variant="outline" className="border-primary text-primary">
                    <Sparkles className="w-3 h-3 mr-1" />
                    Completed
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-12">
          <div className="max-w-6xl mx-auto space-y-8">
            {/* Video Player */}
            <Card className="overflow-hidden glass-morphism">
              <div className="aspect-video bg-muted relative">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center space-y-4">
                    <FileVideo className="w-16 h-16 mx-auto text-muted-foreground" />
                    <p className="text-muted-foreground">Video Player Placeholder</p>
                    <p className="text-sm text-muted-foreground">
                      (In production, the generated video would play here)
                    </p>
                  </div>
                </div>
              </div>
              
              <CardContent className="p-6 space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center space-y-1">
                    <div className="text-xl font-mono font-bold">3840x2160</div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider">Resolution</div>
                  </div>
                  <div className="text-center space-y-1">
                    <div className="text-xl font-mono font-bold">60 FPS</div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider">Frame Rate</div>
                  </div>
                  <div className="text-center space-y-1">
                    <div className="text-xl font-mono font-bold">2:30</div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider">Duration</div>
                  </div>
                  <div className="text-center space-y-1">
                    <div className="text-xl font-mono font-bold">MP4</div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider">Format</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="grid md:grid-cols-2 gap-4">
              <Card className="glass-morphism hover-elevate transition-all">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-md bg-gradient-primary flex items-center justify-center glow-primary flex-shrink-0">
                      <Download className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <div className="flex-1 space-y-3">
                      <div>
                        <h3 className="font-semibold text-lg mb-1">Download Movie</h3>
                        <p className="text-sm text-muted-foreground">
                          Save your AI-generated masterpiece locally
                        </p>
                      </div>
                      <Button 
                        className="w-full glow-primary uppercase tracking-wide"
                        onClick={handleDownload}
                        data-testid="button-download"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download Video
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-morphism hover-elevate transition-all">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-md bg-gradient-accent flex items-center justify-center glow-accent flex-shrink-0">
                      <Share2 className="w-6 h-6 text-foreground" />
                    </div>
                    <div className="flex-1 space-y-3">
                      <div>
                        <h3 className="font-semibold text-lg mb-1">Share Your Movie</h3>
                        <p className="text-sm text-muted-foreground">
                          Get a shareable link to your creation
                        </p>
                      </div>
                      <Button 
                        variant="outline"
                        className="w-full uppercase tracking-wide"
                        onClick={handleShare}
                        data-testid="button-share"
                      >
                        <Share2 className="w-4 h-4 mr-2" />
                        Copy Share Link
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Poster Generation */}
            <Card className="glass-morphism">
              <CardContent className="p-6">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-md bg-chart-3/20 border border-chart-3/40 flex items-center justify-center">
                      <ImageIcon className="w-6 h-6 text-chart-3" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-1">Generate Movie Poster</h3>
                      <p className="text-sm text-muted-foreground">
                        Create a stunning promotional poster for your movie
                      </p>
                    </div>
                  </div>
                  
                  <Dialog open={posterDialogOpen} onOpenChange={setPosterDialogOpen}>
                    <DialogTrigger asChild>
                      <Button 
                        variant="outline"
                        className="uppercase tracking-wide"
                        data-testid="button-generate-poster"
                      >
                        <ImageIcon className="w-4 h-4 mr-2" />
                        Generate Poster
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Generate Movie Poster</DialogTitle>
                        <DialogDescription>
                          AI will create a professional movie poster based on your film
                        </DialogDescription>
                      </DialogHeader>
                      
                      <div className="space-y-4">
                        <div className="aspect-[2/3] bg-muted rounded-md flex items-center justify-center">
                          {generatePosterMutation.isPending ? (
                            <div className="text-center space-y-3">
                              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-primary flex items-center justify-center pulse-glow">
                                <Sparkles className="w-8 h-8 text-primary-foreground animate-pulse" />
                              </div>
                              <p className="text-sm font-mono uppercase tracking-wider">Creating Poster...</p>
                            </div>
                          ) : (
                            <div className="text-center">
                              <ImageIcon className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                              <p className="text-muted-foreground">Poster Preview</p>
                            </div>
                          )}
                        </div>
                        
                        <Button
                          onClick={() => generatePosterMutation.mutate()}
                          disabled={generatePosterMutation.isPending}
                          className="w-full glow-primary uppercase tracking-wide"
                          data-testid="button-confirm-generate-poster"
                        >
                          {generatePosterMutation.isPending ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Generating...
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4 mr-2" />
                              Generate AI Poster
                            </>
                          )}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>

            {/* Project Info */}
            <Card className="glass-morphism">
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-4">Project Details</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm uppercase tracking-wide text-muted-foreground">Title</Label>
                      <p className="text-base font-medium mt-1" data-testid="text-project-title">{project.title}</p>
                    </div>
                    <div>
                      <Label className="text-sm uppercase tracking-wide text-muted-foreground">Genre</Label>
                      <p className="text-base font-medium mt-1">{project.genre}</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm uppercase tracking-wide text-muted-foreground">Visual Style</Label>
                      <p className="text-base font-medium mt-1">{project.style}</p>
                    </div>
                    <div>
                      <Label className="text-sm uppercase tracking-wide text-muted-foreground">Created</Label>
                      <p className="text-base font-medium mt-1">
                        {new Date(project.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}

function Label({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={className}>{children}</div>;
}
