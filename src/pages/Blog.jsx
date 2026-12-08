import React, { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Sparkles,
  Heart,
  Gift,
  PartyPopper,
  Building2,
  Lightbulb,
  CalendarDays,
  Clock3,
} from "lucide-react";
import { Link } from "react-router-dom";

import {
  getPublicBlogs,
  getBlogImageUrl,
} from "../services/blogApi";

import "./Blog.css";

// ==========================================
// BLOG CATEGORIES
// ==========================================

const categories = [
  { label: "All Posts", value: "", icon: Sparkles },
  { label: "Wedding Decor", value: "wedding-decor", icon: Heart },
  { label: "Birthday Parties", value: "birthday-parties", icon: Gift },
  { label: "Baby Showers", value: "baby-showers", icon: PartyPopper },
  {
    label: "Muhurtham Mandapam",
    value: "muhurtham-mandapam",
    icon: Building2,
  },
  { label: "Company Events", value: "company-events", icon: Lightbulb },
  { label: "Grand Entrances", value: "grand-entrances", icon: Sparkles },
];

// ==========================================
// FORMAT DATE
// ==========================================

const formatDate = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// ==========================================
// CALCULATE READ TIME
// ==========================================

const getReadTime = (content = "") => {
  const text = String(content)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .trim();

  const words = text
    ? text.split(/\s+/).filter(Boolean).length
    : 0;

  return `${Math.max(1, Math.ceil(words / 200))} min read`;
};

// ==========================================
// BLOG PAGE
// ==========================================

const Blog = () => {
  const [activeCategory, setActiveCategory] = useState("");
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // ========================================
  // FETCH BLOG ARTICLES
  // ========================================

  useEffect(() => {
    let isMounted = true;

    const fetchBlogs = async () => {
      try {
        setLoading(true);
        setError("");

        const blogs = await getPublicBlogs(activeCategory);

        if (!isMounted) return;

        const publishedBlogs = Array.isArray(blogs)
          ? blogs.filter(
              (article) => article.status === "published"
            )
          : [];

        setArticles(publishedBlogs);
      } catch (err) {
        if (!isMounted) return;

        console.error("Blog loading failed:", err);

        setArticles([]);
        setError(
          err?.message || "Unable to load articles. Please try again."
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchBlogs();

    return () => {
      isMounted = false;
    };
  }, [activeCategory, retryCount]);

  // ========================================
  // CATEGORY CHANGE
  // ========================================

  const handleCategoryChange = (category) => {
    if (category === activeCategory) return;

    setActiveCategory(category);
  };

  // ========================================
  // RETRY REQUEST
  // ========================================

  const handleRetry = () => {
    setRetryCount((count) => count + 1);
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <main className="blog-page">

      {/* BLOG HEADER */}

      <section className="blog-heading-section">
        <div className="blog-heading-decoration blog-decoration-left">
          <Sparkles />
        </div>

        <div className="blog-heading-decoration blog-decoration-right">
          <Sparkles />
        </div>

        <span className="blog-heading-eyebrow">
          <span />
          OUR BLOG
          <span />
        </span>

        <h1>Event Ideas, Tips & Inspiration</h1>

        <p>
          Explore expert tips, creative ideas and the latest trends
          to plan your perfect event.
        </p>
      </section>

      {/* CATEGORY FILTERS */}

      <section className="blog-filter-section">
        <div className="blog-filters">
          {categories.map((category) => {
            const Icon = category.icon;
            const isActive = activeCategory === category.value;

            return (
              <button
                type="button"
                key={category.value || "all"}
                className={isActive ? "active" : ""}
                onClick={() =>
                  handleCategoryChange(category.value)
                }
                aria-pressed={isActive}
              >
                {category.value !== "" && <Icon size={19} />}

                {category.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* BLOG ARTICLES */}

      <section className="blog-articles-section">

        {/* LOADING STATE */}

        {loading ? (
          <div
            className="blog-empty-state"
            role="status"
            aria-live="polite"
          >
            <Sparkles size={35} />

            <h3>Loading stories...</h3>

            <p>
              Please wait while we bring you the latest articles.
            </p>
          </div>

        ) : error ? (

          /* ERROR STATE */

          <div className="blog-empty-state" role="alert">
            <Sparkles size={35} />

            <h3>Unable to load articles.</h3>

            <p>{error}</p>

            <button
              type="button"
              onClick={handleRetry}
            >
              Try Again
            </button>
          </div>

        ) : articles.length > 0 ? (

          /* BLOG ARTICLE LIST */

          <div className="blog-article-list">
            {articles.map((article, index) => {
              const categoryLabel =
                categories.find(
                  (category) =>
                    category.value === article.category
                )?.label || article.category;

              const thumbnail = getBlogImageUrl(
                article.thumbnail_url
              );

              return (
                <article
                  className={`blog-article-card ${
                    index % 2 !== 0
                      ? "blog-article-reverse"
                      : ""
                  }`}
                  key={article.id}
                >

                  {/* ARTICLE IMAGE */}

                  <Link
                    to={`/blog/${article.slug}`}
                    className="blog-card-image"
                    aria-label={`Read ${article.title}`}
                  >
                    {thumbnail && (
                      <img
                        src={thumbnail}
                        alt={article.title}
                        loading="lazy"
                      />
                    )}

                    <span className="blog-image-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="blog-image-arrow">
                      <ArrowUpRight size={22} />
                    </span>
                  </Link>

                  {/* ARTICLE CONTENT */}

                  <div className="blog-card-content">

                    {/* DATE AND READ TIME */}

                    <div className="blog-card-meta">
                      <span>
                        <CalendarDays size={15} />

                        {formatDate(
                          article.published_at ||
                          article.created_at
                        )}
                      </span>

                      <span>
                        <Clock3 size={15} />

                        {getReadTime(article.content)}
                      </span>
                    </div>

                    {/* CATEGORY */}

                    <div className="blog-card-category">
                      {categoryLabel}

                      <span>•</span>

                      EVENT INSPIRATION
                    </div>

                    {/* TITLE */}

                    <h2>{article.title}</h2>

                    {/* DESCRIPTION */}

                    <p>{article.description}</p>

                    {/* EXPLORE BUTTON */}

                    <Link
                      to={`/blog/${article.slug}`}
                      className="blog-explore-button"
                    >
                      Explore

                      <ArrowRight size={19} />
                    </Link>

                  </div>
                </article>
              );
            })}
          </div>

        ) : (

          /* EMPTY STATE */

          <div className="blog-empty-state">
            <Sparkles size={35} />

            <h3>Something exciting is coming soon.</h3>

            <p>
              We are preparing more stories and inspiration for this
              category. Check back soon!
            </p>

            <button
              type="button"
              onClick={() => handleCategoryChange("")}
            >
              View All Posts
            </button>
          </div>
        )}
      </section>

      {/* CALL TO ACTION */}

      <section className="blog-cta">
        <span className="blog-cta-eyebrow">
          HAVE SOMETHING SPECIAL IN MIND?
        </span>

        <h2>
          Let's make your
          <br />
          next moment beautiful.
        </h2>

        <p>
          Tell us about the celebration you're planning.
        </p>

        <Link to="/contact" className="blog-cta-button">
          Plan Your Event

          <ArrowUpRight size={18} />
        </Link>
      </section>

    </main>
  );
};

export default Blog;