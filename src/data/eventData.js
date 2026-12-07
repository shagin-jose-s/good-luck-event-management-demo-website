// ==========================================
// AUTOMATIC EVENT IMAGE LOADER
// ==========================================

const allEventImages = import.meta.glob(
  "../assets/images/*/*.{jpg,jpeg,png,webp}",
  {
    eager: true,
    import: "default",
  }
);

// Get all images from a specific event folder
const getEventImages = (folderName) => {
  return Object.entries(allEventImages)
    .filter(([path]) => path.includes(`/images/${folderName}/`))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, image]) => image);
};


// ==========================================
// EVENT DETAILS
// ==========================================

const eventDetails = {

  "wedding-decor": {
    title: "Wedding Decor",
    subtitle: "Beautiful Decorations for Your Special Day",

    description:
      "Create unforgettable wedding moments with elegant decorations, beautiful floral arrangements and thoughtfully designed setups.",

    images: getEventImages("wedding-decor"),
  },

  "birthday-parties": {
    title: "Birthday Parties",
    subtitle: "Celebrate Every Birthday in Style",

    description:
      "Make birthdays extra special with creative themes, beautiful backdrops and stunning party decorations.",

    images: getEventImages("birthday-parties"),
  },

  "baby-showers": {
    title: "Baby Showers",
    subtitle: "Celebrate New Beginnings Beautifully",

    description:
      "Celebrate the joy of welcoming a little one with charming themes, elegant decorations and memorable setups.",

    images: getEventImages("baby-showers"),
  },

  "muhurtham-mandapam": {
    title: "Muhurtham Mandapam",
    subtitle: "Traditional Elegance for Your Wedding Ceremony",

    description:
      "Create a beautiful traditional setting for your special ceremony with elegant mandapam decorations and detailed arrangements.",

    images: getEventImages("muhurtham-mandapam"),
  },

  "company-events": {
    title: "Company Events",
    subtitle: "Professional Setups for Corporate Occasions",

    description:
      "Make your corporate gatherings memorable with professional event arrangements, elegant decorations and organized setups.",

    images: getEventImages("company-events"),
  },

  "grand-entrances": {
    title: "Grand Entrances",
    subtitle: "Make Every Entrance Unforgettable",

    description:
      "Create a stunning first impression with beautifully designed entrance decorations and welcoming arrangements.",

    images: getEventImages("grand-entrances"),
  },

};

export default eventDetails;