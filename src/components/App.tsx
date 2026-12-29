import { useEffect, useLayoutEffect } from "react";
import { Route, Routes, useLocation, useNavigationType } from "react-router-dom";

import Navigation from "./Navigation";
import Footer from "./Footer";
import MemberItem from "./About/MemberItem";
import NotFound from "./404NotFound";
import "../sass/App.scss";
import Home from "./Home/Home";
import About from "./About/About";
import Experience from "./Experience/ExperienceContainer";
import Services from "./Services/Services";
import { findPage, NOT_FOUND } from "../pages";

/** A link opens a page at its top. The browser handles its Back button itself. */
function useScrollToTop() {
  const { key } = useLocation();
  const navigationType = useNavigationType();
  useLayoutEffect(() => {
    if (navigationType !== "POP") window.scrollTo({ top: 0, behavior: "instant" });
  }, [key, navigationType]);
}

/** Published files already have this for the first page, but not for the next ones. */
function usePageInfo() {
  const { pathname } = useLocation();
  useEffect(() => {
    const { title, description } = findPage(pathname) ?? NOT_FOUND;
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [pathname]);
}

export default function App() {
  useScrollToTop();
  usePageInfo();

  return (
    <div className="App">
      <Navigation />
      <main className="app-container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/members/:memberName" element={<MemberItem />} />
          <Route path="/experience" element={<Experience />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
