import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Landing from "@/pages/landing";
import Configure from "@/pages/configure";
import ScriptPage from "@/pages/script";
import ImagesPage from "@/pages/images";
import VideoPage from "@/pages/video";
import PreviewPage from "@/pages/preview";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/configure" component={Configure} />
      <Route path="/script/:id" component={ScriptPage} />
      <Route path="/images/:id" component={ImagesPage} />
      <Route path="/video/:id" component={VideoPage} />
      <Route path="/preview/:id" component={PreviewPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
