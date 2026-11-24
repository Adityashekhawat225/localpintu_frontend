export const BUSINESS_DEFAULTS = {
  businessName: "LocalPintu", phoneDisplay: "+91 70233 20977", phoneDial: "+917023320977",
  email: "info@localpintu.com",
  addressLine1: "11-12, 1st Floor, Coral Tower Opposite Ram Ratan Apartments, Narendra Nagar, Sodala",
  addressLine2: "Jaipur, Rajasthan 302019",
};

// Use the same public settings as the visible footer; never invent credentials,
// ratings, prices, opening hours or manufacturer relationships.
export function businessSchema(settings, site) {
  const addressLine = String(settings.addressLine2 || '');
  const postalCode = addressLine.match(/\b\d{6}\b/)?.[0];
  const sameAs = ['facebookUrl', 'instagramUrl', 'youtubeUrl', 'linkedinUrl']
    .map(key => settings[key]).filter(value => {
      try { return ['https:', 'http:'].includes(new URL(value).protocol); } catch { return false; }
    });
  return {
    '@context': 'https://schema.org', '@type': ['HomeAndConstructionBusiness', 'LocalBusiness'],
    '@id': `${site}/#business`, name: settings.businessName, url: site,
    logo: `${site}/localpintu-brand-v3.png`, image: `${site}/localpintu-brand-v3.png`,
    telephone: settings.phoneDial, email: settings.email,
    address: {
      '@type': 'PostalAddress', streetAddress: settings.addressLine1,
      ...(/\bJaipur\b/i.test(addressLine) ? { addressLocality: 'Jaipur' } : {}),
      ...(/\bRajasthan\b/i.test(addressLine) ? { addressRegion: 'Rajasthan', addressCountry: 'IN' } : {}),
      ...(postalCode ? { postalCode } : {}),
    },
    ...(sameAs.length ? { sameAs } : {}),
  };
}
