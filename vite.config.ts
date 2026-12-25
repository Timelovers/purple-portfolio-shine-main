import fs from "node:fs";
import path from "path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import { componentTagger } from "lovable-tagger";

/** Keep `dist/cyberpunk-bookmarks.html` for direct static URLs / CDN mirrors. */
function copyCyberpunkBookmarksPlugin(): Plugin {
  return {
    name: "copy-cyberpunk-bookmarks",
    closeBundle() {
      const src = path.resolve(__dirname, "src/assets/cyberpunk-bookmarks.html");
      const dest = path.resolve(__dirname, "dist/cyberpunk-bookmarks.html");
      if (fs.existsSync(src)) {
        fs.copyFileSync(src, dest);
      }
    },
  };
}

/** Fail the build if a plaintext resume PDF would be published. */
function forbidPlaintextResumePlugin(): Plugin {
  const blocked = ["public/resume.pdf", "dist/resume.pdf"];
  const assertNoPlaintextResume = () => {
    for (const relative of blocked) {
      const target = path.resolve(__dirname, relative);
      if (fs.existsSync(target)) {
        throw new Error(
          `Plaintext resume must not be published: ${relative}. Encrypt it with npm run encrypt-resume.`,
        );
      }
    }
  };

  return {
    name: "forbid-plaintext-resume",
    buildStart: assertNoPlaintextResume,
    closeBundle: assertNoPlaintextResume,
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    copyCyberpunkBookmarksPlugin(),
    forbidPlaintextResumePlugin(),
    mode === "development" && componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
