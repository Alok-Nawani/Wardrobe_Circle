/**
 * Affiliate Deep-Link Generator Engine
 * Transforms missing closet style gaps into programmatic search URLs for
 * major Indian e-commerce networks, wrapped with affiliate network tracking IDs.
 */

/**
 * Sanitizes an item string for search URLs.
 * e.g., "Men's Lilac Pastel Kurta" -> "mens+lilac+pastel+kurta"
 * 
 * @param {string} itemString 
 * @returns {string} url-safe query
 */
const sanitizeItemString = (itemString) => {
  return itemString
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '+');
};

/**
 * Generates affiliate search links for various platforms.
 * 
 * @param {string} itemName - The name of the missing item (e.g. "Waterproof Chelsea Boots")
 * @param {string} [affId='wardrobecircle-21'] - The affiliate tracking ID (e.g. EarnKaro/Cuelinks id)
 * @returns {Object} Dictionary of affiliate URLs
 */
export const generateAffiliateLinks = (itemName, affId = 'wardrobecircle-21') => {
  const query = sanitizeItemString(itemName);

  // We wrap these with standard placeholder affiliate query parameters.
  // In production with EarnKaro or Cuelinks, these would be passed to the network's deep-link API.
  return {
    amazon:   `https://www.amazon.in/s?k=${query}&tag=${affId}`,
    flipkart: `https://www.flipkart.com/search?q=${query}&affid=${affId}`,
    myntra:   `https://www.myntra.com/search?q=${query}&utm_source=affiliate&utm_medium=${affId}`,
    meesho:   `https://www.meesho.com/search?q=${query}&af_sub1=${affId}`,
  };
};
