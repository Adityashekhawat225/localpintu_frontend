import { useEffect } from "react";

// React 19 hoists Helmet tags but does not adopt the fallback tags in index.html.
// Remove only marked static SEO fallback tags once React owns the document head.
// Also used by RouteSeo: otherwise public snapshots leak duplicate canonicals
// into normal routes and stale index directives into private/not-found routes.
export function useBlogDocumentHead() {
  useEffect(() => {
    const fallbackTags = [...document.head.querySelectorAll('[data-rh="true"]')];
    fallbackTags.forEach((tag) => tag.remove());
    // RouteSeo owns subsequent pages; restoring a snapshot would leak its
    // article canonical and robots directives into the next route.
  }, []);
}
