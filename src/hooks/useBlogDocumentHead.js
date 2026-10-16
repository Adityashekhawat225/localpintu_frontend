import { useEffect } from "react";

// React 19 hoists Helmet tags but does not adopt the fallback tags in index.html.
// Suspend only those static tags while a blog route owns its document metadata.
export function useBlogDocumentHead() {
  useEffect(() => {
    const fallbackTags = [...document.head.querySelectorAll('[data-rh="true"]')];
    fallbackTags.forEach((tag) => tag.remove());
    // RouteSeo owns subsequent pages; restoring a snapshot would leak its
    // article canonical and robots directives into the next route.
  }, []);
}
