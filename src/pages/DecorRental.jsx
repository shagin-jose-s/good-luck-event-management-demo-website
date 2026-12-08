import React, { useState, useEffect, useCallback } from "react";

import {
  ArrowRight,
  ArrowUpRight,
  X,
  ShoppingBag,
  Eye,
  Check,
  Heart,
  MessageCircle,
  PackageCheck,
  RefreshCw,
} from "lucide-react";

import { Link } from "react-router-dom";

import {
  getDecorRentalProducts,
  getDecorRentalImageUrl,
} from "../services/decorRentalApi";

import { categories } from "../data/decor-rental";

import "./DecorRental.css";

// ==========================================
// CONSTANTS
// ==========================================

const CART_STORAGE_KEY = "goodluck_cart";
const FAVORITES_STORAGE_KEY = "goodluck_decor_favorites";

// ==========================================
// LOCAL STORAGE HELPERS
// ==========================================

const getCartItems = () => {
  try {
    const cart = JSON.parse(
      localStorage.getItem(CART_STORAGE_KEY) || "[]"
    );

    return Array.isArray(cart) ? cart : [];
  } catch {
    return [];
  }
};

const getSavedFavorites = () => {
  try {
    const favorites = JSON.parse(
      localStorage.getItem(FAVORITES_STORAGE_KEY) || "[]"
    );

    return Array.isArray(favorites) ? favorites : [];
  } catch {
    return [];
  }
};

const getCartProductIds = () => {
  return getCartItems().map((item) => item.id);
};

// ==========================================
// IMAGE COMPONENT
// ==========================================

const ProductImage = ({
  src,
  alt,
  className = "",
  loading = "lazy",
}) => {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [src]);

  if (!src || imageError) {
    return (
      <div className={`product-image-placeholder ${className}`}>
        <PackageCheck size={35} />
        <span>Image unavailable</span>
      </div>
    );
  }

  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading={loading}
      onError={() => setImageError(true)}
    />
  );
};

// ==========================================
// PRICE HELPER
// ==========================================

const isRentalProduct = (type) => {
  return String(type || "").toLowerCase() === "rental";
};

const formatPrice = (price) => {
  return Number(price || 0).toLocaleString("en-IN");
};

// ==========================================
// MAIN COMPONENT
// ==========================================

