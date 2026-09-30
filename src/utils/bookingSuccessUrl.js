const slugify = (value) => String(value || "")
  .normalize("NFKD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .trim()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-+|-+$/g, "");

export const bookingSuccessUrl = (bookingId, { category, subService, plan } = {}) => {
  const id = encodeURIComponent(String(bookingId || ""));
  const slugs = [category, subService, plan].map(slugify);
  return slugs.every(Boolean)
    ? `/booking-success/${slugs.map(encodeURIComponent).join("/")}/${id}`
    : `/booking-success/${id}`;
};
