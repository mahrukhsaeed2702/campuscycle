import { Navigate, NavLink, Route, Routes } from "react-router-dom";
import ServerGate from "./components/ServerGate.jsx";
import About from "./pages/About.jsx";
import Assistant from "./pages/Assistant.jsx";
import Explore from "./pages/Explore.jsx";
import Findings from "./pages/Findings.jsx";
import Overview from "./pages/Overview.jsx";
import Predictions from "./pages/Predictions.jsx";

// To add a page: import it above and add one line here.
// The first page in the list is the home page.
const PAGES = [
  { path: "/overview", name: "Overview", element: <Overview /> },
  { path: "/explore", name: "Explore", element: <Explore /> },
  { path: "/findings", name: "Findings", element: <Findings /> },
  { path: "/predictions", name: "Predictions", element: <Predictions /> },
  { path: "/assistant", name: "Assistant", element: <Assistant /> },
  { path: "/about", name: "About", element: <About /> },
];

export default function App() {
  return (
    <>
      <header className="lane">
        <div className="lane-inner">
          <span className="brand">CampusCycle</span>
          <nav aria-label="Pages">
            {PAGES.map((page) => (
              <NavLink key={page.path} to={page.path}>{page.name}</NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main>
        <ServerGate>
          <Routes>
            {PAGES.map((page) => (
              <Route key={page.path} path={page.path} element={page.element} />
            ))}
            <Route path="*" element={<Navigate to={PAGES[0].path} replace />} />
          </Routes>
        </ServerGate>
      </main>
    </>
  );
}
