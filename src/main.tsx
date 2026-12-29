import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./index.css";
import "bootstrap/dist/css/bootstrap.min.css";
import { BrowserRouter as Router } from "react-router-dom";
import App from "./components/App";

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <Router basename={import.meta.env.BASE_URL}>
      <App />
    </Router>
  </StrictMode>
);
// Published files already have the content of the page. The dev server's don't.
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
