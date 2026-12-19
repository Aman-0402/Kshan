import { createRoot } from "react-dom/client";
import App from "./App";
import Loader from "./Loader";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <>
    <App />
    <Loader />
  </>,
);
