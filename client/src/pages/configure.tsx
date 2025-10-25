import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ArrowRight, Check, Film, Palette, FileText, Eye } from "lucide-react";
import { GENRES, STYLES, type InsertMovieProject } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Configure() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<InsertMovieProject>({
    title: "",
    genre: "",
    description: "",
    style: "",
  });

  const createProjectMutation = useMutation({
    mutationFn: async (data: InsertMovieProject) => {
      return await apiRequest<{ id: string }>("POST", "/api/projects", data);
    },
    onSuccess: (data) => {
      toast({
        title: "Project Created",
        description: "Starting script generation...",
      });
      setLocation(`/script/${data.id}`);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create project. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleNext = () => {
    if (step === 1 && !formData.title) {
      toast({ title: "Title Required", description: "Please enter a movie title", variant: "destructive" });
      return;
    }
    if (step === 2 && !formData.genre) {
      toast({ title: "Genre Required", description: "Please select a genre", variant: "destructive" });
      return;
    }
    if (step === 3 && !formData.description) {
      toast({ title: "Description Required", description: "Please provide a movie description", variant: "destructive" });
      return;
    }
    if (step === 4 && !formData.style) {
      toast({ title: "Style Required", description: "Please select a visual style", variant: "destructive" });
      return;
    }
    
    if (step < 5) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      setLocation("/");
    }
  };

  const handleSubmit = () => {
    if (!formData.title || !formData.genre || !formData.description || !formData.style) {
      toast({ title: "Incomplete Form", description: "Please fill all fields", variant: "destructive" });
      return;
    }
    createProjectMutation.mutate(formData);
  };

  const steps = [
    { num: 1, label: "Title", icon: Film },
    { num: 2, label: "Genre", icon: FileText },
    { num: 3, label: "Description", icon: FileText },
    { num: 4, label: "Style", icon: Palette },
    { num: 5, label: "Review", icon: Eye },
  ];

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20" />
      
      {/* Content */}
      <div className="relative min-h-screen flex flex-col">
        {/* Header with Progress */}
        <header className="border-b border-border/50 glass-morphism sticky top-0 z-50">
          <div className="max-w-4xl mx-auto px-4 py-6">
            <div className="flex items-center justify-between mb-6">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={handleBack}
                data-testid="button-back"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div className="text-sm font-mono text-muted-foreground uppercase tracking-wider">
                Step {step} of 5
              </div>
            </div>

            {/* Breadcrumb Stepper */}
            <div className="flex items-center justify-between gap-2">
              {steps.map((s, i) => {
                const Icon = s.icon;
                const isActive = step === s.num;
                const isComplete = step > s.num;
                
                return (
                  <div key={s.num} className="flex items-center flex-1">
                    <div className="flex flex-col items-center gap-2 flex-1">
                      <div 
                        className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all ${
                          isComplete 
                            ? "bg-gradient-primary glow-primary" 
                            : isActive 
                            ? "bg-gradient-primary glow-primary pulse-glow" 
                            : "bg-muted"
                        }`}
                        data-testid={`step-indicator-${s.num}`}
                      >
                        {isComplete ? (
                          <Check className="w-6 h-6 text-primary-foreground" />
                        ) : (
                          <Icon className={`w-6 h-6 ${isActive ? "text-primary-foreground" : "text-muted-foreground"}`} />
                        )}
                      </div>
                      <span className={`text-xs font-medium hidden sm:block ${isActive ? "text-foreground" : "text-muted-foreground"}`}>
                        {s.label}
                      </span>
                    </div>
                    
                    {i < steps.length - 1 && (
                      <div className={`h-0.5 flex-1 ${step > s.num ? "bg-gradient-primary" : "bg-border"}`} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex items-center justify-center px-4 py-12">
          <Card className="w-full max-w-2xl glass-morphism">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-md bg-gradient-primary flex items-center justify-center text-2xl font-bold text-primary-foreground">
                  {step}
                </div>
                <div>
                  <CardTitle className="text-3xl">
                    {step === 1 && "Movie Title"}
                    {step === 2 && "Select Genre"}
                    {step === 3 && "Describe Your Vision"}
                    {step === 4 && "Choose Visual Style"}
                    {step === 5 && "Review & Confirm"}
                  </CardTitle>
                  <CardDescription className="text-base mt-1">
                    {step === 1 && "Give your movie a compelling title"}
                    {step === 2 && "Pick the genre that defines your story"}
                    {step === 3 && "Describe the plot, characters, and key moments"}
                    {step === 4 && "Select the visual aesthetic for your scenes"}
                    {step === 5 && "Verify all details before generating your script"}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Step 1: Title */}
              {step === 1 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title" className="text-base">Movie Title</Label>
                    <Input
                      id="title"
                      placeholder="The Last Frontier"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="text-lg h-12"
                      data-testid="input-title"
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Genre */}
              {step === 2 && (
                <div className="space-y-4">
                  <Label className="text-base">Select Genre</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {GENRES.map((genre) => (
                      <Card
                        key={genre}
                        className={`cursor-pointer transition-all hover-elevate ${
                          formData.genre === genre 
                            ? "border-primary glow-primary bg-primary/10" 
                            : ""
                        }`}
                        onClick={() => setFormData({ ...formData, genre })}
                        data-testid={`genre-${genre.toLowerCase()}`}
                      >
                        <CardContent className="p-4 text-center">
                          <div className="font-semibold">{genre}</div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 3: Description */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-base">Movie Description</Label>
                    <Textarea
                      id="description"
                      placeholder="A gripping tale of humanity's first colony on Mars, where a team of scientists must survive against impossible odds when their base is damaged by a massive dust storm..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="min-h-[200px] text-base resize-none"
                      data-testid="input-description"
                    />
                    <p className="text-sm text-muted-foreground">
                      {formData.description.length} / 500 characters
                    </p>
                  </div>
                </div>
              )}

              {/* Step 4: Style */}
              {step === 4 && (
                <div className="space-y-4">
                  <Label className="text-base">Visual Style</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {STYLES.map((style) => (
                      <Card
                        key={style}
                        className={`cursor-pointer transition-all hover-elevate ${
                          formData.style === style 
                            ? "border-primary glow-primary bg-primary/10" 
                            : ""
                        }`}
                        onClick={() => setFormData({ ...formData, style })}
                        data-testid={`style-${style.toLowerCase()}`}
                      >
                        <CardContent className="p-4 text-center">
                          <div className="font-semibold">{style}</div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 5: Review */}
              {step === 5 && (
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-sm uppercase tracking-wide text-muted-foreground">Title</Label>
                      <p className="text-2xl font-bold" data-testid="text-review-title">{formData.title}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-sm uppercase tracking-wide text-muted-foreground">Genre</Label>
                        <Badge variant="secondary" className="text-base" data-testid="badge-review-genre">
                          {formData.genre}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-sm uppercase tracking-wide text-muted-foreground">Style</Label>
                        <Badge variant="secondary" className="text-base" data-testid="badge-review-style">
                          {formData.style}
                        </Badge>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm uppercase tracking-wide text-muted-foreground">Description</Label>
                      <p className="text-base text-muted-foreground leading-relaxed" data-testid="text-review-description">
                        {formData.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border">
                    <p className="text-sm text-muted-foreground">
                      AI will analyze your inputs and generate a professional screenplay with detailed scenes, dialogue, and visual descriptions.
                    </p>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-between pt-6">
                <Button 
                  variant="outline" 
                  onClick={handleBack}
                  data-testid="button-prev-step"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>

                {step < 5 ? (
                  <Button 
                    onClick={handleNext}
                    className="glow-primary"
                    data-testid="button-next-step"
                  >
                    Next
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <Button 
                    onClick={handleSubmit}
                    disabled={createProjectMutation.isPending}
                    className="glow-primary uppercase tracking-wide"
                    data-testid="button-generate-script"
                  >
                    {createProjectMutation.isPending ? (
                      <>
                        <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
                        Creating...
                      </>
                    ) : (
                      <>
                        Generate Script
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
