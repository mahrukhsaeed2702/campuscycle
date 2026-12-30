import "@fontsource-variable/overpass";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App.jsx";
import "./styles.css";

// HashRouter puts the page name after a # in the address, so refreshing a page
// works on a static host without any extra settings.
createRoot(document.getElementById("root")).render(
  <HashRouter>
    <App />
  </HashRouter>,
);
