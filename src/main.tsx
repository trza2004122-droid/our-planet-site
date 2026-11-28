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

if ("scrollRestoration" in history) history.scrollRestoration = "manual";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <AppStateProvider>
          <App />
        </AppStateProvider>
      </MotionConfig>
    </BrowserRouter>
  </StrictMode>,
);
