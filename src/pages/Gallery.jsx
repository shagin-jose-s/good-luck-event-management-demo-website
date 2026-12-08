import React, { useEffect, useMemo, useState } from "react";
import { X, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import {
  getGalleryImages,
  getGalleryImageUrl,
} from "../services/galleryApi";
import "./Gallery.css";

// ==========================================
// CATEGORY CONFIGURATION
// ==========================================

const categories = [
  { id: "all", label: "All" },
  { id: "wedding-decor", label: "Wedding Decor" },
  { id: "birthday-parties", label: "Birthday Parties" },
  { id: "baby-showers", label: "Baby Showers" },
  { id: "muhurtham-mandapam", label: "Muhurtham Mandapam" },
  { id: "company-events", label: "Company Events" },
  { id: "grand-entrances", label: "Grand Entrances" },
];

// ==========================================
// FORMAT IMAGE TITLE
// ==========================================

const formatTitle = (filename) => {
  if (!filename) return "Event Gallery";

  return filename
    .replace(/\.[^/.]+$/, "")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

// ==========================================
// GET CATEGORY LABEL
// ==========================================

const getCategoryLabel = (categoryId) => {
  return (
    categories.find((category) => category.id === categoryId)?.label ||
    categoryId
  );
};

// ==========================================
// GALLERY COMPONENT
// ==========================================

const Gallery = () => {
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedImage, setSelectedImage] = useState(null);

  const [galleryImages, setGalleryImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ========================================
  // FETCH GALLERY IMAGES FROM BACKEND
  // ========================================

  useEffect(() => {
    let isMounted = true;

    const fetchGalleryImages = async () => {
      try {
        setLoading(true);
        setError("");

        const images = await getGalleryImages();

        if (!isMounted) return;

        const formattedImages = images
          .map((item) => ({
            id: item.id,
            image: getGalleryImageUrl(item.image_url),
            category: item.category_slug,
            title: formatTitle(item.original_name),
          }))
          .filter(
            (item) =>
              item.image &&
              categories.some(
                (category) => category.id === item.category
              )
          );

        setGalleryImages(formattedImages);
      } catch (err) {
        console.error("Gallery loading error:", err);

        if (isMounted) {
          setError(
            "Unable to load gallery images. Please try again later."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchGalleryImages();

    return () => {
      isMounted = false;
    };
  }, []);

  // ========================================
  // FILTER GALLERY IMAGES
  // ========================================

  const filteredImages = useMemo(() => {
    if (activeCategory === "all") {
      return galleryImages;
    }

    return galleryImages.filter(
      (image) => image.category === activeCategory
    );
  }, [activeCategory, galleryImages]);

  // ========================================
  // LIGHTBOX FUNCTIONS
  // ========================================

  const openLightbox = (image) => {
    setSelectedImage(image);
  };

  const closeLightbox = () => {
    setSelectedImage(null);
  };

  const showNext = () => {
    if (!selectedImage || filteredImages.length <= 1) return;

    const currentIndex = filteredImages.findIndex(
      (image) => image.id === selectedImage.id
    );

    if (currentIndex === -1) return;

    const nextIndex = (currentIndex + 1) % filteredImages.length;

    setSelectedImage(filteredImages[nextIndex]);
  };

  const showPrevious = () => {
    if (!selectedImage || filteredImages.length <= 1) return;

    const currentIndex = filteredImages.findIndex(
      (image) => image.id === selectedImage.id
    );

    if (currentIndex === -1) return;

    const previousIndex =
      (currentIndex - 1 + filteredImages.length) %
      filteredImages.length;

    setSelectedImage(filteredImages[previousIndex]);
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <main className="gallery-page">

      {/* GALLERY HEADER */}

      <section className="gallery-header">
        <span className="gallery-eyebrow">
          <span></span>
          OUR GALLERY
          <span></span>
        </span>

        <h1>Gallery</h1>

        <p>
          A glimpse of our beautifully crafted events.
        </p>
      </section>

      {/* CATEGORY FILTER */}

      <section className="gallery-filter-section">
        <div className="gallery-filters">
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={
                activeCategory === category.id ? "active" : ""
              }
              onClick={() => {
                setActiveCategory(category.id);
                setSelectedImage(null);
              }}
            >
              {category.label}
            </button>
          ))}
        </div>
      </section>

      {/* GALLERY CONTENT */}

      <section className="gallery-content">

        {/* LOADING */}

        {loading && (
          <div className="gallery-empty">
            <h3>Loading Gallery...</h3>
            <p>Please wait while we load our event images.</p>
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="gallery-empty">
            <h3>Gallery Unavailable</h3>
            <p>{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="gallery-cta-button"
            >
              Try Again
            </button>
          </div>
        )}

        {/* GALLERY IMAGES */}

        {!loading && !error && filteredImages.length > 0 && (
          <div className="gallery-masonry">
            {filteredImages.map((item) => (
              <article
                className="gallery-item"
                key={item.id}
                onClick={() => openLightbox(item)}
              >
                <img
                  src={item.image}
                  alt={`${item.title} - ${getCategoryLabel(item.category)}`}
                  loading="lazy"
                />

                <div className="gallery-item-overlay">
                  <div>
                    <span>
                      {getCategoryLabel(item.category)}
                    </span>

                    <h3>{item.title}</h3>
                  </div>

                  <button
                    type="button"
                    aria-label="View image"
                    onClick={(event) => {
                      event.stopPropagation();
                      openLightbox(item);
                    }}
                  >
                    <Maximize2 size={19} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* EMPTY GALLERY */}

        {!loading && !error && filteredImages.length === 0 && (
          <div className="gallery-empty">
            <h3>No images available</h3>

            <p>
              There are currently no images in this category.
              Please check back later.
            </p>
          </div>
        )}

      </section>

      {/* LIGHTBOX */}

      {selectedImage && (
        <div
          className="gallery-lightbox"
          onClick={closeLightbox}
        >
          <button
            type="button"
            className="lightbox-close"
            onClick={closeLightbox}
            aria-label="Close image"
          >
            <X size={25} />
          </button>

          <button
            type="button"
            className="lightbox-navigation lightbox-prev"
            onClick={(event) => {
              event.stopPropagation();
              showPrevious();
            }}
            aria-label="Previous image"
            disabled={filteredImages.length <= 1}
          >
            <ChevronLeft size={30} />
          </button>

          <div
            className="lightbox-image-container"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={selectedImage.image}
              alt={selectedImage.title}
            />

            <div className="lightbox-caption">
              <span>
                {getCategoryLabel(selectedImage.category)}
              </span>

              <h3>{selectedImage.title}</h3>
            </div>
          </div>

          <button
            type="button"
            className="lightbox-navigation lightbox-next"
            onClick={(event) => {
              event.stopPropagation();
              showNext();
            }}
            aria-label="Next image"
            disabled={filteredImages.length <= 1}
          >
            <ChevronRight size={30} />
          </button>
        </div>
      )}

    </main>
  );
};

export default Gallery;