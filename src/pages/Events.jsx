import React, { useCallback, useEffect, useState } from "react";

import {
  ArrowRight,
  ArrowUpRight,
  MessageCircle,
  CalendarDays,
  Boxes,
  CalendarCheck,
  Heart,
} from "lucide-react";

import { Link } from "react-router-dom";

import {
  getEventCategories,
  getEventImages,
  getEventImageUrl,
} from "../services/eventApi";

import "./Events.css";

// ==========================================
// DEFAULT CATEGORY IMAGES
// ==========================================

import weddingDefault from "../assets/Homepage/Wedding Decor.jpg";
import birthdayDefault from "../assets/Homepage/Birthday Parties.jpg";
import babyShowerDefault from "../assets/Homepage/Baby Showers.jpg";
import muhurthamDefault from "../assets/Homepage/Muhurtham Mandapam.jpg";
import companyDefault from "../assets/Homepage/Company Events.jpg";
import grandEntranceDefault from "../assets/Homepage/Grand Entrances.jpg";

const defaultEventImages = {
  "wedding-decor": weddingDefault,
  "birthday-parties": birthdayDefault,
  "baby-showers": babyShowerDefault,
  "muhurtham-mandapam": muhurthamDefault,
  "company-events": companyDefault,
  "grand-entrances": grandEntranceDefault,
};

// ==========================================
// EVENT PROCESS
// ==========================================

const processSteps = [
  { number: "01", title: "Discuss Your Idea", icon: MessageCircle },
  { number: "02", title: "Plan & Customize", icon: CalendarDays },
  { number: "03", title: "Setup & Prepare", icon: Boxes },
  { number: "04", title: "Execute the Event", icon: CalendarCheck },
  { number: "05", title: "Deliver Memorable Moments", icon: Heart },
];

// ==========================================
// BOTANICAL DECORATION
// ==========================================

