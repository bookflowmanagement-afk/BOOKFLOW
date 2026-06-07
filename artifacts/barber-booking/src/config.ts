/**
 * BarberBook — White-Label Client Config
 * =======================================
 * Edit this file to customise the app for each client.
 * Everything here is the only thing you need to change for a new shop.
 *
 * COLOR: the brand colour (gold by default) lives in src/index.css
 * Look for  --primary: 43 74% 49%;  and change those HSL numbers.
 * Use https://hslpicker.com to find the right values for the client's colour.
 */

const config = {
  /** The shop name — shown in the nav, booking header, emails, and page titles */
  shopName: "BarberBook",

  /** Short hero headline on the landing page (use \n for a line break) */
  tagline: "Precision Cuts.\nSeamless Booking.",

  /** Subtitle below the headline */
  subTagline:
    "Experience grooming at its finest. Pick your service, choose your barber, and secure your spot in seconds.",

  /** Currency symbol shown next to prices */
  currency: "£",

  /** Full address shown in footer / confirmation emails */
  address: "123 High Street, London, EC1A 1BB",

  /** Contact phone */
  phone: "+44 20 7946 0000",

  /** Social links — set to "" to hide */
  socials: {
    instagram: "https://instagram.com/barberbook",
    facebook: "",
  },
};

export default config;
