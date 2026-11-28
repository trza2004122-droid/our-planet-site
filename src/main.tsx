import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { MotionConfig } from "framer-motion";

import "@fontsource-variable/bodoni-moda/opsz.css";
import "@fontsource-variable/bodoni-moda/opsz-italic.css";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/amiri/400.css";
import "./styles/index.css";

import App from "./App";
import { AppStateProvider } from "./context/AppState";
import { wordmarkSrc } from "./lib/asset";

if ("scrollRestoration" in history) history.scrollRestoration = "manual";
document.documentElement.style.setProperty("--wordmark-url", `url("${wordmarkSrc}")`);

// "/" on Vercel, "/our-planet-site" on GitHub Pages
const basename = import.meta.env.BASE_URL.replace(/\/+$/, "") || "/";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter basename={basename}>
      <MotionConfig reducedMotion="user">
        <AppStateProvider>
          <App />
        </AppStateProvider>
      </MotionConfig>
    </BrowserRouter>
  </StrictMode>,
);
