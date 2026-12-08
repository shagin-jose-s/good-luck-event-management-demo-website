import React from "react";
import {
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/Navbar";
import IntroScreen from "./components/IntroScreen";
import ScrollToTop from "./components/ScrollToTop";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import About from "./pages/About";
import Events from "./pages/Events";
import EventDetails from "./pages/EventDetails";
import DecorRental from "./pages/DecorRental";
import Gallery from "./pages/Gallery";
import Blog from "./pages/Blog";
import BlogDetails from "./pages/BlogDetails";
import Contact from "./pages/Contact";
import Cart from "./pages/Cart";

import "./App.css";

// ==========================================
// NOT FOUND PAGE
// ==========================================

const NotFound = () => {
  return (
    <main className="not-found-page">
      <div className="not-found-content">
        <span className="not-found-code">404</span>

        <h1>Page Not Found</h1>

        <p>
          Sorry, the page you're looking for
          doesn't exist or may have been moved.
        </p>

        <a href="/" className="not-found-button">
          Back to Home
        </a>
      </div>
    </main>
  );
};

// ==========================================
// MAIN APP
// ==========================================

function App() {
  const location = useLocation();

  const currentPath = location.pathname.replace(/\/+$/, "") || "/";

  // Hide footer only on Cart page
  const hideFooter = currentPath === "/cart";

  return (
    <>
      <ScrollToTop />

      <IntroScreen />

      <Navbar />

      <Routes>
        {/* HOME */}
        <Route path="/" element={<Home />} />

        {/* ABOUT */}
        <Route path="/about" element={<About />} />

        {/* EVENTS */}
        <Route path="/events" element={<Events />} />

        <Route
          path="/events/:eventSlug"
          element={<EventDetails />}
        />

        {/* DECOR & RENTAL */}
        <Route
          path="/decor-rental"
          element={<DecorRental />}
        />

        {/* GALLERY */}
        <Route path="/gallery" element={<Gallery />} />

        {/* BLOG */}
        <Route path="/blog" element={<Blog />} />

        <Route
          path="/blog/:id"
          element={<BlogDetails />}
        />

        {/* CONTACT */}
        <Route path="/contact" element={<Contact />} />

        {/* CART */}
        <Route path="/cart" element={<Cart />} />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>

      {!hideFooter && <Footer />}
    </>
  );
}

export default App;