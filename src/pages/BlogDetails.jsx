import React, { useEffect, useMemo, useState } from "react";
import { useParams, Link, Navigate } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Tag,
  List,
  CheckCircle2,
  Lightbulb,
  Copy,
  MessageCircle,
  Share2,
} from "lucide-react";

import {
  getBlogBySlug,
  getPublicBlogs,
  getBlogImageUrl,
} from "../services/blogApi";

import "./BlogDetails.css";

// ==========================================
// BLOG CATEGORIES
// ==========================================

const categoryNames = {
  "wedding-decor": "Wedding Decor",
  "birthday-parties": "Birthday Parties",
  "baby-showers": "Baby Showers",
  "muhurtham-mandapam": "Muhurtham Mandapam",
  "company-events": "Company Events",
  "grand-entrances": "Grand Entrances",
};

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
    month: "long",
    day: "2-digit",
    year: "numeric",
  });
};

// ==========================================
// CALCULATE READ TIME
// ==========================================

const getReadTime = (content = "") => {
  const text = String(content)
    .replace(/<[^>]*>/g, " ")
    .trim();

  const words = text.split(/\s+/).filter(Boolean).length;

  return `${Math.max(1, Math.ceil(words / 200))} min read`;
};

// ==========================================
// RESOLVE ARTICLE IMAGE
// ==========================================

const getArticleImage = (image) => {
  if (!image) return "";

  const imageUrl =
    typeof image === "string"
      ? image
      : image.image_url || image.url || "";

  return getBlogImageUrl(imageUrl);
};

// ==========================================
// BLOG DETAILS PAGE
// ==========================================

