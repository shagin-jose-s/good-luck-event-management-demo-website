import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  ArrowRight,
  ArrowLeft,
  MessageCircle,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import eventDetails from "../data/eventData";
import "./EventDetails.css";

const IMAGES_PER_PAGE = 50;

const EventDetails = () => {
  const { eventSlug } = useParams();

  const event = eventDetails[eventSlug];

  const [currentPage, setCurrentPage] = useState(1);

  const galleryRef = useRef(null);

  // Reset pagination when category changes
  useEffect(() => {
    setCurrentPage(1);
  }, [eventSlug]);

  if (!event) {
    return (
      <main className="event-details-page">
        <div className="event-not-found">
          <h1>Event Not Found</h1>

          <p>
            The event you are looking for is unavailable.
          </p>

          <Link to="/events" className="event-details-button">
            <ArrowLeft size={17} />
            Back to Events
          </Link>
        </div>
      </main>
    );
  }

  const galleryImages = event.images || [];

  // Total pages
  const totalPages = Math.ceil(
    galleryImages.length / IMAGES_PER_PAGE
  );

  // Current page image range
  const startIndex = (currentPage - 1) * IMAGES_PER_PAGE;
  const endIndex = startIndex + IMAGES_PER_PAGE;

  // Images for current page
  const currentImages = galleryImages.slice(
    startIndex,
    endIndex
  );

  // Change page and scroll to gallery
  const changePage = (page) => {
    if (page < 1 || page > totalPages || page === currentPage) {
      return;
    }

    setCurrentPage(page);

    requestAnimationFrame(() => {
      galleryRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  // Generate compact pagination numbers
  const getPaginationNumbers = () => {
    const pages = [];

    const maxVisiblePages = 5;

    let startPage = Math.max(
      1,
      currentPage - Math.floor(maxVisiblePages / 2)
    );

    let endPage = Math.min(
      totalPages,
      startPage + maxVisiblePages - 1
    );

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(
        1,
        endPage - maxVisiblePages + 1
      );
    }

    if (startPage > 1) {
      pages.push(1);

      if (startPage > 2) {
        pages.push("...");
      }
    }

    for (let page = startPage; page <= endPage; page++) {
      pages.push(page);
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push("...");
      }

      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <main className="event-details-page">

      {/* =====================================
          HERO SECTION
      ===================================== */}

      <section className="event-details-hero">

        <div className="event-details-hero-content">

          <span className="event-details-eyebrow">
            <Sparkles size={15} />
            OUR SERVICES
          </span>

          <h1>{event.title}</h1>

          <h2>{event.subtitle}</h2>

          <p>{event.description}</p>

          <div className="event-details-actions">

            <Link
              to="/contact"
              state={{ eventType: event.title }}
              className="event-details-button"
            >
              Enquire Now
              <ArrowRight size={17} />
            </Link>

            <Link
              to="/events"
              className="event-details-back"
            >
              <ArrowLeft size={16} />
              All Events
            </Link>

          </div>

        </div>

        <div className="event-details-hero-image">

          {galleryImages.length > 0 && (
            <img
              src={galleryImages[0]}
              alt={event.title}
            />
          )}

        </div>

      </section>


      {/* =====================================
          GALLERY SECTION
      ===================================== */}

      <section
        className="event-details-gallery"
        ref={galleryRef}
      >

        <div className="event-details-section-heading">

          <span>EXPLORE OUR WORK</span>

          <h2>{event.title}</h2>

          <p>
            Thoughtfully designed setups for beautiful
            and memorable occasions.
          </p>

        </div>


        {/* IMAGE COUNT */}

        <div className="event-gallery-info">

          <span>
            Showing{" "}
            {galleryImages.length > 0 ? startIndex + 1 : 0}
            {" - "}
            {Math.min(endIndex, galleryImages.length)}
            {" of "}
            {galleryImages.length} images
          </span>

          <span>
            Page {totalPages > 0 ? currentPage : 0} of {totalPages}
          </span>

        </div>


        {/* MASONRY IMAGE GRID */}

        {currentImages.length > 0 ? (

          <div className="event-details-gallery-grid">

            {currentImages.map((image, index) => (

              <div
                className="event-details-gallery-item"
                key={`${eventSlug}-${startIndex + index}`}
              >

                <img
                  src={image}
                  alt={`${event.title} decoration ${startIndex + index + 1}`}
                  loading="lazy"
                />

              </div>

            ))}

          </div>

        ) : (

          <div className="event-gallery-empty">
            <p>No images available in this category yet.</p>
          </div>

        )}


        {/* =====================================
            PAGINATION
        ===================================== */}

        {totalPages > 1 && (

          <nav
            className="event-pagination"
            aria-label="Gallery pagination"
          >

            {/* PREVIOUS */}

            <button
              type="button"
              className="event-pagination-arrow"
              onClick={() => changePage(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
              <span>Previous</span>
            </button>


            {/* PAGE NUMBERS */}

            <div className="event-pagination-numbers">

              {getPaginationNumbers().map((page, index) => (

                page === "..." ? (

                  <span
                    key={`dots-${index}`}
                    className="event-pagination-dots"
                  >
                    ...
                  </span>

                ) : (

                  <button
                    key={page}
                    type="button"
                    className={`event-pagination-number ${
                      currentPage === page ? "active" : ""
                    }`}
                    onClick={() => changePage(page)}
                    aria-label={`Go to page ${page}`}
                    aria-current={
                      currentPage === page ? "page" : undefined
                    }
                  >
                    {page}
                  </button>

                )

              ))}

            </div>


            {/* NEXT */}

            <button
              type="button"
              className="event-pagination-arrow"
              onClick={() => changePage(currentPage + 1)}
              disabled={currentPage === totalPages}
              aria-label="Next page"
            >
              <span>Next</span>
              <ChevronRight size={18} />
            </button>

          </nav>

        )}

      </section>


      {/* =====================================
          CTA SECTION
      ===================================== */}

      <section className="event-details-cta">

        <div>

          <span>LET'S CREATE SOMETHING BEAUTIFUL</span>

          <h2>
            Planning a {event.title}?
          </h2>

          <p>
            Tell us your ideas and let us help you create
            a memorable experience.
          </p>

        </div>

        <Link
          to="/contact"
          state={{ eventType: event.title }}
          className="event-details-button"
        >
          Discuss Your Event
          <MessageCircle size={17} />
        </Link>

      </section>

    </main>
  );
};

export default EventDetails;