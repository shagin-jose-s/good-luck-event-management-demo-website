import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  Trash2,
  MessageCircle,
  CalendarDays,
  MapPin,
  Info,
  ShieldCheck,
  CalendarCheck,
  Zap,
  Headset,
  Layers,
} from "lucide-react";

import { Link } from "react-router-dom";
import { createEnquiry } from "../services/enquiryApi";
import { getDecorRentalProducts } from "../services/decorRentalApi";
import "./Cart.css";

// ==========================================
// BUSINESS CONFIGURATION
// ==========================================

const WHATSAPP_NUMBER = "919344134175";
const EVENT_DATE_STORAGE_KEY = "goodluck_event_date";

const API_BASE_URL = String(
  import.meta.env.VITE_API_BASE_URL || ""
).replace(/\/+$/, "");

// ==========================================
// CART COMPONENT
// ==========================================

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availabilityByProduct, setAvailabilityByProduct] = useState({});
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState("");

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    eventDate: "",
    venue: "",
    eventType: "",
    requirements: "",
  });

  // Restore the previously selected event date so the product listing
  // can display availability for the same date.
  useEffect(() => {
    const savedDate = localStorage.getItem(EVENT_DATE_STORAGE_KEY) || "";
    if (savedDate) setCustomer((previous) => ({ ...previous, eventDate: savedDate }));
  }, []);

  // ==========================================
  // EVENT TYPES
  // ==========================================

  const eventTypes = [
    "Wedding",
    "Birthday",
    "Engagement",
    "Baby Shower",
    "Anniversary",
    "Corporate",
    "Reception",
    "Other Events",
  ];

  // ==========================================
  // LOAD CART
  // ==========================================

  useEffect(() => {
    try {
      const savedCart = JSON.parse(
        localStorage.getItem("goodluck_cart") || "[]"
      );

      const validCart = Array.isArray(savedCart)
        ? savedCart.map((item) => ({
            ...item,
            quantity: 1,
            rentalDays: Math.max(
              1,
              Number(item.rentalDays) || 1
            ),
          }))
        : [];

      setCartItems(validCart);

      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      console.error("Unable to load cart:", error);

      setCartItems([]);

      localStorage.setItem("goodluck_cart", "[]");

      window.dispatchEvent(new Event("cartUpdated"));
    }
  }, []);

  // ==========================================
  // SAVE CART
  // ==========================================

  const saveCart = (updatedCart) => {
    setCartItems(updatedCart);

    localStorage.setItem(
      "goodluck_cart",
      JSON.stringify(updatedCart)
    );

    window.dispatchEvent(new Event("cartUpdated"));
  };

  // ==========================================
  // UPDATE RENTAL DAYS
  // ==========================================

  const updateRentalDays = (id, days) => {
    const updatedCart = cartItems.map((item) =>
      item.id === id
        ? {
            ...item,
            rentalDays: Math.max(
              1,
              Math.min(365, Number(days) || 1)
            ),
          }
        : item
    );

    saveCart(updatedCart);
  };

  // ==========================================
  // REMOVE ITEM
  // ==========================================

  const removeItem = (id) => {
    const updatedCart = cartItems.filter(
      (item) => item.id !== id
    );

    saveCart(updatedCart);
  };

  // ==========================================
  // CLEAR CART
  // ==========================================

  const clearCart = () => {
    if (
      !window.confirm(
        "Are you sure you want to clear your cart?"
      )
    ) {
      return;
    }

    saveCart([]);
  };

  // ==========================================
  // ITEM TOTAL
  // ==========================================

  const getItemTotal = (item) => {
    const price = Number(item.price) || 0;
    const quantity = 1;

    const duration =
      item.type === "Rental"
        ? Number(item.rentalDays) || 1
        : 1;

    return price * quantity * duration;
  };

  // ==========================================
  // CART SUBTOTAL
  // ==========================================

  const subtotal = cartItems.reduce(
    (total, item) => total + getItemTotal(item),
    0
  );

  // ==========================================
  // TOTAL SELECTED PRODUCTS
  // ==========================================

  const totalItems = cartItems.length;

  // ==========================================
  // MAXIMUM RENTAL DURATION
  // ==========================================

  const rentalDays = cartItems.reduce(
    (maximum, item) =>
      item.type === "Rental"
        ? Math.max(
            maximum,
            Number(item.rentalDays) || 1
          )
        : maximum,
    0
  );

  // ==========================================
  // PRICE FORMAT
  // ==========================================

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  // ==========================================
  // CUSTOMER FORM CHANGE
  // ==========================================

  const handleCustomerChange = (event) => {
    const { name, value } = event.target;

    setCustomer((previous) => ({ ...previous, [name]: value }));

    if (name === "eventDate") {
      if (value) localStorage.setItem(EVENT_DATE_STORAGE_KEY, value);
      else localStorage.removeItem(EVENT_DATE_STORAGE_KEY);
      window.dispatchEvent(new Event("eventDateUpdated"));
    }
  };

  // ==========================================
  // DATE-BASED RENTAL AVAILABILITY
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    const checkAvailability = async () => {
      const rentalItems = cartItems.filter(
        (item) => String(item.type).toLowerCase() === "rental"
      );

      if (!customer.eventDate || rentalItems.length === 0) {
        setAvailabilityByProduct({});
        setAvailabilityError("");
        setIsCheckingAvailability(false);
        return;
      }

      setIsCheckingAvailability(true);
      setAvailabilityByProduct({});
      setAvailabilityError("");

      try {
        const durations = [...new Set(
          rentalItems.map((item) => Math.max(1, Math.min(365, Number(item.rentalDays) || 1)))
        )];

        const results = await Promise.all(
          durations.map(async (days) => ({
            days,
            products: await getDecorRentalProducts("", customer.eventDate, days),
          }))
        );

        if (cancelled) return;

        const nextAvailability = {};
        for (const result of results) {
          for (const product of result.products) {
            nextAvailability[`${product.id}:${result.days}`] = {
              availableQuantity: Math.max(0, Number(product.available_quantity) || 0),
              status: product.availability_status || "Unknown",
            };
          }
        }
        setAvailabilityByProduct(nextAvailability);
      } catch (error) {
        if (!cancelled) {
          setAvailabilityByProduct({});
          setAvailabilityError(error.message || "Unable to verify rental availability.");
        }
      } finally {
        if (!cancelled) setIsCheckingAvailability(false);
      }
    };

    checkAvailability();
    return () => { cancelled = true; };
  }, [cartItems, customer.eventDate]);

  const getAvailabilityForItem = (item) => {
    const days = Math.max(1, Number(item.rentalDays) || 1);
    return availabilityByProduct[`${item.id}:${days}`] || null;
  };

  const unavailableItems = cartItems.filter((item) => {
    if (String(item.type).toLowerCase() !== "rental" || !customer.eventDate) return false;
    const availability = getAvailabilityForItem(item);
    return !availability || availability.status === "Unavailable" || availability.availableQuantity < 1;
  });

  // ==========================================
  // SUBMIT CUSTOMER ENQUIRY
  // ==========================================

  const handleWhatsAppEnquiry = async (event) => {
    event.preventDefault();

    if (isSubmitting) return;

    // Check cart
    if (cartItems.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    // Check backend configuration
    if (!API_BASE_URL) {
      alert(
        "Backend API URL is missing. Please configure VITE_API_BASE_URL."
      );
      return;
    }

    // Check WhatsApp number
    if (
      !WHATSAPP_NUMBER ||
      WHATSAPP_NUMBER.includes("X")
    ) {
      alert("Business WhatsApp number is not configured.");
      return;
    }

    // Validate customer information
    if (
      !customer.name.trim() ||
      !customer.phone.trim() ||
      !customer.eventDate ||
      !customer.eventType ||
      !customer.venue.trim()
    ) {
      alert("Please complete all required enquiry details.");
      return;
    }

    // Validate product IDs
    const invalidProduct = cartItems.some(
      (item) =>
        !item.id ||
        !Number.isInteger(Number(item.id)) ||
        Number(item.id) <= 0
    );

    if (invalidProduct) {
      alert(
        "One or more cart products have invalid IDs. Please remove them and add the products again."
      );
      return;
    }

    if (cartItems.some((item) => String(item.type).toLowerCase() === "rental") && !customer.eventDate) {
      alert("Please select your event date to check rental availability.");
      return;
    }

    if (isCheckingAvailability) {
      alert("Please wait while we check product availability.");
      return;
    }

    if (availabilityError) {
      alert(`Unable to verify availability: ${availabilityError}. Please try again.`);
      return;
    }

    if (unavailableItems.length > 0) {
      alert(`These products are unavailable for ${customer.eventDate}: ${unavailableItems.map((item) => item.name).join(", ")}. Please change the event date or remove them.`);
      return;
    }

    // Open the tab synchronously within the user click so the browser does not block it.
    const whatsappWindow = window.open("about:blank", "_blank");
    if (!whatsappWindow) {
      alert("Please allow popups in your browser to continue with WhatsApp.");
      return;
    }

    // Refresh availability immediately before submitting to reduce stale-cart conflicts.
    try {
      const rentalItems = cartItems.filter((item) => String(item.type).toLowerCase() === "rental");
      const durations = [...new Set(rentalItems.map((item) => Math.max(1, Number(item.rentalDays) || 1)))];
      const freshResults = await Promise.all(durations.map(async (days) => ({
        days,
        products: await getDecorRentalProducts("", customer.eventDate, days),
      })));
      const freshUnavailable = rentalItems.filter((item) => {
        const days = Math.max(1, Number(item.rentalDays) || 1);
        const matchingResult = freshResults.find((entry) => entry.days === days);
        const product = matchingResult?.products.find((entry) => String(entry.id) === String(item.id));
        return !product || product.availability_status === "Unavailable" || Number(product.available_quantity) < 1;
      });
      if (freshUnavailable.length) {
        whatsappWindow.close();
        alert(`Availability changed. These products are no longer available: ${freshUnavailable.map((item) => item.name).join(", ")}.`);
        return;
      }
    } catch (error) {
      whatsappWindow.close();
      alert(error.message || "Unable to verify availability. Please try again.");
      return;
    }

    setIsSubmitting(true);

    try {
      // ======================================
      // BACKEND PAYLOAD
      // ======================================

      const payload = {
        name: customer.name.trim(),
        phone: customer.phone.trim(),
        eventDate: customer.eventDate,
        eventType: customer.eventType,
        venue: customer.venue.trim(),
        requirements: customer.requirements.trim(),

        items: cartItems.map((item) => ({
          productId: Number(item.id),

          quantity: 1,

          rentalDays:
            item.type === "Rental"
              ? Number(item.rentalDays) || 1
              : 1,
        })),
      };

      // ======================================
      // SAVE ENQUIRY IN BACKEND DATABASE
      // ======================================

      const result = await createEnquiry(payload);

      // ======================================
      // BUILD WHATSAPP PRODUCT DETAILS
      // ======================================

      const productDetails = cartItems
        .map((item, index) => {
          const duration =
            item.type === "Rental"
              ? `${item.rentalDays || 1} day(s)`
              : "Purchase";

          return `
${index + 1}. ${item.name}
Category: ${item.category || "Décor"}
Type: ${item.type}
Quantity: ${item.quantity}
Duration: ${duration}
Price: ${formatPrice(getItemTotal(item))}
`;
        })
        .join("\n");

      // ======================================
      // BUILD WHATSAPP MESSAGE
      // ======================================

      const message = `
Hello Good Luck Event Management!

I would like to enquire about the following products.

Enquiry ID: ${result.enquiryId}

SELECTED PRODUCTS

${productDetails}

--------------------------------

Estimated Total: ${formatPrice(subtotal)}

CUSTOMER DETAILS

Name: ${customer.name}
Phone: ${customer.phone}
Event Date: ${customer.eventDate}
Event Type: ${customer.eventType}
Event Location: ${customer.venue}

Additional Requirements:
${customer.requirements || "Not specified"}

Please contact me regarding availability and final pricing.

Thank you!
`;

      // ======================================
      // WHATSAPP URL
      // ======================================

      const whatsappURL =
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
          message
        )}`;

      // ======================================
      // OPEN WHATSAPP AFTER DATABASE SUCCESS
      // ======================================

      whatsappWindow.location.href = whatsappURL;

      // ======================================
      // CLEAR CART AFTER SUCCESSFUL SUBMISSION
      // ======================================

      saveCart([]);

      setCustomer({
        name: "",
        phone: "",
        eventDate: "",
        venue: "",
        eventType: "",
        requirements: "",
      });

      alert(
        `Your enquiry #${result.enquiryId} has been submitted successfully!`
      );

    } catch (error) {
      // ======================================
      // ERROR HANDLING
      // ======================================

      console.error(
        "Enquiry submission failed:",
        error
      );

      if (
        whatsappWindow &&
        !whatsappWindow.closed
      ) {
        whatsappWindow.close();
      }

      alert(
        error.message ||
          "Something went wrong. Please try again."
      );

    } finally {
      setIsSubmitting(false);
    }
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <main className="cart-page">

      {/* HERO */}
      <section className="cart-hero">

        <div className="cart-hero-decoration cart-hero-left">
          <ShoppingBag size={38} />
        </div>

        <span className="cart-hero-eyebrow">
          <ShoppingBag size={18} />
          YOUR CART
        </span>

        <h1>
          Review & <span>Enquire</span>
        </h1>

        <p>
          Review your selected items and send an enquiry
          on WhatsApp. Our team will discuss availability
          and quantities with you.
        </p>

      </section>

      {/* CART CONTENT */}
      <section className="cart-content">

        {cartItems.length === 0 ? (

          /* EMPTY CART */
          <div className="empty-cart">

            <div className="empty-cart-icon">
              <ShoppingBag size={38} />
            </div>

            <span className="section-eyebrow">
              YOUR COLLECTION
            </span>

            <h2>Your cart is waiting.</h2>

            <p>
              You haven't added any décor or rental products yet.
              Explore our collection and select your favourites.
            </p>

            <Link
              to="/decor-rental"
              className="cart-primary-button"
            >
              Explore Décor & Rental
              <ArrowRight size={17} />
            </Link>

          </div>

        ) : (

          <div className="cart-layout">

            {/* LEFT SIDE */}
            <div className="cart-left-column">

              {availabilityError && (
                <div className="cart-important-note" role="alert">
                  <div className="cart-important-heading"><Info size={22} /><h3>Availability Check Failed</h3></div>
                  <p>{availabilityError}</p>
                </div>
              )}

              {unavailableItems.length > 0 && (
                <div className="cart-important-note" role="alert">
                  <div className="cart-important-heading"><Info size={22} /><h3>Some Products Are Booked</h3></div>
                  <p>{unavailableItems.map((item) => item.name).join(", ")} cannot be requested for the selected event date.</p>
                </div>
              )}

              {/* SELECTED ITEMS */}
              <div className="cart-items-card">

                <div className="cart-items-heading">

                  <div className="cart-heading-title">
                    <ShoppingBag size={29} />

                    <h2>
                      Selected Products ({totalItems})
                    </h2>
                  </div>

                  <button
                    type="button"
                    className="cart-clear-button"
                    onClick={clearCart}
                    disabled={isSubmitting}
                  >
                    <Trash2 size={16} />
                    Clear Cart
                  </button>

                </div>

                <div className="cart-items-list">

                  {cartItems.map((item) => (

                    <article
                      className="cart-item"
                      key={item.id}
                    >

                      {/* PRODUCT IMAGE */}
                      <div className="cart-item-image">

                        <img
                          src={item.image}
                          alt={item.name}
                        />

                      </div>

                      {/* PRODUCT DETAILS */}
                      <div className="cart-item-details">

                        <h3>{item.name}</h3>

                        <p className="cart-item-description">
                          {item.description ||
                            "Premium event décor and rental collection."}
                        </p>

                        <span className="cart-item-category">
                          {item.category || "Décor / Setup"}
                        </span>

                        {String(item.type).toLowerCase() === "rental" && customer.eventDate && (
                          <span className={`cart-availability-status ${getAvailabilityForItem(item)?.availableQuantity > 0 ? "is-available" : "is-unavailable"}`}>
                            {isCheckingAvailability
                              ? "Checking availability..."
                              : getAvailabilityForItem(item)?.availableQuantity > 0
                                ? `${getAvailabilityForItem(item).availableQuantity} available for selected dates`
                                : availabilityError
                                  ? "Availability could not be verified"
                                  : "Currently booked / unavailable"}
                          </span>
                        )}

                      </div>

                      {/* PRICE */}
                      <div className="cart-item-pricing">

                        <div className="cart-price-option">

                          <span className="cart-price-label">
                            {item.type === "Rental"
                              ? "Rent"
                              : "Purchase"}
                          </span>

                          <strong>
                            {formatPrice(item.price)}
                          </strong>

                          <small>
                            {item.type === "Rental"
                              ? "/ day"
                              : "/ item"}
                          </small>

                        </div>

                        {item.type === "Rental" && (

                          <div className="cart-rental-control">

                            <label htmlFor={`days-${item.id}`}>
                              Rental Days
                            </label>

                            <input
                              id={`days-${item.id}`}
                              type="number"
                              min="1"
                              max="365"
                              value={item.rentalDays || 1}
                              disabled={isSubmitting}
                              onChange={(event) =>
                                updateRentalDays(
                                  item.id,
                                  event.target.value
                                )
                              }
                            />

                          </div>

                        )}

                      </div>

                      {/* ITEM TOTAL AND REMOVE */}
                      <div className="cart-item-actions">

                        <strong className="cart-item-total">
                          {formatPrice(getItemTotal(item))}
                        </strong>

                        <button
                          type="button"
                          className="remove-item"
                          disabled={isSubmitting}
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>

                    </article>

                  ))}

                </div>

                <Link
                  to="/decor-rental"
                  className="continue-shopping"
                >
                  <ArrowLeft size={16} />
                  Continue Shopping
                </Link>

              </div>

              {/* IMPORTANT NOTE */}
              <div className="cart-important-note">

                <div className="cart-important-heading">
                  <Info size={25} />
                  <h3>Important Note</h3>
                </div>

                <ul>

                  <li>
                    The above prices are for reference and may vary
                    based on event date, location and final requirements.
                  </li>

                  <li>
                    This is an enquiry request, not an online payment.
                  </li>

                  <li>
                    Our team will confirm availability and send
                    the final quotation on WhatsApp.
                  </li>

                </ul>

                <div className="cart-note-decoration">
                  <Layers size={75} />
                </div>

              </div>

            </div>

            {/* RIGHT SIDE */}
            <aside className="cart-summary">

              {/* SUMMARY */}
              <div className="cart-summary-heading">

                <Layers size={31} />

                <h2>Cart Summary</h2>

              </div>

              <div className="summary-row">
                <span>Selected Products ({totalItems})</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>

              {rentalDays > 0 && (

                <div className="summary-row">

                  <span>Rental Duration</span>

                  <strong>
                    {rentalDays} Day(s)
                  </strong>

                </div>

              )}

              <div className="summary-divider"></div>

              <div className="summary-total">

                <span>Estimated Total (Rent / Purchase)</span>

                <strong>
                  {formatPrice(subtotal)}
                </strong>

              </div>

              <p className="summary-note">
                Final price will be confirmed on WhatsApp.
                Delivery, setup and additional charges may apply.
              </p>

              {/* ENQUIRY FORM */}
              <form
                className="cart-customer-form"
                onSubmit={handleWhatsAppEnquiry}
              >

                <div className="cart-form-heading">
                  <CalendarDays size={28} />
                  <h3>Enquiry Details</h3>
                </div>

                {/* NAME */}
                <div className="cart-form-field">

                  <label htmlFor="customer-name">
                    Your Name *
                  </label>

                  <input
                    id="customer-name"
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    value={customer.name}
                    onChange={handleCustomerChange}
                    required
                  />

                </div>

                {/* PHONE */}
                <div className="cart-form-field">

                  <label htmlFor="customer-phone">
                    Phone Number *
                  </label>

                  <input
                    id="customer-phone"
                    type="tel"
                    name="phone"
                    placeholder="Enter phone number"
                    value={customer.phone}
                    onChange={handleCustomerChange}
                    pattern="[0-9+\-\s()]{7,20}"
                    title="Enter a valid phone number"
                    required
                  />

                </div>

                {/* EVENT DATE */}
                <div className="cart-form-field">

                  <label htmlFor="customer-date">
                    Event Date *
                  </label>

                  <div className="cart-input-icon">

                    <CalendarDays size={16} />

                    <input
                      id="customer-date"
                      type="date"
                      name="eventDate"
                      min={new Date().toISOString().split("T")[0]}
                      value={customer.eventDate}
                      onChange={handleCustomerChange}
                      required
                    />

                  </div>

                </div>

                {/* EVENT TYPE */}
                <div className="cart-form-field">

                  <label htmlFor="customer-event-type">
                    Event Type *
                  </label>

                  <select
                    id="customer-event-type"
                    name="eventType"
                    value={customer.eventType}
                    onChange={handleCustomerChange}
                    required
                  >

                    <option value="">
                      Select event type
                    </option>

                    {eventTypes.map((type) => (

                      <option key={type} value={type}>
                        {type}
                      </option>

                    ))}

                  </select>

                </div>

                {/* EVENT LOCATION */}
                <div className="cart-form-field">

                  <label htmlFor="customer-venue">
                    Event Location *
                  </label>

                  <div className="cart-input-icon">

                    <MapPin size={16} />

                    <input
                      id="customer-venue"
                      type="text"
                      name="venue"
                      placeholder="Enter event location"
                      value={customer.venue}
                      onChange={handleCustomerChange}
                      required
                    />

                  </div>

                </div>

                {/* REQUIREMENTS */}
                <div className="cart-form-field">

                  <label htmlFor="customer-requirements">
                    Additional Requirements
                  </label>

                  <textarea
                    id="customer-requirements"
                    name="requirements"
                    rows="4"
                    placeholder="Tell us about your event requirements..."
                    value={customer.requirements}
                    onChange={handleCustomerChange}
                  />

                </div>

                {/* WHATSAPP BUTTON */}
                <button
                  type="submit"
                  className="cart-whatsapp-button"
                  disabled={isSubmitting || isCheckingAvailability || unavailableItems.length > 0 || Boolean(availabilityError)}
                >

                  <MessageCircle size={19} />

                  {isSubmitting
                    ? "Submitting Enquiry..."
                    : isCheckingAvailability
                      ? "Checking Availability..."
                      : unavailableItems.length > 0
                        ? "Unavailable for Selected Date"
                        : "Send Enquiry on WhatsApp"}

                  {!isSubmitting && (
                    <ArrowRight size={18} />
                  )}

                </button>

                <p className="cart-no-payment">
                  No online payment required.
                  Our team will contact you through WhatsApp.
                </p>

              </form>

            </aside>

          </div>

        )}

      </section>

      {/* BOTTOM BENEFITS */}
      <section className="cart-benefits">

        <div className="cart-benefit-item">

          <ShieldCheck size={34} />

          <h3>Quality Décor</h3>

          <p>
            Premium and well-maintained items for every event.
          </p>

        </div>

        <div className="cart-benefit-item">

          <CalendarCheck size={34} />

          <h3>Flexible Rental</h3>

          <p>
            Rent or purchase as per your need.
          </p>

        </div>

        <div className="cart-benefit-item">

          <Zap size={34} />

          <h3>Quick Response</h3>

          <p>
            Get a fast quote and availability on WhatsApp.
          </p>

        </div>

        <div className="cart-benefit-item">

          <Headset size={34} />

          <h3>Event Support</h3>

          <p>
            Our team will assist you from enquiry to setup.
          </p>

        </div>

      </section>

    </main>
  );
};

export default Cart;