const BlogDetails = () => {
  const { id } = useParams();

  const [article, setArticle] = useState(null);
  const [relatedArticles, setRelatedArticles] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copyMessage, setCopyMessage] = useState("");

  // ========================================
  // FETCH ARTICLE AND RELATED BLOGS
  // ========================================

  useEffect(() => {
    let isMounted = true;

    const fetchArticle = async () => {
      try {
        setLoading(true);
        setError("");
        setArticle(null);
        setRelatedArticles([]);

        const [currentArticle, blogs] = await Promise.all([
          getBlogBySlug(id),
          getPublicBlogs(),
        ]);

        if (!isMounted) return;

        // Validate published article

        if (
          !currentArticle ||
          currentArticle.status !== "published"
        ) {
          setArticle(null);
          return;
        }

        setArticle(currentArticle);

        // Get related published articles

        const publishedBlogs = Array.isArray(blogs)
          ? blogs.filter(
              (blog) =>
                blog.status === "published" &&
                blog.slug !== currentArticle.slug
            )
          : [];

        setRelatedArticles(publishedBlogs.slice(0, 3));

      } catch (err) {
        if (!isMounted) return;

        console.error("Blog details loading failed:", err);

        setError(
          err.message || "Unable to load this article."
        );

      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (id) {
      fetchArticle();
    } else {
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [id]);

  // ========================================
  // CATEGORY LABEL
  // ========================================

  const category = useMemo(() => {
    if (!article) return "";

    return (
      categoryNames[article.category] ||
      article.category ||
      "Event Inspiration"
    );
  }, [article]);

  // ========================================
  // ARTICLE CONTENT
  // ========================================

  const contentParagraphs = useMemo(() => {
    if (!article?.content) return [];

    return String(article.content)
      .split(/\n+/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean);
  }, [article]);

  // ========================================
  // ARTICLE IMAGES
  // ========================================

  const images = useMemo(() => {
    return Array.isArray(article?.images)
      ? article.images
      : [];
  }, [article]);

  // ========================================
  // SHARE URL
  // ========================================

  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : "";

  // ========================================
  // COPY ARTICLE LINK
  // ========================================

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);

      setCopyMessage("Link copied!");

      window.setTimeout(() => {
        setCopyMessage("");
      }, 2500);

    } catch {
      setCopyMessage("Unable to copy link.");

      window.setTimeout(() => {
        setCopyMessage("");
      }, 2500);
    }
  };

  // ========================================
  // SHARE ON WHATSAPP
  // ========================================

  const shareWhatsApp = () => {
    if (!article) return;

    const message = `${article.title} ${shareUrl}`;

    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // ========================================
  // SHARE ON FACEBOOK
  // ========================================

  const shareFacebook = () => {
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
        shareUrl
      )}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // ========================================
  // LOADING STATE
  // ========================================

  if (loading) {
    return (
      <main className="blog-details-page">
        <div className="blog-empty-state">
          <Lightbulb size={35} />

          <h3>Loading article...</h3>

          <p>Please wait while we load the story.</p>
        </div>
      </main>
    );
  }

  // ========================================
  // ERROR STATE
  // ========================================

  if (error) {
    return (
      <main className="blog-details-page">
        <div className="blog-empty-state">
          <Lightbulb size={35} />

          <h3>Unable to load article.</h3>

          <p>{error}</p>

          <Link to="/blog">
            <ArrowLeft size={16} />
            Back to Blog
          </Link>
        </div>
      </main>
    );
  }

  // ========================================
  // ARTICLE NOT FOUND
  // ========================================

  if (!article) {
    return <Navigate to="/blog" replace />;
  }

  // ========================================
  // RENDER BLOG DETAILS
  // ========================================

  return (
    <main className="blog-details-page">

      {/* =====================================
          HERO SECTION
      ===================================== */}

      <section className="blog-details-hero">
        <div className="blog-details-hero-inner">

          {/* Breadcrumb */}

          <div className="blog-details-breadcrumb">
            <Link to="/blog">
              <ArrowLeft size={14} />
              Back to Journal
            </Link>

            <span>/</span>

            <span className="breadcrumb-current">
              {category}
            </span>
          </div>

          {/* Article Heading */}

          <div className="blog-details-heading">
            <span className="blog-details-eyebrow">
              ✧ {category}
            </span>

            <h1>{article.title}</h1>

            <p>{article.description}</p>

            {/* Article Meta */}

            <div className="blog-details-meta">
              <span>
                <CalendarDays size={17} />

                {formatDate(
                  article.published_at || article.created_at
                )}
              </span>

              <span>
                <Clock3 size={17} />

                {getReadTime(article.content)}
              </span>

              <span>
                <Tag size={17} />

                {category}
              </span>
            </div>

            {/* Social Sharing */}

            <div className="blog-share">
              <span>Share this story</span>

              <button
                type="button"
                onClick={copyLink}
                aria-label="Copy article link"
                title="Copy link"
              >
                <Copy size={16} />
              </button>

              <button
                type="button"
                onClick={shareWhatsApp}
                aria-label="Share on WhatsApp"
                title="WhatsApp"
              >
                <MessageCircle size={16} />
              </button>

              <button
                type="button"
                onClick={shareFacebook}
                aria-label="Share on Facebook"
                title="Facebook"
              >
                <Share2 size={18} />
              </button>
            </div>

            {copyMessage && (
              <span
                role="status"
                className="blog-copy-message"
              >
                {copyMessage}
              </span>
            )}
          </div>

          {/* Featured Image */}

          {article.thumbnail_url && (
            <div className="blog-details-hero-image">
              <img
                src={getBlogImageUrl(article.thumbnail_url)}
                alt={article.title}
                fetchPriority="high"
              />
            </div>
          )}

        </div>
      </section>

      {/* =====================================
          MAIN ARTICLE LAYOUT
      ===================================== */}

      <section className="blog-details-layout">

        {/* ===================================
            ARTICLE CONTENT
        =================================== */}

        <article className="blog-details-content">

          {/* Introduction */}

          <div className="blog-introduction-wrapper">
            <span className="blog-content-eyebrow">
              THE STORY
            </span>

            <p
              className="blog-details-introduction"
              id="top"
            >
              {article.description}
            </p>
          </div>

          {/* Article Paragraphs */}

          {contentParagraphs.map((paragraph, index) => {
            const image = images[index];
            const imageUrl = getArticleImage(image);

            return (
              <section
                className="blog-article-section"
                key={index}
                id={`section-${index + 1}`}
              >
                <span className="blog-section-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <p className="blog-content-paragraph">
                  {paragraph}
                </p>

                {imageUrl && (
                  <div className="blog-content-gallery">
                    <figure className="blog-content-image">
                      <img
                        src={imageUrl}
                        alt={`${article.title} - Image ${index + 1}`}
                        loading="lazy"
                      />
                    </figure>
                  </div>
                )}
              </section>
            );
          })}

          {/* Remaining Article Images */}

          {images
            .slice(contentParagraphs.length)
            .some((image) => getArticleImage(image)) && (
            <div className="blog-content-gallery">
              {images
                .slice(contentParagraphs.length)
                .map((image, index) => {
                  const imageUrl = getArticleImage(image);

                  if (!imageUrl) return null;

                  return (
                    <figure
                      className="blog-content-image"
                      key={image.id || index}
                    >
                      <img
                        src={imageUrl}
                        alt={`${article.title} - Image ${
                          contentParagraphs.length + index + 1
                        }`}
                        loading="lazy"
                      />
                    </figure>
                  );
                })}
            </div>
          )}

          {/* Quick Tips */}

          <section
            className="blog-highlights"
            id="quick-tips"
          >
            <div className="blog-highlights-heading">
              <div className="blog-highlights-icon">
                <Lightbulb size={25} />
              </div>

              <div>
                <span>THE DETAILS THAT MATTER</span>

                <h2>Ideas to take inspiration from.</h2>
              </div>
            </div>

            <div className="blog-highlights-list">
              <div>
                <span className="highlight-number">01</span>

                <CheckCircle2 size={17} />

                <p>Explore creative event ideas.</p>
              </div>

              <div>
                <span className="highlight-number">02</span>

                <CheckCircle2 size={17} />

                <p>Discover beautiful decoration concepts.</p>
              </div>

              <div>
                <span className="highlight-number">03</span>

                <CheckCircle2 size={17} />

                <p>Plan your celebration with thoughtful details.</p>
              </div>
            </div>
          </section>

          {/* Conclusion */}

          <section
            id="conclusion"
            className="blog-conclusion"
          >
            <span className="blog-content-eyebrow">
              FINAL THOUGHTS
            </span>

            <h2>Making Every Moment Meaningful</h2>

            <p>{article.description}</p>
          </section>

          {/* Share Actions */}

          <div className="blog-share-actions">
            <button
              type="button"
              onClick={copyLink}
            >
              <Copy size={15} />
              Copy Link
            </button>

            <button
              type="button"
              onClick={shareWhatsApp}
            >
              <MessageCircle size={15} />
              Share on WhatsApp
            </button>

            <button
              type="button"
              onClick={shareFacebook}
            >
              <Share2 size={18} />
              Share on Facebook
            </button>
          </div>

        </article>

        {/* =====================================
            SIDEBAR
        ===================================== */}

        <aside className="blog-details-sidebar">

          {/* Table of Contents */}

          <div className="blog-sidebar-card blog-toc">
            <div className="blog-sidebar-heading">
              <List size={22} />

              <h3>On This Page</h3>
            </div>

            <nav>
              <a href="#top">
                <span />
                Introduction
              </a>

              {contentParagraphs.map((_, index) => (
                <a
                  href={`#section-${index + 1}`}
                  key={index}
                >
                  <span />
                  Section {index + 1}
                </a>
              ))}

              <a href="#quick-tips">
                <span />
                Quick Tips
              </a>

              <a href="#conclusion">
                <span />
                Conclusion
              </a>
            </nav>
          </div>

          {/* Enquiry Card */}

          <div className="blog-sidebar-card blog-enquiry-card">
            <div className="blog-enquiry-icon">
              <CalendarDays size={28} />
            </div>

            <span>LET'S PLAN TOGETHER</span>

            <h3>Planning an Event?</h3>

            <p>
              Get personalised décor and rental solutions
              for your special day.
            </p>

            <Link to="/contact">
              Enquire Now

              <ArrowUpRight size={17} />
            </Link>
          </div>

          {/* Related Stories */}

          <div className="blog-related-posts">
            <span className="blog-content-eyebrow">
              KEEP EXPLORING
            </span>

            <h3>Related Stories</h3>

            {relatedArticles.map((related) => (
              <Link
                to={`/blog/${related.slug}`}
                className="blog-related-card"
                key={related.id}
              >
                <div className="blog-related-image">
                  {related.thumbnail_url && (
                    <img
                      src={getBlogImageUrl(related.thumbnail_url)}
                      alt={related.title}
                      loading="lazy"
                    />
                  )}
                </div>

                <div className="blog-related-info">
                  <span>
                    {categoryNames[related.category] ||
                      related.category}
                  </span>

                  <h4>{related.title}</h4>

                  <small>
                    <CalendarDays size={12} />

                    {formatDate(
                      related.published_at || related.created_at
                    )}
                  </small>
                </div>
              </Link>
            ))}

            {relatedArticles.length === 0 && (
              <p className="blog-related-empty">
                More stories are coming soon.
              </p>
            )}

            <Link
              to="/blog"
              className="blog-view-all"
            >
              View All Stories

              <ArrowRight size={16} />
            </Link>
          </div>

        </aside>
      </section>

      {/* =====================================
          BOTTOM CTA
      ===================================== */}

      <section className="blog-details-cta">
        <span className="blog-details-cta-eyebrow">
          LET'S CREATE SOMETHING BEAUTIFUL
        </span>

        <h2>
          Planning a celebration
          <br />
          of your own?
        </h2>

        <p>Share your ideas with our team.</p>

        <Link
          to="/contact"
          className="blog-details-cta-button"
        >
          Enquire Now

          <ArrowUpRight size={18} />
        </Link>
      </section>

      {/* =====================================
          BACK TO BLOG
      ===================================== */}

      <div className="blog-details-back">
        <Link to="/blog">
          <ArrowLeft size={17} />

          Back to All Stories
        </Link>
      </div>

    </main>
  );
};

export default BlogDetails;