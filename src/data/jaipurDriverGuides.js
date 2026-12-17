import { setupLinks } from "./setupLinks.js";
﻿const service = '/applications/book-a-driver';
const topics = [
  {
    slug: 'hire-driver-in-jaipur', keyword: 'Hire Driver in Jaipur', subtitle: 'Book a Professional Driver for Your Car',
    summary: 'Compare Jaipur driver charges for 6, 8, 10 and 12 hours or an outstation trip. See what to confirm before handing over your car.',
    sections: [
      ['Choose a plan by trip type', 'For a local trip, choose among the 6-, 8- and 10-hour hourly packages or the 12-hour full-day plan. For travel outside Jaipur, start with the outstation option. List every stop and the time you need the car back before choosing.'],
      ['Prepare your car for the driver', 'Share the make, model and whether it is manual or automatic before confirming. At pickup, point out unfamiliar controls, the fuel level and parking instructions. Keep the vehicle documents available and agree where the keys will be returned. If the car is inside a gated property, use this [doorstep handover checklist](/blogs/driver-service-in-jaipur).'],
      ['Example itinerary', 'For a Mansarovar pickup, lunch in C-Scheme and an appointment in Raja Park, compare the time from first pickup to final drop-off. Include the appointment duration and leave time between stops. If you are meeting someone near the metro, give the station and an exact landmark. [Jaipur Metro’s station list](https://transport.rajasthan.gov.in/content/transportportal/en/metro-portal/passanger-information/station-contact-no.html) distinguishes Mansarovar, Railway Station and the walled-city stations.'],
    ],
    faq: [['Is a vehicle included?', 'The driver service is for travel in your own car.'], ['Which plan is for a trip beyond Jaipur?', 'Choose the outstation option and share the destination and return schedule before confirming.']],
    related: [1, 2, 3, 4, 5, 6], terms: 'professional driver for own car Jaipur, Jaipur driver hire options',
    alt: 'Car owner handing keys to a driver outside a Jaipur residence',
  },
  {
    slug: 'driver-service-in-jaipur', keyword: 'Driver Service in Jaipur', subtitle: 'Book a Trusted Driver at Your Doorstep',
    summary: 'Plan a doorstep driver pickup in Jaipur with a clear meeting point, arrival window and vehicle handover.',
    sections: [
      ['Give a pickup point the driver can find', 'Enter the exact Jaipur pincode and provide the building name, gate number or parking bay. For a gated society in Vaishali Nagar, tell the driver which entrance admits visitors and where you will meet them.'],
      ['Confirm who is arriving', 'Keep your booking reference and confirm which gate the driver should use. Match the arriving driver to the booking information before handing over your keys. If the gate or driver details change, ask LocalPintu to verify the booking. The [online booking guide](/blogs/car-driver-on-rent-in-jaipur) explains which details to save.'],
      ['Plan for a change in pickup', 'If your car moves from home to office parking, contact LocalPintu about the new address and time. In Vaishali Nagar, use the society gate or block number as well as the street name. For a pickup near Jaipur Railway Station, distinguish the railway entrance from the [nearby metro station](https://transport.rajasthan.gov.in/content/transportportal/en/metro-portal/passanger-information/station-contact-no.html) before confirming a meeting point.'],
    ],
    faq: [['Can the driver meet me in apartment parking?', 'Share gate and parking details when booking, and confirm where visitor access is possible.'], ['What should I do if the driver details differ?', 'Contact LocalPintu to verify the assignment before handing over your vehicle.']],
    related: [0, 6], terms: 'doorstep driver Jaipur, driver pickup at home Jaipur',
    alt: 'Driver arriving at the gate of a residential property in Jaipur',
  },
  {
    slug: 'personal-driver-in-jaipur', keyword: 'Personal Driver in Jaipur', subtitle: 'Hire a Driver for Daily Travel',
    summary: 'Plan driver bookings for office commutes, family appointments and other recurring trips in your own car in Jaipur.',
    sections: [
      ['Map your weekday travel', 'Write down the first pickup, each fixed arrival time and the last drop-off. If you leave Jagatpura at 8:30 a.m. and need a return from Malviya Nagar by 6 p.m., the example spans nine and a half hours. Ask whether the driver would wait or come back later and how that affects the booking window.'],
      ['Compare separate dates with a recurring arrangement', 'The catalogue offers hourly and full-day packages for local travel. For recurring office travel, send the dates, working days and usual pickup window in one request. Ask whether the same driver is available on each date and how changes are handled. Compare the [hourly booking windows](/blogs/hourly-driver-hire-in-jaipur) before planning split shifts or a long wait.'],
      ['Share the details a regular passenger needs', 'For a family appointment, specify the preferred entrance, any luggage and whether a passenger needs extra time to board. Share only the passenger details necessary to coordinate the trip.'],
    ],
    faq: [['Does a daily booking include a permanent driver?', 'Daily travel can be arranged using the available plans. Confirm any recurring arrangement separately with LocalPintu.'], ['How do I plan a commute with a long gap?', 'Ask how elapsed time is counted and compare plan lengths against the entire window from first pickup through final drop-off.']],
    related: [3, 4], terms: 'driver for daily commute Jaipur, driver for family appointments Jaipur',
    alt: 'Family preparing for a weekday trip in their car on a Jaipur residential lane',
  },
  {
    slug: 'hourly-driver-hire-in-jaipur', keyword: 'Hourly Driver Hire in Jaipur', subtitle: 'Book a Driver by the Hour',
    summary: 'Compare 6-, 8- and 10-hour Jaipur driver packages and choose a booking window for errands, meetings or local trips.',
    sections: [
      ['Choose from three hourly packages', 'LocalPintu lists 6-, 8- and 10-hour packages for driving your own car within Jaipur. The shortest listed package is six hours. Check the booking page for the current total and the terms for extending a trip.'],
      ['Count waiting and parking in your schedule', 'For a 10 a.m. Mansarovar pickup and a 5 p.m. return after two appointments, allow seven hours before adding a buffer. Eight hours is the first listed duration that covers that example. If the second appointment moves to a market near Badi Chaupar, agree where the driver can wait and allow time to walk to the pickup.'],
      ['Ask about changes before you leave', 'Confirm when the booking clock starts and how delayed appointments, waiting or added stops affect the total. Another provider may quote a different minimum duration, so compare the full amount for your actual schedule. If you expect to need more than ten hours, check the [12-hour local plan](/blogs/full-day-driver-service-in-jaipur) before booking.'],
    ],
    faq: [['Can I book a two-hour plan?', 'The shortest hourly driver package listed by LocalPintu is six hours.'], ['Can I use an hourly booking outside Jaipur?', 'The hourly plans are listed for local trips. For a destination outside Jaipur, review the outstation plan.']],
    related: [4, 5], terms: '6 hour driver Jaipur, 8 hour driver hire Jaipur, 10 hour driver Jaipur',
    alt: 'Driver and customer reviewing a multi-stop itinerary beside a parked sedan',
  },
  {
    slug: 'full-day-driver-service-in-jaipur', keyword: 'Full Day Driver Service in Jaipur', subtitle: 'Hire a Driver for 12 Hours',
    summary: 'Plan a 12-hour local driver booking in Jaipur for a family outing, event or day with several stops.',
    sections: [
      ['Plan around a 12-hour window', 'A full-day driver in Jaipur on this plan is booked for a 12-hour local window in your own car. A 9 a.m. start puts the 12-hour mark at 9 p.m. Put the final drop-off on your itinerary and confirm what happens if you run late. For a shorter city schedule, compare the [6-, 8- and 10-hour choices](/blogs/hourly-driver-hire-in-jaipur).'],
      ['Keep a flexible city itinerary', 'For a family day across Jal Mahal, a lunch stop and a stop in the walled city, flag the fixed reservations first. Allow time to reach a suitable pickup point after each visit, especially where the car cannot wait at the entrance. Find sightseeing stops in the [official Jaipur visitor guide](https://www.tourism.rajasthan.gov.in/jaipur.html).'],
      ['Agree on the final handover', 'Tell the driver if the trip ends at a different address. If you expect to leave an evening event at 8:30 p.m. on a 9 a.m. booking, the time remaining before a 9 p.m. end is 30 minutes. Allow for the walk to the pickup and the last drive. Agree who will receive the keys at the final stop.'],
    ],
    faq: [['How long is the full-day plan?', 'The listed full-day local plan is 12 hours.'], ['Does the full-day plan cover Ajmer?', 'Ajmer is outside Jaipur. Check the outstation option and confirm your route with LocalPintu.']],
    related: [3, 5], terms: '12 hour driver hire Jaipur, chauffeur for a day Jaipur',
    alt: 'Driver standing beside a parked car near Jal Mahal in Jaipur',
  },
  {
    slug: 'outstation-driver-service-in-jaipur', keyword: 'Outstation Driver Service in Jaipur', subtitle: 'Book a Driver for Outstation Trips',
    summary: 'Plan a Jaipur outstation driver booking for your own car and confirm route, trip days, waiting and incidental charges.',
    sections: [
      ['Send a complete itinerary', 'State the start, destination, intermediate stops and expected return. [Rajasthan Tourism’s suggested itineraries](https://www.tourism.rajasthan.gov.in/suggested-itineraries.html) list Jaipur to Pushkar via Ajmer as a roughly 140 km one-way leg. Use that as an itinerary reference. Estimate your own door-to-door distance and add stop time for an Ajmer visit, parking and the return drive before confirming a same-day booking.'],
      ['Confirm what the per-day quote covers', 'When comparing an outstation driver in Jaipur, use the same departure, return date and stops for every quote. LocalPintu lists outstation driver hire per day. Ask how a late return or overnight stay is counted and which costs are separate, including tolls, parking, meals and accommodation. Confirm arrangements for a one-way drop before paying.'],
      ['Prepare for a later return', 'Share a backup contact and agree on rest stops. For a multi-day trip, record the next morning’s meeting point and the planned return date. If the itinerary changes, confirm the revised schedule and any additional charges before extending.'],
    ],
    faq: [['Does outstation driver hire include a car?', 'The outstation service is for travel in your own car.'], ['Can I book an overnight trip?', 'Share the dates and full itinerary so LocalPintu can confirm availability and applicable terms.']],
    related: [0, 4], terms: 'outstation driver for own car Jaipur, Jaipur Ajmer Pushkar driver hire',
    alt: 'Driver and customer loading a weekend bag into an SUV near the Aravalli hills',
  },
  {
    slug: 'car-driver-on-rent-in-jaipur', keyword: 'Car Driver on Rent in Jaipur', subtitle: 'Book a Professional Driver Online',
    summary: 'Book a driver online for your own car in Jaipur and compare the plan, pickup details and total before confirming.',
    sections: [
      ['Select the trip category online', 'Open Book a Driver, choose a local hourly, full-day or outstation plan and check serviceability for your pickup location. Enter the schedule and verify that the plan matches the trip before checkout.'],
      ['Check the online booking summary', 'Review the plan duration, pickup address, booking time and payable total. If your pincode covers more than one neighbourhood, include the building and landmark in the pickup address. Share the transmission type with the booking team. Save the confirmation and use [LocalPintu support](/contact) if any detail needs changing.'],
      ['Compare driver hire with vehicle rental', 'In a driver-only booking, you supply the car. If you also need a vehicle, search for a car rental with a driver. When comparing a booking quote, check the plan length, pickup and expenses that are payable separately. Start with the [own-car plan comparison](/blogs/hire-driver-in-jaipur) if you are unsure which plan to select.'],
    ],
    faq: [['What information do I need to book online?', 'Prepare your pickup address, date, time, trip duration and car details. Include the destination for outstation travel.'], ['Can I change my booking after checkout?', 'Contact LocalPintu with your booking reference to confirm whether the address, time or plan can be changed.']],
    related: [0, 1], terms: 'book car driver online Jaipur, driver rental for own car Jaipur',
    alt: 'Car owner reviewing a driver booking on a phone beside a parked car',
  },
];