const BotanicalDecoration = ({ className = "" }) => (
  <svg
    className={`botanical-decoration ${className}`}
    viewBox="0 0 120 160"
    fill="none"
    aria-hidden="true"
  >
    <path d="M8 145C34 116 46 78 94 12" stroke="currentColor" strokeWidth="2" />
    <path d="M27 119C8 111 5 96 8 83C23 88 33 101 27 119Z" stroke="currentColor" strokeWidth="1.6" />
    <path d="M40 99C22 83 24 67 32 55C46 68 50 84 40 99Z" stroke="currentColor" strokeWidth="1.6" />
    <path d="M55 77C43 57 50 43 62 34C70 51 68 66 55 77Z" stroke="currentColor" strokeWidth="1.6" />
    <path d="M72 52C67 32 79 19 93 16C96 34 88 47 72 52Z" stroke="currentColor" strokeWidth="1.6" />
    <path d="M26 121C44 119 54 127 58 140C41 143 29 135 26 121Z" stroke="currentColor" strokeWidth="1.6" />
    <path d="M46 91C64 85 77 92 82 105C64 111 51 104 46 91Z" stroke="currentColor" strokeWidth="1.6" />
    <path d="M65 64C83 56 97 62 103 75C86 84 73 77 65 64Z" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

// ==========================================
// EVENTS COMPONENT
// ==========================================

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // LOAD BACKEND EVENTS
  // ==========================================

  const loadEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      // Fetch active categories
      const categoryResult = await getEventCategories();

      if (!categoryResult.success) {
        throw new Error(
          categoryResult.message || "Unable to load event categories."
        );
      }

      const categories = Array.isArray(categoryResult.data)
        ? categoryResult.data
        : [];

      // Fetch admin-uploaded images
      const imageResult = await getEventImages();

      if (!imageResult.success) {
        throw new Error(
          imageResult.message || "Unable to load event images."
        );
      }

      const images = Array.isArray(imageResult.data)
        ? imageResult.data
        : [];

      // Map categories with admin and default images
      const updatedEvents = categories.map((category) => {
        const categoryImages = images
          .filter(
            (image) =>
              image.category_slug === category.category_slug &&
              image.image_url
          )
          .sort(
            (a, b) =>
              new Date(b.created_at) - new Date(a.created_at)
          );

        const defaultImage =
          defaultEventImages[category.category_slug] || "";

        const adminImage =
          categoryImages.length > 0
            ? getEventImageUrl(categoryImages[0].image_url)
            : "";

        return {
          id: category.category_slug,
          title: category.category_name,
          image: adminImage || defaultImage,
          defaultImage,
        };
      });

      setEvents(updatedEvents);
    } catch (err) {
      console.error("Events loading error:", err);

      setError(
        err.message || "Unable to load events. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  // ==========================================
  // HERO IMAGE
  // ==========================================

  const weddingImage = events.find(
    (event) => event.id === "wedding-decor"
  );

  // ==========================================
  // IMAGE FALLBACK
  // ==========================================

  const handleImageError = (event, defaultImage) => {
    if (event.currentTarget.src !== defaultImage && defaultImage) {
      event.currentTarget.src = defaultImage;
    }
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <main className="events-page">

      {/* =====================================
          HERO SECTION
      ===================================== */}

      <section className="events-hero">

        <BotanicalDecoration className="hero-botanical" />

        <div className="events-hero-content">

          <span className="events-eyebrow">
            OUR EVENTS
          </span>

          <h1>
            Tailored Celebrations
            <br />
            for Every Occasion
          </h1>

          <p>
            From intimate gatherings to grand celebrations,
            we plan and execute events that create lasting memories.
          </p>

          <div className="events-hero-actions">

            <Link
              to="/contact"
              className="events-primary-button"
            >
              Get a Quote
              <ArrowRight size={17} />
            </Link>

            <a
              href="#event-categories"
              className="events-secondary-button"
            >
              Explore Events
            </a>

          </div>

        </div>

        <div className="events-hero-image">

          {loading ? (
            <div className="event-image-placeholder" />
          ) : (
            <img
              src={
                weddingImage?.image ||
                defaultEventImages["wedding-decor"]
              }
              alt="Wedding decoration"
              onError={(e) =>
                handleImageError(
                  e,
                  defaultEventImages["wedding-decor"]
                )
              }
            />
          )}

        </div>

      </section>

      {/* =====================================
          EVENT CATEGORIES
      ===================================== */}

      <section
        className="events-categories"
        id="event-categories"
      >

        <BotanicalDecoration className="categories-botanical-left" />

        <BotanicalDecoration className="categories-botanical-right" />

        <div className="events-section-heading">

          <div className="heading-decoration"></div>

          <h2>Our Event Categories</h2>

          <div className="heading-decoration"></div>

          <p>
            Choose your occasion and let us bring it to life.
          </p>

        </div>

        {/* LOADING */}

        {loading && (
          <p className="events-loading">
            Loading events...
          </p>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="events-error">

            <p>{error}</p>

            <button
              type="button"
              onClick={loadEvents}
            >
              Try Again
            </button>

          </div>
        )}

        {/* EMPTY CATEGORIES */}

        {!loading && !error && events.length === 0 && (
          <p className="events-loading">
            No event categories available.
          </p>
        )}

        {/* CATEGORY CARDS */}

        {!loading && !error && events.length > 0 && (

          <div className="event-categories-grid">

            {events.map((event) => (

              <article
                className="event-category-card"
                key={event.id}
              >

                <img
                  src={event.image || event.defaultImage}
                  alt={event.title}
                  loading="lazy"
                  onError={(e) =>
                    handleImageError(e, event.defaultImage)
                  }
                />

                <div className="event-category-overlay"></div>

                <div className="event-category-content">

                  <h3>{event.title}</h3>

                  <Link
                    to={`/events/${event.id}`}
                    className="event-category-arrow"
                    aria-label={`Explore ${event.title}`}
                  >
                    <ArrowUpRight size={19} />
                  </Link>

                </div>

              </article>

            ))}

          </div>

        )}

      </section>

      {/* =====================================
          EVENT PROCESS
      ===================================== */}

      <section className="events-process">

        <div className="events-section-heading process-heading">

          <div className="heading-decoration"></div>

          <h2>Our Event Process</h2>

          <div className="heading-decoration"></div>

        </div>

        <div className="process-timeline">

          {processSteps.map((step, index) => {

            const StepIcon = step.icon;

            return (
              <React.Fragment key={step.number}>

                <div className="process-item">

                  <div className="process-icon">
                    <StepIcon
                      size={37}
                      strokeWidth={1.7}
                    />
                  </div>

                  <h3>{step.title}</h3>

                </div>

                {index !== processSteps.length - 1 && (
                  <div className="process-arrow">
                    <ArrowRight size={20} />
                  </div>
                )}

              </React.Fragment>
            );
          })}

        </div>

      </section>

    </main>
  );
};

export default Events;
