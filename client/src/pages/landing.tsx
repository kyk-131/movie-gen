import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Film, Sparkles, Video, Wand2, Music, Zap, ArrowRight, Play } from "lucide-react";

export default function Landing() {
  const [, setLocation] = useLocation();

  const features = [
    {
      icon: Wand2,
      title: "AI Script Generation",
      description: "Gemini 2.5 Flash creates compelling scene-by-scene scripts tailored to your vision",
      tech: "Gemini AI"
    },
    {
      icon: Sparkles,
      title: "Scene Visualization",
      description: "FLUX/SDXL Lightning generates stunning 4K images for every scene with GPU acceleration",
      tech: "SDXL Lightning"
    },
    {
      icon: Video,
      title: "Video Synthesis",
      description: "Wan2.2 I2V transforms static scenes into fluid cinematic motion",
      tech: "Wan2.2 I2V"
    },
    {
      icon: Music,
      title: "Audio Enhancement",
      description: "ElevenLabs adds professional voiceover, music, and sound effects",
      tech: "ElevenLabs"
    }
  ];

  const timeline = [
    { step: 1, title: "Configure", desc: "Define your movie concept" },
    { step: 2, title: "Script", desc: "AI generates the screenplay" },
    { step: 3, title: "Visualize", desc: "Create scene imagery" },
    { step: 4, title: "Animate", desc: "Synthesize video motion" },
    { step: 5, title: "Enhance", desc: "Add audio layers" },
    { step: 6, title: "Share", desc: "Download & distribute" }
  ];

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Animated Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20" />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-chart-2/10" />

      {/* Content */}
      <div className="relative">
        {/* Hero Section */}
        <section className="min-h-[90vh] flex items-center justify-center px-4 py-12">
          <div className="max-w-7xl mx-auto w-full">
            <div className="grid lg:grid-cols-5 gap-12 items-center">
              {/* Content - 60% */}
              <div className="lg:col-span-3 space-y-8">
                <Badge 
                  variant="outline" 
                  className="text-sm font-mono uppercase tracking-wider border-primary/40 text-primary"
                  data-testid="badge-ai-powered"
                >
                  <Zap className="w-3 h-3 mr-1" />
                  Powered by AI
                </Badge>
                
                <h1 className="text-6xl lg:text-8xl font-bold leading-tight tracking-tight">
                  Create Your
                  <span className="block text-gradient-primary">Movie</span>
                  <span className="block text-gradient-primary">Masterpiece</span>
                </h1>

                <p className="text-xl lg:text-2xl text-muted-foreground max-w-2xl leading-relaxed">
                  From concept to cinema in minutes. AI-powered script generation, scene visualization, video synthesis, and audio enhancement—all in one futuristic platform.
                </p>

                <div className="flex flex-wrap gap-4 items-center">
                  <Button 
                    size="lg"
                    className="text-base uppercase tracking-wide px-8 glow-primary group"
                    onClick={() => setLocation("/configure")}
                    data-testid="button-create-movie"
                  >
                    <Film className="w-5 h-5 mr-2" />
                    Create Your Movie
                    <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                  
                  <Button 
                    size="lg"
                    variant="outline"
                    className="text-base uppercase tracking-wide px-8 glass-morphism"
                    data-testid="button-watch-demo"
                  >
                    <Play className="w-5 h-5 mr-2" />
                    Watch Demo
                  </Button>
                </div>

                <div className="flex flex-wrap gap-3 pt-4">
                  <Badge variant="secondary" className="text-xs font-medium" data-testid="badge-ai-script">
                    AI Script
                  </Badge>
                  <Badge variant="secondary" className="text-xs font-medium" data-testid="badge-scene-gen">
                    Scene Generation
                  </Badge>
                  <Badge variant="secondary" className="text-xs font-medium" data-testid="badge-video-synthesis">
                    Video Synthesis
                  </Badge>
                  <Badge variant="secondary" className="text-xs font-medium" data-testid="badge-audio">
                    Audio Enhancement
                  </Badge>
                </div>
              </div>

              {/* Visual - 40% */}
              <div className="lg:col-span-2">
                <div className="relative">
                  {/* Geometric Pattern Animation */}
                  <div className="aspect-square glass-morphism rounded-md p-8 pulse-glow">
                    <div className="w-full h-full relative">
                      {/* Center Circle */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-32 h-32 rounded-full bg-gradient-primary animate-pulse" />
                      </div>
                      
                      {/* Orbiting Elements */}
                      <div className="absolute inset-0">
                        {[0, 60, 120, 180, 240, 300].map((deg, i) => (
                          <div
                            key={i}
                            className="absolute top-1/2 left-1/2 w-2 h-2"
                            style={{
                              transform: `rotate(${deg}deg) translateY(-100px)`,
                              animation: `spin ${20 + i * 2}s linear infinite`
                            }}
                          >
                            <div className="w-12 h-12 rounded-md bg-chart-2/20 border border-chart-2/40" />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-24 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl lg:text-5xl font-bold mb-4">
                Powered by Cutting-Edge AI
              </h2>
              <p className="text-xl text-muted-foreground">
                Industry-leading models working in harmony
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, i) => {
                const Icon = feature.icon;
                return (
                  <Card 
                    key={i}
                    className="p-6 hover-elevate transition-all duration-300 hover:scale-105 glass-morphism"
                    data-testid={`card-feature-${i}`}
                  >
                    <div className="space-y-4">
                      <div className="w-12 h-12 rounded-md bg-gradient-primary flex items-center justify-center glow-primary">
                        <Icon className="w-6 h-6 text-primary-foreground" />
                      </div>
                      
                      <h3 className="text-xl font-semibold">
                        {feature.title}
                      </h3>
                      
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {feature.description}
                      </p>
                      
                      <Badge variant="outline" className="text-xs font-mono">
                        {feature.tech}
                      </Badge>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Timeline */}
        <section className="py-24 px-4 bg-card/30">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl lg:text-5xl font-bold mb-4">
                Your Journey to Cinematic Excellence
              </h2>
              <p className="text-xl text-muted-foreground">
                Six seamless steps from vision to reality
              </p>
            </div>

            <div className="space-y-8">
              {timeline.map((item, i) => (
                <div 
                  key={i}
                  className="flex gap-6 items-start group"
                  data-testid={`timeline-step-${item.step}`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center font-bold text-lg glow-primary group-hover:scale-110 transition-transform">
                      {item.step}
                    </div>
                    {i < timeline.length - 1 && (
                      <div className="w-0.5 h-16 bg-gradient-to-b from-primary/50 to-transparent" />
                    )}
                  </div>
                  
                  <div className="flex-1 pt-2">
                    <h3 className="text-2xl font-semibold mb-1">
                      {item.title}
                    </h3>
                    <p className="text-muted-foreground">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-16 text-center">
              <Button 
                size="lg"
                className="text-base uppercase tracking-wide px-8 glow-primary"
                onClick={() => setLocation("/configure")}
                data-testid="button-get-started"
              >
                Get Started Now
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </div>
        </section>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg) translateY(-100px); }
          to { transform: rotate(360deg) translateY(-100px); }
        }
      `}</style>
    </div>
  );
}
