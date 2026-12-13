import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "@fontsource/anton/400.css"; // display headings
import "@fontsource/archivo/400.css"; // body text
import "@fontsource/archivo/600.css";
import "@fontsource/ibm-plex-mono/400.css"; // dates, prices, codes
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
