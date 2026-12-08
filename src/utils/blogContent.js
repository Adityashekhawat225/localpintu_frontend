export function blogBlocks(content = "") {
  return String(content).split(/\n+/).map(line => line.trim()).filter(Boolean).map((line, index) => {
    const heading = line.match(/^(#{2,3})\s+(.+)$/);
    return heading ? { type: "heading", level: heading[1].length, text: heading[2], id: `section-${index}` } : { type: "paragraph", text: line };
  });
}

export function blogContentWithoutFaq(content = "") {
  return String(content).replace(/(?:^|\n)#{2,3}\s*(?:frequently asked questions|faqs)\b[\s\S]*?(?=\n#{2}\s|$)/i, "").trim();
}

const correctedArticleLinks = new Map([
  ["/blogs/ac-not-cooling-safe-checks-jaipur", "/blogs/ac-repair-near-me-jaipur"],
  ["/blogs/ro-water-purifier-leaking-service-jaipur", "/blogs/ro-uninstallation-near-me"],
  ["/blogs/ro-water-purifier-low-flow-guide-jaipur", "/blogs/ro-service-near-me-jaipur"],
  ["/blogs/washing-machine-not-draining-jaipur", "/blogs/washing-machine-repair-vaishali-nagar"],
]);

export function inlineParts(value) {
  const parts = []; let end = 0;
  for (const match of String(value).matchAll(/\[([^\]]+)\]\(([^\s)]+)\)/g)) {
    if (match.index > end) parts.push({ text: value.slice(end, match.index) });
    const localPath = match[2].replace(/^https?:\/\/(?:www\.)?localpintu\.com(?=\/)/i, "").replace(/\/$/, "");
    const href = correctedArticleLinks.get(localPath) || match[2];
    const safe = /^https?:\/\//i.test(href) || /^\/(?!\/)/.test(href);
    parts.push({ text: match[1], ...(safe ? { href } : {}) });
    end = match.index + match[0].length;
  }
  if (end < value.length) parts.push({ text: value.slice(end) });
  return parts;
}

export const plainBlogText = value => blogBlocks(value).map(block => inlineParts(block.text).map(part => part.text).join("")).join(" ");

export function readBlogSnapshot(slug) {
  if (typeof document === "undefined") return null;
  try {
    const snapshot = JSON.parse(document.getElementById("blog-snapshot-data")?.textContent || "null");
    return snapshot?.slug === slug ? snapshot : null;
  } catch { return null; }
}