const DecorRental = () => {
  const [activeCategory, setActiveCategory] =
    useState("All Items");

  const [products, setProducts] = useState([]);

  const [selectedProduct, setSelectedProduct] =
    useState(null);

  const [favorites, setFavorites] = useState(getSavedFavorites);

  const [cartProductIds, setCartProductIds] =
    useState(getCartProductIds);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [retryCount, setRetryCount] = useState(0);

  // ==========================================
  // FETCH PRODUCTS
  // ==========================================

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getDecorRentalProducts();

      const formattedProducts = (
        Array.isArray(result) ? result : []
      ).map((product) => ({
        id: product.id,
        name: product.name,
        price: Number(product.price || 0),
        type: product.type || "Rental",
        description: product.description || "",
        dimensions: product.dimensions || "",
        includes: product.includes || "",
        badge: product.badge || "",
        category: product.category_name || "",
        categorySlug: product.category_slug || "",
        image: getDecorRentalImageUrl(product.image_url),
      }));

      setProducts(formattedProducts);
    } catch (err) {
      console.error("Decor & Rental loading error:", err);

      setError(
        err.message ||
          "Something went wrong while loading products."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts, retryCount]);

  // ==========================================
  // CART SYNCHRONIZATION
  // ==========================================

  useEffect(() => {
    const syncCart = () => {
      setCartProductIds(getCartProductIds());
    };

    window.addEventListener("cartUpdated", syncCart);
    window.addEventListener("storage", syncCart);

    return () => {
      window.removeEventListener("cartUpdated", syncCart);
      window.removeEventListener("storage", syncCart);
    };
  }, []);

  // ==========================================
  // FAVORITES PERSISTENCE
  // ==========================================

  useEffect(() => {
    localStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify(favorites)
    );
  }, [favorites]);

  // ==========================================
  // FILTER PRODUCTS
  // ==========================================

  const filteredProducts =
    activeCategory === "All Items"
      ? products
      : products.filter(
          (product) => product.category === activeCategory
        );

  // ==========================================
  // ADD TO CART
  // ==========================================

  const addToCart = (product) => {
    const existingCart = getCartItems();

    const existingItem = existingCart.find(
      (item) => String(item.id) === String(product.id)
    );

    let updatedCart;

    if (existingItem) {
      updatedCart = existingCart.map((item) =>
        String(item.id) === String(product.id)
          ? {
              ...item,
              quantity: (Number(item.quantity) || 1) + 1,
            }
          : item
      );
    } else {
      updatedCart = [
        ...existingCart,
        {
          ...product,
          quantity: 1,
          rentalDays: 1,
        },
      ];
    }

    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify(updatedCart)
    );

    setCartProductIds(
      updatedCart.map((item) => item.id)
    );

    window.dispatchEvent(new Event("cartUpdated"));
  };

  // ==========================================
  // FAVORITES
  // ==========================================

  const toggleFavorite = (id) => {
    setFavorites((previous) => {
      const alreadyFavorite = previous.some(
        (item) => String(item) === String(id)
      );

      return alreadyFavorite
        ? previous.filter(
            (item) => String(item) !== String(id)
          )
        : [...previous, id];
    });
  };

  // ==========================================
  // CATEGORY CHANGE
  // ==========================================

  const handleCategoryChange = (categoryName) => {
    setActiveCategory(categoryName);

    document
      .getElementById("decor-products")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  };

  // ==========================================
  // PRODUCT PREVIEW
  // ==========================================

  const openPreview = (product) => {
    setSelectedProduct(product);
  };

  const closePreview = () => {
    setSelectedProduct(null);
  };

  // ==========================================
  // MODAL KEYBOARD & SCROLL CONTROL
  // ==========================================

  useEffect(() => {
    if (!selectedProduct) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closePreview();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [selectedProduct]);

  // ==========================================
  // RETRY
  // ==========================================

  const retryLoading = () => {
    setRetryCount((previous) => previous + 1);
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <main className="decor-page">

      {/* ======================================
          HERO SECTION
      ====================================== */}

      <section className="decor-hero">

        <div className="decor-hero-content">

          <span className="section-eyebrow">
            DÉCOR & RENTAL
          </span>

          <h1>
            Event Décor &
            <br />
            <span>Rental Essentials</span>
          </h1>

          <p>
            Premium décor materials and event essentials
            available for rent to make your celebrations
            truly special.
          </p>

          <div className="decor-hero-actions">

            <a
              href="#decor-categories"
              className="decor-primary-button"
            >
              Browse Categories
              <ArrowRight size={17} />
            </a>

            <Link
              to="/contact"
              className="decor-secondary-button"
            >
              Enquiry Now
            </Link>

          </div>

        </div>

        <div className="decor-hero-image">

          <img
            src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1600&q=90"
            alt="Elegant wedding event decoration"
          />

        </div>

      </section>

      {/* ======================================
          CATEGORY SECTION
      ====================================== */}

      <section
        className="decor-category-section"
        id="decor-categories"
      >

        <div className="decor-section-heading">

          <span className="heading-line"></span>

          <h2>Browse by Category</h2>

          <span className="heading-line"></span>

        </div>

        <div className="decor-category-list">

          <button
            type="button"
            className={`decor-category-item ${
              activeCategory === "All Items" ? "active" : ""
            }`}
            onClick={() =>
              handleCategoryChange("All Items")
            }
          >
            <ShoppingBag size={25} strokeWidth={1.7} />

            <span>All Items</span>
          </button>

          {categories
            .filter(
              (category) => category.name !== "All Items"
            )
            .map((category) => {
              const Icon = category.icon;

              return (
                <button
                  type="button"
                  key={category.name}
                  className={`decor-category-item ${
                    activeCategory === category.name
                      ? "active"
                      : ""
                  }`}
                  onClick={() =>
                    handleCategoryChange(category.name)
                  }
                >
                  <Icon
                    size={25}
                    strokeWidth={1.7}
                  />

                  <span>{category.name}</span>
                </button>
              );
            })}

        </div>

      </section>

      {/* ======================================
          PRODUCT COLLECTION
      ====================================== */}

      <section
        className="decor-collection"
        id="decor-products"
      >

        <div className="decor-collection-heading">

          <div className="decor-section-heading">

            <span className="heading-line"></span>

            <h2>Our Décor & Rental Collection</h2>

            <span className="heading-line"></span>

          </div>

          <p>
            Explore our collection of premium event
            materials for every occasion.
          </p>

        </div>

        {/* TOOLBAR */}

        <div className="decor-collection-toolbar">

          <span>
            Showing{" "}
            <strong>{filteredProducts.length}</strong>{" "}
            items
          </span>

          <Link
            to="/cart"
            className="decor-cart-link"
          >
            <ShoppingBag size={18} />

            View Cart

            <ArrowUpRight size={16} />
          </Link>

        </div>

        {/* LOADING STATE */}

        {loading && (

          <div className="no-products">

            <PackageCheck size={35} />

            <h3>Loading Products...</h3>

            <p>
              Please wait while we load our collection.
            </p>

          </div>

        )}

        {/* ERROR STATE */}

        {!loading && error && (

          <div className="no-products">

            <PackageCheck size={35} />

            <h3>Unable to Load Products</h3>

            <p>{error}</p>

            <button
              type="button"
              onClick={retryLoading}
            >
              <RefreshCw size={16} />
              Try Again
            </button>

          </div>

        )}

        {/* PRODUCT GRID */}

        {!loading &&
          !error &&
          filteredProducts.length > 0 && (

            <div className="decor-product-grid">

              {filteredProducts.map((product) => {

                const isAdded = cartProductIds.some(
                  (id) =>
                    String(id) === String(product.id)
                );

                const isFavorite = favorites.some(
                  (id) =>
                    String(id) === String(product.id)
                );

                const rental = isRentalProduct(
                  product.type
                );

                return (
                  <article
                    className="decor-product-card"
                    key={product.id}
                  >

                    {/* PRODUCT IMAGE */}

                    <div className="decor-product-image">

                      <ProductImage
                        src={product.image}
                        alt={product.name}
                      />

                      {product.badge && (
                        <span className="product-badge">
                          {product.badge}
                        </span>
                      )}

                      <span className="product-type">
                        {product.type}
                      </span>

                      {/* FAVORITE */}

                      <button
                        type="button"
                        className={`product-favorite ${
                          isFavorite ? "liked" : ""
                        }`}
                        onClick={() =>
                          toggleFavorite(product.id)
                        }
                        aria-label={
                          isFavorite
                            ? "Remove from wishlist"
                            : "Add to wishlist"
                        }
                        aria-pressed={isFavorite}
                      >
                        <Heart
                          size={19}
                          fill={
                            isFavorite
                              ? "currentColor"
                              : "none"
                          }
                        />
                      </button>

                      {/* PREVIEW */}

                      <button
                        type="button"
                        className="product-preview-icon"
                        onClick={() =>
                          openPreview(product)
                        }
                        aria-label={`Preview ${product.name}`}
                      >
                        <Eye size={19} />
                      </button>

                    </div>

                    {/* PRODUCT INFORMATION */}

                    <div className="decor-product-info">

                      <span className="product-category">
                        {product.category}
                      </span>

                      <h3>{product.name}</h3>

                      <div className="product-price">

                        <div>

                          <strong>
                            ₹{formatPrice(product.price)}
                          </strong>

                          {rental && (
                            <small>/ day</small>
                          )}

                        </div>

                      </div>

                      {/* PRODUCT BUTTONS */}

                      <div className="product-buttons">

                        <button
                          type="button"
                          className="preview-button"
                          onClick={() =>
                            openPreview(product)
                          }
                        >
                          <Eye size={15} />
                          Preview
                        </button>

                        <button
                          type="button"
                          className={`add-cart-button ${
                            isAdded ? "product-added" : ""
                          }`}
                          onClick={() =>
                            addToCart(product)
                          }
                        >
                          {isAdded ? (
                            <>
                              <Check size={16} />
                              Added to Cart
                            </>
                          ) : (
                            <>
                              <ShoppingBag size={15} />
                              Add to Cart
                            </>
                          )}
                        </button>

                      </div>

                    </div>

                  </article>
                );
              })}

            </div>

          )}

        {/* EMPTY STATE */}

        {!loading &&
          !error &&
          filteredProducts.length === 0 && (

            <div className="no-products">

              <ShoppingBag size={35} />

              <h3>
                {activeCategory === "All Items"
                  ? "No Products Available"
                  : "Coming Soon"}
              </h3>

              <p>
                {activeCategory === "All Items"
                  ? "Our collection will be updated soon."
                  : "Products for this category will be available soon."}
              </p>

              {activeCategory !== "All Items" && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveCategory("All Items")
                  }
                >
                  View All Items
                </button>
              )}

            </div>

          )}

      </section>

      {/* ======================================
          HOW IT WORKS
      ====================================== */}

      <section className="decor-how-section">

        <div className="decor-section-heading">

          <span className="heading-line"></span>

          <h2>How Our Rental Works</h2>

          <span className="heading-line"></span>

        </div>

        <p className="decor-how-subtitle">
          A simple way to find and book the perfect
          event essentials.
        </p>

        <div className="decor-how-grid">

          <div className="decor-how-card">

            <div className="decor-how-icon">
              <ShoppingBag size={27} />
            </div>

            <span>01</span>

            <h3>Browse & Select</h3>

            <p>
              Explore our collection and choose the items
              that suit your event.
            </p>

          </div>

          <div className="decor-how-card">

            <div className="decor-how-icon">
              <ShoppingBag size={27} />
            </div>

            <span>02</span>

            <h3>Add to Cart</h3>

            <p>
              Add your preferred décor materials and review
              your selections.
            </p>

          </div>

          <div className="decor-how-card">

            <div className="decor-how-icon">
              <MessageCircle size={27} />
            </div>

            <span>03</span>

            <h3>Send Enquiry</h3>

            <p>
              Share your selected items through WhatsApp
              to discuss your booking.
            </p>

          </div>

          <div className="decor-how-card">

            <div className="decor-how-icon">
              <PackageCheck size={27} />
            </div>

            <span>04</span>

            <h3>Confirm & Celebrate</h3>

            <p>
              Finalise the arrangements and get ready
              for your special occasion.
            </p>

          </div>

        </div>

      </section>

      {/* ======================================
          BOTTOM CTA
      ====================================== */}

      <section className="decor-bottom-cta">

        <div className="decor-cta-content">

          <span className="section-eyebrow">
            MAKE IT MEMORABLE
          </span>

          <h2>
            Let's Make Your
            <br />
            <span>Event Beautiful.</span>
          </h2>

          <p>
            Find the perfect décor pieces and bring
            your celebration vision to life.
          </p>

          <Link
            to="/contact"
            className="decor-primary-button"
          >
            Plan Your Event

            <ArrowUpRight size={18} />
          </Link>

        </div>

        <div className="decor-cta-image">

          <img
            src="https://images.unsplash.com/photo-1478146896981-b80fe463b330?auto=format&fit=crop&w=1000&q=85"
            alt="Beautifully decorated event table"
            loading="lazy"
          />

        </div>

      </section>

      {/* ======================================
          PRODUCT PREVIEW MODAL
      ====================================== */}

      {selectedProduct && (

        <div
          className="product-modal-backdrop"
          onClick={closePreview}
          role="presentation"
        >

          <div
            className="product-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
            role="dialog"
            aria-modal="true"
            aria-labelledby="decor-modal-title"
          >

            {/* CLOSE BUTTON */}

            <button
              type="button"
              className="modal-close"
              onClick={closePreview}
              aria-label="Close preview"
            >
              <X size={21} />
            </button>

            {/* MODAL IMAGE */}

            <div className="modal-image">

              <ProductImage
                src={selectedProduct.image}
                alt={selectedProduct.name}
              />

            </div>

            {/* MODAL CONTENT */}

            <div className="modal-content">

              <span className="section-eyebrow">
                {selectedProduct.category}
              </span>

              <h2 id="decor-modal-title">
                {selectedProduct.name}
              </h2>

              <p className="modal-description">
                {selectedProduct.description ||
                  "Contact us for more information about this product."}
              </p>

              <div className="modal-detail">

                <span>Type</span>

                <strong>
                  {selectedProduct.type}
                </strong>

              </div>

              <div className="modal-detail">

                <span>Category</span>

                <strong>
                  {selectedProduct.category}
                </strong>

              </div>

              <div className="modal-detail">

                <span>Dimensions</span>

                <strong>
                  {selectedProduct.dimensions ||
                    "Not specified"}
                </strong>

              </div>

              <div className="modal-detail">

                <span>Includes</span>

                <strong>
                  {selectedProduct.includes ||
                    "Not specified"}
                </strong>

              </div>

              {/* PRICE */}

              <div className="modal-price">

                <strong>
                  ₹{formatPrice(selectedProduct.price)}
                </strong>

                {isRentalProduct(selectedProduct.type) && (
                  <span>/ day</span>
                )}

              </div>

              {/* ADD TO CART */}

              <button
                type="button"
                className={`decor-primary-button modal-add-button ${
                  cartProductIds.some(
                    (id) =>
                      String(id) ===
                      String(selectedProduct.id)
                  )
                    ? "product-added"
                    : ""
                }`}
                onClick={() =>
                  addToCart(selectedProduct)
                }
              >

                {cartProductIds.some(
                  (id) =>
                    String(id) ===
                    String(selectedProduct.id)
                ) ? (
                  <>
                    <Check size={17} />
                    Added to Cart
                  </>
                ) : (
                  <>
                    Add to Cart
                    <ShoppingBag size={17} />
                  </>
                )}

              </button>

            </div>

          </div>

        </div>

      )}

    </main>
  );
};

export default DecorRental;