const searchTitles = [
  'Hire a Driver in Jaipur - Charges for Your Own Car',
  'Doorstep Driver Service in Jaipur: Pickup & Handover',
  'Personal Driver in Jaipur for Daily Commutes',
  'Hourly Driver Hire in Jaipur: 6, 8 or 10 Hours',
  'Full Day Driver Service in Jaipur: 12-Hour Plan',
  'Outstation Driver Service in Jaipur: Trip Planning',
  'Car Driver on Rent in Jaipur: Online Booking Steps',
];
const bookingQuestions = [
  ['Which driver plan should I choose for several local stops?', 'Count from pickup through the last drop-off, including time at each stop. Compare the 6-, 8- and 10-hour local plans with the 12-hour full-day option. Use the outstation option for travel outside Jaipur.'],
  ['What if the driver cannot enter my building?', 'Agree on a lawful, accessible meeting point nearby, such as the visitor gate. Give the driver a landmark and tell them where the car is parked.'],
  ['Can I request the same driver on two different days?', 'Share both dates and ask whether the same driver is available for each booking. Treat each date as unconfirmed until LocalPintu confirms it.'],
  ['How much time should I allow between errands?', 'Work backward from the final drop-off. Leave time for parking, walking to each stop and appointments that run late. Choose the next available duration if the expected finish comes too close to the end of the plan.'],
  ['Can a full-day booking end at a different location?', 'Share the planned final address before confirming, including who will receive the keys. Ask the booking team how the change affects the plan.'],
  ['What should an outstation quote explain?', 'Ask how trip days are counted and whether tolls, parking, meals and accommodation are separate. Share your start, destination and expected return before comparing the totals.'],
  ['Is the amount shown for the driver or for the car and driver?', 'LocalPintu driver hire is for your own car. Check the selected plan and the payable total before confirming, and ask which trip expenses are separate.'],
];
const bookingExamples = [
  "Start with your last drop-off time and work backward to the first pickup. A trip that takes seven elapsed hours fits the eight-hour option better than the six-hour option. Use the outstation plan when your itinerary leaves Jaipur.",
  "For a gated pickup, send a message such as: visitor gate B, car in basement parking, meet at the security desk at 9 a.m. Confirm who will meet the driver and where the keys will be returned before leaving.",
  "For two dates with the same commute, give the booking team each date and pickup window together. Ask whether the car must stay with you between journeys and whether the same driver can be assigned on both dates.",
  "For a pickup at 10 a.m. and a final drop at 5 p.m., the trip uses seven hours before delays. Compare the eight-hour option with the ten-hour option if a meeting may run late. Confirm how any extension is priced.",
  "For a 12-hour plan that starts at 11 a.m., the planned finish is 11 p.m. Allow for the time needed to collect passengers, reach the car and complete the last drop-off when planning an evening event.",
  "For a Jaipur–Ajmer–Pushkar return, send both stops and the return date in one message. Ask for a quote that states the driver charge, whether the trip crosses into a new booking day and who pays tolls, parking and any overnight expenses.",
  "Before confirming online, compare the checkout total against your selected trip length and route. Save the booking reference, then check that the pickup address and time in the confirmation match what you entered.",
];
const guides = topics.map(({ slug, keyword, summary, sections, faq, related, terms, alt }, index) => ({
  slug,
  title: searchTitles[index],
  category: 'Driver Service',
  focusKeyword: keyword,
  secondaryKeywords: terms,
  metaTitle: `${searchTitles[index]} | LocalPintu`,
  metaDescription: summary,
  excerpt: summary,
  image: `/media/blogs/${slug}-1200.webp`,
  imageAlt: alt,
  createdAt: '2026-12-02T00:00:00Z',
  isActive: true,
  content: [
    ...sections.flatMap(([heading, body]) => [`## ${heading}`, body]),
    '## Worked booking example', bookingExamples[index],
    '## Check availability and book',
    `[Book a driver in Jaipur](${service}) and check your pickup pincode and preferred time. For a trip that needs a custom itinerary, [contact LocalPintu](/contact) with your planned route and dates.`,
    '## Related driver booking guides',
    related.map(index => `- [${topics[index].keyword}](/blogs/${topics[index].slug})`).join('\n'),
    '## Frequently asked questions',
    ...[...faq, bookingQuestions[index]].flatMap(([question, answer]) => [`### ${question}`, answer]),
  ].join('\n\n'),
}));

const guideBySlug = new Map(guides.map(guide => [guide.slug, guide]));

export const getJaipurDriverGuide = slug => guideBySlug.get(slug);
export const driverGuideLinks = [...guides.map(({ slug, title }) => [slug, title]), ...setupLinks.driver];

export function addJaipurDriverGuides(blogs) {
  const slugs = new Set(blogs.map(blog => blog.slug));
  const titles = new Set(blogs.map(blog => blog.title?.trim().toLowerCase()));
  const additions = guides.filter((guide, index) => {
    const { keyword, subtitle } = topics[index];
    const previousTitle = `${keyword} – ${subtitle}`.toLowerCase();
    return !slugs.has(guide.slug) && !titles.has(guide.title.toLowerCase()) && !titles.has(previousTitle);
  });
  return [...additions, ...blogs];
}
