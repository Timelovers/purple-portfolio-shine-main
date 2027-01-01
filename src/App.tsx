import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "@/contexts/LanguageContext";
import Index from "./pages/Index";
import BlogPage from "./pages/BlogPage";
import BlogPostPage from "./pages/BlogPostPage";
import ProjectPromptPage from "./pages/ProjectPromptPage";
import NotFound from "./pages/NotFound";

const CyberpunkBookmarksPage = lazy(() => import("./pages/CyberpunkBookmarksPage"));
const SkillPlazaPage = lazy(() => import("./pages/SkillPlazaPage"));
const PlayHubPage = lazy(() => import("./pages/play/PlayHubPage"));
const FarawayPage = lazy(() => import("./pages/play/FarawayPage"));
const DoodlePage = lazy(() => import("./pages/play/DoodlePage"));
const AccordPage = lazy(() => import("./pages/play/AccordPage"));
const ReceiptPage = lazy(() => import("./pages/play/ReceiptPage"));
const PassPage = lazy(() => import("./pages/play/PassPage"));
const KiriPage = lazy(() => import("./pages/play/KiriPage"));
const FireworksPage = lazy(() => import("./pages/play/FireworksPage"));
const BakeryPage = lazy(() => import("./pages/play/BakeryPage"));

const playFallback = <div className="min-h-screen bg-[#f6efe4]" aria-hidden="true" />;

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogPostPage />} />
            <Route path="/prompts/:slug" element={<ProjectPromptPage />} />
            <Route
              path="/cyberpunk-bookmarks.html"
              element={
                <Suspense
                  fallback={
                    <div className="min-h-screen bg-[#02020a]" aria-hidden="true" />
                  }
                >
                  <CyberpunkBookmarksPage />
                </Suspense>
              }
            />
            <Route
              path="/skill-plaza"
              element={
                <Suspense fallback={<div className="min-h-screen bg-slate-50" aria-hidden="true" />}>
                  <SkillPlazaPage />
                </Suspense>
              }
            />
            <Route path="/play" element={<Suspense fallback={playFallback}><PlayHubPage /></Suspense>} />
            <Route path="/play/faraway" element={<Suspense fallback={playFallback}><FarawayPage /></Suspense>} />
            <Route path="/play/doodle" element={<Suspense fallback={playFallback}><DoodlePage /></Suspense>} />
            <Route path="/play/accord" element={<Suspense fallback={playFallback}><AccordPage /></Suspense>} />
            <Route path="/play/receipt" element={<Suspense fallback={playFallback}><ReceiptPage /></Suspense>} />
            <Route path="/play/pass" element={<Suspense fallback={playFallback}><PassPage /></Suspense>} />
            <Route path="/play/kiri" element={<Suspense fallback={playFallback}><KiriPage /></Suspense>} />
            <Route path="/play/fireworks" element={<Suspense fallback={playFallback}><FireworksPage /></Suspense>} />
            <Route path="/play/bakery" element={<Suspense fallback={playFallback}><BakeryPage /></Suspense>} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
