import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import FeatureViewer from "./FeatureViewer";
import "./globals.css";

const isDesignSystem = window.location.hash === "#design-system";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {isDesignSystem ? <App /> : <FeatureViewer />}
  </StrictMode>
);
