import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  MapPin,
  Phone,
  Mail,
  CalendarDays,
  ArrowRight,
  MessageCircle,
  Headphones,
  ShieldCheck,
  Star,
  User,
  Users,
  Wallet,
  List,
  Send,
  Clock,
} from "lucide-react";
import { getContactSettings } from "../services/contactApi";
import "./Contact.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const EMPTY_SETTINGS = {
  phone: "",
  whatsapp: "",
  email: "",
  instagram: "",
  instagram_url: "",
  address: "",
  map_query: "",
  weekday_hours: "",
  sunday_hours: "",
};

const Contact = () => {
  const location = useLocation();

  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [settingsError, setSettingsError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    eventType: location.state?.eventType || "",
    eventDate: "",
    venue: "",
    guests: "",
    budget: "",
    requirements: "",
  });

  const [submitting, setSubmitting] = useState(false);

  // =========================================
  // FETCH CONTACT SETTINGS
  // =========================================

    useEffect(() => {
      let isMounted = true;

      const fetchSettings = async () => {
        try {
          setLoading(true);
          setSettingsError("");

          const data = await getContactSettings();

          if (!isMounted) return;

          setSettings({
            phone: data.phone || "",
            whatsapp: data.whatsapp || "",
            email: data.email || "",
            instagram: data.instagram || "",
            instagram_url: data.instagram_url || data.instagramUrl || "",
            address: data.address || "",
            map_query: data.map_query || data.mapQuery || "",
            weekday_hours: data.weekday_hours || data.weekdayHours || "",
            sunday_hours: data.sunday_hours || data.sundayHours || "",
          });
        } catch (error) {
          if (isMounted) {
            setSettingsError(error.message);
          }
        } finally {
          if (isMounted) {
            setLoading(false);
          }
        }
      };

      fetchSettings();

      return () => {
        isMounted = false;
      };
    }, []);

  // =========================================
  // DERIVED CONTACT VALUES
  // =========================================

  const whatsappNumber = settings.whatsapp.replace(/\D/g, "");

  const instagramUsername = settings.instagram.replace(/^@/, "");

  const instagramURL =
    settings.instagram_url ||
    (instagramUsername
      ? `https://instagram.com/${encodeURIComponent(instagramUsername)}`
      : "");

  const mapLocation = settings.map_query || settings.address;

  const mapURL = mapLocation
    ? `https://maps.google.com/maps?q=${encodeURIComponent(
        mapLocation
      )}&output=embed`
    : "";

  // =========================================
  // FORM DATA
  // =========================================

  const eventTypes = [
    "Wedding",
    "Birthday",
    "Celebration",
    "Corporate",
    "Engagement",
    "Baby Shower",
    "Anniversary",
    "Other Events",
  ];

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =========================================
  // WHATSAPP
  // =========================================

  const openWhatsApp = () => {
    if (!whatsappNumber) {
      alert("WhatsApp contact details are currently unavailable.");
      return;
    }

    window.open(
      `https://wa.me/${whatsappNumber}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // =========================================
  // SUBMIT ENQUIRY
  // =========================================

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!whatsappNumber) {
      alert("Business WhatsApp number is not configured yet.");
      return;
    }

    setSubmitting(true);

    const message = `
Hello!

I would like to enquire about an event.

PERSONAL INFORMATION

Name: ${formData.name}
Phone: ${formData.phone}
Email: ${formData.email || "Not provided"}

EVENT DETAILS

Event Type: ${formData.eventType}
Event Date: ${formData.eventDate}
Venue: ${formData.venue}
Expected Guests: ${formData.guests}
Estimated Budget: ${formData.budget || "Not specified"}

ADDITIONAL REQUIREMENTS

${formData.requirements || "Not specified"}

Please contact me with further details.
    `;

    const whatsappURL = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
      message
    )}`;

    window.open(
      whatsappURL,
      "_blank",
      "noopener,noreferrer"
    );

    setSubmitting(false);
  };

  const today = new Date().toLocaleDateString("en-CA");

  // =========================================
  // LOADING / ERROR
  // =========================================

  return (
    <main className="contact-page">

      {/* HERO */}

      <section className="contact-hero">

        <div className="contact-hero-decoration contact-hero-left">
          <img
            src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=700&q=85"
            alt=""
          />
        </div>

        <div className="contact-hero-content">

          <div className="contact-eyebrow">
            <span />
            CONTACT US
            <span />
          </div>

          <h1>
            Let's Plan <em>Your Next Event</em>
          </h1>

          <p>
            Have a celebration in mind? Reach out to us for event planning,
            décor, rentals or any custom requirements. We're here to help!
          </p>

        </div>

        <div className="contact-hero-decoration contact-hero-right">
          <img
            src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=700&q=85"
            alt=""
          />
        </div>

      </section>

      {/* SETTINGS STATUS */}

      {loading && (
        <div className="contact-card" role="status">
          Loading contact information...
        </div>
      )}

      {!loading && settingsError && (
        <div className="contact-card" role="alert">
          Unable to load business contact information.
          <p>{settingsError}</p>
        </div>
      )}

      {/* MAIN CONTACT CONTENT */}

      <section className="contact-main">

        {/* LEFT COLUMN */}

        <div className="contact-left-column">

          {/* ENQUIRY FORM */}

          <div className="contact-card contact-form-card">

            <div className="contact-form-heading">

              <div className="contact-form-title-icon">
                <Mail size={39} />
              </div>

              <div>
                <h2>Send Us an Enquiry</h2>
                <p>
                  Fill in the details and our team will get back to you shortly.
                </p>
              </div>

            </div>

            <form onSubmit={handleSubmit}>

              {/* SECTION 01 */}

              <div className="contact-form-section">

                <div className="contact-section-heading">
                  <span>01</span>
                  <h3>Your Information</h3>
                </div>

                <div className="contact-form-grid">

                  <div className="contact-field">

                    <label htmlFor="name">
                      Full Name <span>*</span>
                    </label>

                    <div className="contact-input-wrap">
                      <User size={17} />

                      <input
                        id="name"
                        type="text"
                        name="name"
                        placeholder="Enter your name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                      />
                    </div>

                  </div>

                  <div className="contact-field">

                    <label htmlFor="phone">
                      Phone Number <span>*</span>
                    </label>

                    <div className="contact-input-wrap">
                      <Phone size={17} />

                      <input
                        id="phone"
                        type="tel"
                        name="phone"
                        placeholder="Enter your phone number"
                        value={formData.phone}
                        onChange={handleChange}
                        pattern="[0-9+\-\s()]{7,20}"
                        required
                      />
                    </div>

                  </div>

                  <div className="contact-field contact-full-width">

                    <label htmlFor="email">
                      Email Address
                    </label>

                    <div className="contact-input-wrap">
                      <Mail size={17} />

                      <input
                        id="email"
                        type="email"
                        name="email"
                        placeholder="Enter your email address"
                        value={formData.email}
                        onChange={handleChange}
                      />
                    </div>

                  </div>

                </div>

              </div>

              {/* SECTION 02 */}

              <div className="contact-form-section">

                <div className="contact-section-heading">
                  <span>02</span>
                  <h3>Event Details</h3>
                </div>

                <div className="contact-form-grid">

                  <div className="contact-field">

                    <label htmlFor="eventType">
                      Event Type <span>*</span>
                    </label>

                    <div className="contact-input-wrap contact-select-wrap">
                      <List size={17} />

                      <select
                        id="eventType"
                        name="eventType"
                        value={formData.eventType}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select event type</option>

                        {eventTypes.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>

                    </div>

                  </div>

                  <div className="contact-field">

                    <label htmlFor="eventDate">
                      Event Date <span>*</span>
                    </label>

                    <div className="contact-input-wrap">
                      <CalendarDays size={17} />

                      <input
                        id="eventDate"
                        type="date"
                        name="eventDate"
                        min={today}
                        value={formData.eventDate}
                        onChange={handleChange}
                        required
                      />
                    </div>

                  </div>

                  <div className="contact-field contact-full-width">

                    <label htmlFor="venue">
                      Event Venue / Location <span>*</span>
                    </label>

                    <div className="contact-input-wrap">
                      <MapPin size={17} />

                      <input
                        id="venue"
                        type="text"
                        name="venue"
                        placeholder="Enter event venue or location"
                        value={formData.venue}
                        onChange={handleChange}
                        required
                      />
                    </div>

                  </div>

                  <div className="contact-field">

                    <label htmlFor="guests">
                      Expected Guest Count <span>*</span>
                    </label>

                    <div className="contact-input-wrap">
                      <Users size={17} />

                      <input
                        id="guests"
                        type="number"
                        name="guests"
                        placeholder="Number of guests"
                        min="1"
                        value={formData.guests}
                        onChange={handleChange}
                        required
                      />
                    </div>

                  </div>

                  <div className="contact-field">

                    <label htmlFor="budget">
                      Estimated Budget
                    </label>

                    <div className="contact-input-wrap contact-select-wrap">
                      <Wallet size={17} />

                      <select
                        id="budget"
                        name="budget"
                        value={formData.budget}
                        onChange={handleChange}
                      >
                        <option value="">Select your budget</option>
                        <option value="Below ₹25,000">Below ₹25,000</option>
                        <option value="₹25,000 - ₹50,000">
                          ₹25,000 - ₹50,000
                        </option>
                        <option value="₹50,000 - ₹1,00,000">
                          ₹50,000 - ₹1,00,000
                        </option>
                        <option value="₹1,00,000 - ₹3,00,000">
                          ₹1,00,000 - ₹3,00,000
                        </option>
                        <option value="Above ₹3,00,000">
                          Above ₹3,00,000
                        </option>
                        <option value="Discuss later">
                          Discuss later
                        </option>
                      </select>

                    </div>

                  </div>

                </div>

              </div>

              {/* SECTION 03 */}

              <div className="contact-form-section">

                <div className="contact-section-heading">
                  <span>03</span>
                  <h3>Additional Requirements</h3>
                </div>

                <div className="contact-field">

                  <label htmlFor="requirements">
                    Tell us more about your celebration
                  </label>

                  <textarea
                    id="requirements"
                    name="requirements"
                    rows="5"
                    placeholder="Describe your ideas, theme, decoration preferences or other requirements..."
                    value={formData.requirements}
                    onChange={handleChange}
                  />

                </div>

              </div>

              {/* SUBMIT */}

              <button
                type="submit"
                className="contact-submit-button"
                disabled={loading || !whatsappNumber || submitting}
              >
                <Send size={19} />
                Send Enquiry via WhatsApp
                <ArrowRight size={19} />
              </button>

              <p className="contact-form-note">
                Your enquiry details will be prepared as a WhatsApp message
                for the business.
              </p>

            </form>

          </div>

          {/* GOOGLE MAP */}

          {mapURL && (
            <div className="contact-card contact-map-card">

              <iframe
                title="Business Location"
                src={mapURL}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />

            </div>
          )}

        </div>

        {/* RIGHT COLUMN */}

        <div className="contact-right-column">

          {/* GET IN TOUCH */}

          {(settings.phone ||
            settings.whatsapp ||
            settings.email ||
            settings.instagram ||
            settings.address) && (

            <div className="contact-card contact-info-card">

              <h2>Get in Touch</h2>

              {settings.phone && (
                <div className="contact-info-item">

                  <div className="contact-info-icon">
                    <Phone size={22} />
                  </div>

                  <div>
                    <h3>Call Us</h3>

                    <a href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}>
                      {settings.phone}
                    </a>
                  </div>

                </div>
              )}

              {settings.whatsapp && (
                <div className="contact-info-item">

                  <div className="contact-info-icon">
                    <MessageCircle size={22} />
                  </div>

                  <div>
                    <h3>WhatsApp</h3>

                    <button
                      type="button"
                      className="contact-text-link"
                      onClick={openWhatsApp}
                    >
                      {settings.whatsapp}
                    </button>
                  </div>

                </div>
              )}

              {settings.email && (
                <div className="contact-info-item">

                  <div className="contact-info-icon">
                    <Mail size={22} />
                  </div>

                  <div>
                    <h3>Email</h3>

                    <a href={`mailto:${settings.email}`}>
                      {settings.email}
                    </a>
                  </div>

                </div>
              )}

              {(settings.instagram || settings.instagram_url) && (
                <div className="contact-info-item">

                  <div className="contact-info-icon">
                    <span className="instagram-icon">IG</span>
                  </div>

                  <div>
                    <h3>Instagram</h3>

                    <a
                      href={instagramURL}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {settings.instagram || instagramURL}
                    </a>
                  </div>

                </div>
              )}

              {settings.address && (
                <div className="contact-info-item">

                  <div className="contact-info-icon">
                    <MapPin size={23} />
                  </div>

                  <div>
                    <h3>Our Location</h3>
                    <p>{settings.address}</p>
                  </div>

                </div>
              )}

            </div>
          )}

          {/* BUSINESS HOURS */}

          {(settings.weekday_hours || settings.sunday_hours) && (
            <div className="contact-card contact-hours-card">

              <div className="contact-hours-heading">
                <CalendarDays size={29} />
                <h2>Business Hours</h2>
              </div>

              {settings.weekday_hours && (
                <div className="contact-hours-row">
                  <span>Monday - Saturday</span>
                  <strong>{settings.weekday_hours}</strong>
                </div>
              )}

              {settings.sunday_hours && (
                <div className="contact-hours-row">
                  <span>Sunday</span>
                  <strong>{settings.sunday_hours}</strong>
                </div>
              )}

              {whatsappNumber && (
                <>
                  <div className="contact-hours-divider" />

                  <div className="contact-assistance-heading">
                    <Headphones size={31} />

                    <div>
                      <h3>Need Quick Assistance?</h3>
                      <p>
                        Chat with us on WhatsApp for faster responses.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="contact-whatsapp-button"
                    onClick={openWhatsApp}
                  >
                    <MessageCircle size={20} />
                    Chat on WhatsApp
                    <ArrowRight size={17} />
                  </button>
                </>
              )}

            </div>
          )}

        </div>

      </section>

      {/* BOTTOM BENEFITS */}

      <section className="contact-benefits">

        <div className="contact-benefit">
          <CalendarDays size={34} />
          <h3>Quick Response</h3>
          <p>We reply to all enquiries promptly.</p>
        </div>

        <div className="contact-benefit">
          <ShieldCheck size={34} />
          <h3>Trusted Service</h3>
          <p>Reliable event planning & rentals.</p>
        </div>

        <div className="contact-benefit">
          <MapPin size={34} />
          <h3>Local Support</h3>
          <p>Serving our local and nearby areas.</p>
        </div>

        <div className="contact-benefit">
          <Star size={34} />
          <h3>Custom Solutions</h3>
          <p>Flexible plans for every event.</p>
        </div>

      </section>

    </main>
  );
};

export default Contact;