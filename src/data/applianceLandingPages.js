const catalogue = "/applications/appliance-repair";

export const applianceLandingPages = Object.fromEntries([
  ["ac-service-jaipur", "AC Service and Repair in Jaipur", "ac-repair-services", "Compare check-up, jet service, installation and uninstallation options for split and window ACs. If the AC is running but the room stays warm, choose a check-up before deciding whether cleaning or repair is needed.", "ac-service-in-jaipur", "When to book AC service"],
  ["washing-machine-repair-jaipur", "Washing Machine Repair in Jaipur", "washing-machine", "Compare check-up, installation and service options for your washing machine. Before a repair visit, note whether the fault occurs while filling, draining or spinning, and record the exact error code if one appears.", "washing-machine-service-in-jaipur", "Washing machine service guide"],
  ["refrigerator-repair-jaipur", "Refrigerator Repair in Jaipur", "refrigerator", "Compare refrigerator and deep-freezer check-up options. If a fridge is warming up, report whether the freezer is still cold and whether the issue started after moving or a power interruption.", "refrigerator-repair-near-me", "Prepare for a refrigerator repair visit"],
  ["ro-service-jaipur", "RO Water Purifier Service in Jaipur", "water-purifier", "Compare RO check-up, servicing and installation options. For a refill or water-flow issue, have the purifier model and the date of its last filter service ready for the visit.", "ro-installation", "RO installation checklist"],
  ["geyser-service-jaipur", "Geyser Service and Repair in Jaipur", "geyser", "Compare geyser check-up, servicing, installation and uninstallation options. For a repair check-up, report whether the issue is low flow, no hot water or a leak, and when it first appears.", "geyser-service-in-jaipur", "When to book geyser service"],
  ["chimney-service-jaipur", "Kitchen Chimney Service in Jaipur", "kitchen-chimney", "Compare cleaning and service options for wall-mounted and island chimneys. Before choosing a plan, check the chimney type and whether the issue is grease buildup, weak suction or unusual fan noise.", "kitchen-chimney-service-jaipur-baffle-filter-care", "Baffle-filter care guide"],
].map(([slug, heading, category, description, guide, guideLabel]) => [
  `/services/${slug}`,
  { heading, title: `${category === "washing-machine" ? "Book Washing Machine Repair in Jaipur" : heading} | LocalPintu`, description, booking: `${catalogue}?category=${category}`, guide: `/blogs/${guide}`, guideLabel },
]));

export const applianceBookingNote = "Choose your Jaipur location to check availability and see current plan prices. Review what the plan includes before booking. Any additional work or parts should be quoted for approval.";
