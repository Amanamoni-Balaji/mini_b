import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Application entry point with strict mode and providers setup inside App
createRoot(document.getElementById("root")!).render(<App />);
