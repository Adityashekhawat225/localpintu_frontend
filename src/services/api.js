import { API_BASE } from "./apiConfig";
import applianceCovers from "../data/jaipurApplianceCovers.json";
const buildUrl=(path,params)=>{const url=new URL(`${API_BASE}${path}`,typeof window!=="undefined"?window.location.origin:"http://localhost");Object.entries(params||{}).forEach(([key,value])=>{if(value!==undefined&&value!==null&&value!=="")url.searchParams.set(key,value)});return url.toString()};
const wait=(milliseconds)=>new Promise(resolve=>window.setTimeout(resolve,milliseconds));
const fetchWithRetry = async (url, options, attempts, timeoutMs = 15000) => {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, { ...options, signal: controller.signal });
      // Retry temporary gateway failures once; repeating an application 500
      // only delays the error and adds load to an already failing endpoint.
      if (![502, 503, 504].includes(response.status) || attempt === attempts - 1) return response;
      await response.body?.cancel();
    } catch (error) {
      if (controller.signal.aborted) throw new Error("Request timed out. Please try again.", { cause: error });
      if (attempt === attempts - 1) throw error;
    } finally {
      clearTimeout(timeout);
    }
    await wait(350);
  }
  throw new Error("Request failed");
};
const request=async(method,path,data,config={},withCustomerAuth=true)=>{const headers={...(config.headers||{})};if(withCustomerAuth&&typeof localStorage!=="undefined"){try{const token=JSON.parse(localStorage.getItem("localpintu-auth")||"{}").token;if(token)headers.Authorization=`Bearer ${token}`}catch{/* malformed legacy session */}}const options={method,headers,cache:"default"};if(data!==undefined&&method!=="GET"){if(data instanceof FormData)options.body=data;else{headers["Content-Type"]="application/json";options.body=JSON.stringify(data)}}const response=await fetchWithRetry(buildUrl(path,config.params),options,method==="GET"?2:1,config.timeoutMs);const payload=response.status===204?{}:await response.json().catch(()=>({}));if(!response.ok){const error=new Error(payload?.message||`Request failed (${response.status})`);error.status=response.status;error.code=payload?.code;throw error}return{data:payload}};
const publicPrefixes=["/appliance-services","/pricing-settings","/service-categories","/child-services","/service-plans","/products","/offers","/states","/cities","/areas","/pincodes","/blogs"];
const publicGetCache=new Map(),publicGetInFlight=new Map(),PUBLIC_GET_TTL=60*1000;
const cachedGet=(path,config)=>{
  const isPublic=publicPrefixes.some(prefix=>path.startsWith(prefix));
  if(!isPublic)return request("GET",path,undefined,config);
  const key=buildUrl(path,config?.params);
  if(!publicGetCache.has(key)){try{const saved=JSON.parse(sessionStorage.getItem("public-api:"+key)||"null");if(saved&&Date.now()-saved.time<300000)publicGetCache.set(key,saved);}catch{/* Storage is optional. */}}
  const cached=publicGetCache.get(key);
  if(cached&&Date.now()-cached.time<PUBLIC_GET_TTL)return Promise.resolve(cached.response);
  if(publicGetInFlight.has(key))return cached&&Date.now()-cached.time<300000?Promise.resolve(cached.response):publicGetInFlight.get(key);
  const pending=request("GET",path,undefined,config,!/^\/(?:pricing-settings|blogs|appliance-services|service-categories|child-services|service-plans)(?:\/|$)/.test(path)).then(response=>{const entry={time:Date.now(),response};publicGetCache.set(key,entry);try{sessionStorage.setItem("public-api:"+key,JSON.stringify(entry))}catch{/* Storage is optional. */}return response}).catch(error=>{if(cached&&Date.now()-cached.time<300000)return cached.response;throw error}).finally(()=>publicGetInFlight.delete(key));
  publicGetInFlight.set(key,pending);
  if(cached&&Date.now()-cached.time<300000){void pending.catch(()=>{});return Promise.resolve(cached.response);}
  return pending;
};
const apiClient={get:cachedGet,post:(path,data,config)=>request("POST",path,data,config),put:(path,data,config)=>request("PUT",path,data,config),patch:(path,data,config)=>request("PATCH",path,data,config),delete:(path,config)=>request("DELETE",path,undefined,config)};
const technicianClient={get:(path,config)=>request("GET",path,undefined,config,false),post:(path,data,config)=>request("POST",path,data,config,false),patch:(path,data,config)=>request("PATCH",path,data,config,false)};
const unwrap = (response, key) => response.data?.[key] || [];

const activeOnly = (items) =>
  items.filter((item) => item.isActive !== false);

// Share one request across all visible catalogue sections. The short cache
// avoids repeated slow loads while still showing admin catalogue changes soon.
const getFreshCatalog = async (path, key) =>
  activeOnly(unwrap(await apiClient.get(path), key));

// The production catalogue may contain legacy embedded artwork, making the
// top-level service response several megabytes. Keep navigation and booking
// usable while that response finishes; these stable root ids are also used by
// the category relations returned by the API.
const applianceServiceFallback = [
  { _id: "6a5ef95f6b1283cb5f75f2fb", title: "Appliance Repair", slug: "appliance-repair", shortDescription: "Appliance repair, service and installation at your doorstep.", isActive: true },
  { _id: "6a6b04f6b997d83af98da51c", title: "Home Repair", slug: "home-repair", shortDescription: "Painter, carpenter, plumber and electrician services for your home.", isActive: true },
];

/* ============================
   PUBLIC APIs
============================ */

export const getPricingSettings = async () =>
  (await apiClient.get("/pricing-settings", { params: { view: "pricing" } })).data.data;

export const readPricingSettings = () => { try {const entry=publicGetCache.get(buildUrl("/pricing-settings",{view:"pricing"})) || JSON.parse(sessionStorage.getItem("public-api:"+buildUrl("/pricing-settings",{view:"pricing"}))||"null");return entry&&Date.now()-entry.time<300000?entry.response.data.data:null;}catch{return null;} };
export const getSiteSettings = async () => {
 const data=(await request("GET","/pricing-settings",undefined,{params:{view:"site",_fresh:Date.now()}},false)).data.data;
 return Object.fromEntries(Object.entries(data||{}).map(([key,value])=>[key,typeof value==="string"&&value.startsWith("/api/pricing-settings/assets/")?new URL(value,API_BASE).href:value]));
};

export const getApplianceServices = async () =>
  Promise.race([
    getFreshCatalog("/appliance-services", "services").then((services) => services.length ? services : applianceServiceFallback).catch(() => applianceServiceFallback),
    wait(1800).then(() => applianceServiceFallback),
  ]);

export const getTrendingServices = async () =>
  activeOnly(unwrap(await apiClient.get("/appliance-services/trending"), "services"));

export const getServiceCategories = async () =>
  activeOnly(unwrap(await apiClient.get("/service-categories", { params: { view: "storefront" } }), "serviceCategories"));

export const getChildServices = async () =>
  activeOnly(unwrap(await apiClient.get("/child-services", { params: { view: "storefront" } }), "childServices"));

export const getServicePlans = async () =>
  // Keep the catalogue response lightweight. ServicePlanImage loads each
  // existing Admin image from the dedicated image endpoint and retains its
  // bundled fallback if that image is unavailable.
  activeOnly(unwrap(await apiClient.get("/service-plans", { params: { view: "storefront" } }), "servicePlans"));

export const getServicePlan = async (id) =>
  (await apiClient.get(`/service-plans/${encodeURIComponent(id)}`)).data.servicePlan;

export const getFreshServicePlans = async () =>
  activeOnly(unwrap(await request("GET", "/service-plans", undefined, { params: { view: "storefront", _fresh: Date.now() } }, false), "servicePlans"));

export const getProducts = async (params = {}) =>
  activeOnly(unwrap(await apiClient.get("/products", { params }), "products"));

export const getOffers = async (params = {}) =>
  unwrap(await apiClient.get("/offers", { params }), "offers");

export const validateOffer = async (payload) =>
  unwrap(await apiClient.post("/offers/validate", payload), "validation");

export const getStates = async () =>
  activeOnly(
    unwrap(await apiClient.get("/states"), "states")
  );

export const getCities = async () =>
  activeOnly(
    unwrap(await apiClient.get("/cities"), "cities")
  );

export const getAreas = async () =>
  activeOnly(
    unwrap(await apiClient.get("/areas"), "areas")
  );

export const getPincodes = async () =>
  unwrap(await apiClient.get("/pincodes"), "pincodes");

export const checkAreaAvailability = async ({ areaId, stateId, cityId, pincodeId, pincode }) =>
  (await apiClient.get("/areas/availability", { params: { areaId, stateId, cityId, pincodeId, pincode } })).data;

/* ==================================
   LIVE LOCATION API (NEW)
================================== */

export const findNearestArea = async ({
  latitude,
  longitude,
  pincode,
}) =>
  (
    await apiClient.post("/areas/nearest", {
      latitude: Number(latitude),
      longitude: Number(longitude),
      ...(pincode ? { pincode } : {}),
    })
  ).data;

export const compareLocationWithAdminData = async ({
  latitude,
  longitude,
}) =>
  (
    await apiClient.post("/areas/compare-location", {
      latitude: Number(latitude),
      longitude: Number(longitude),
    })
  ).data;

const publicJournalBlogs = (blogs) => activeOnly(blogs).filter((blog) => blog.slug !== "ro-installation-service-jaipur");

export const getBlogs = async () => {
  const { addJaipurJournalGuides } = await import("../data/jaipurJournalGuides");
  return addJaipurJournalGuides(publicJournalBlogs(unwrap(await apiClient.get("/blogs"), "blogs")));
};

export const getBlogBySlug = async (slug) => {
  if (Object.hasOwn(applianceCovers, slug)) {
    const { getJaipurApplianceGuide } = await import("../data/jaipurApplianceGuides");
    return getJaipurApplianceGuide(slug) || null;
  }
  const { getMovingGuide } = await import("../data/jaipurMovingGuides");
  const { getJaipurDriverGuide } = await import("../data/jaipurJournalGuides");
  return getMovingGuide(slug) || getJaipurDriverGuide(slug) || (await apiClient.get(`/blogs/slug/${encodeURIComponent(slug)}`)).data.blog || null;
};

export const getLatestBlogs = async () =>
  publicJournalBlogs(unwrap(await apiClient.get("/blogs/latest"), "blogs"));

export const bySlug = (items, slug) =>
  items.find((item) => String(item.slug).toLowerCase() === String(slug).toLowerCase());

export const byId = (items, id) =>
  items.find((item) => item._id === id);

export const createBooking = async (payload) =>
  (
    await apiClient.post("/bookings", payload, { timeoutMs: 60000 })
  ).data?.booking;

export const createRazorpayOrder = async (bookingIds) =>
  (await apiClient.post("/payments/razorpay/order", { bookingIds })).data;

export const verifyRazorpayPayment = async (payload) =>
  (await apiClient.post("/payments/razorpay/verify", payload)).data;

export const initiatePayuPayment = async (bookingIds) =>
  (await apiClient.post("/payments/payu/initiate", { bookingIds })).data;

export const getBookingById = async (id) =>
  (
    await apiClient.get(`/bookings/${id}`)
  ).data?.booking || null;

export const login = async (payload) =>
  (
    await apiClient.post("/auth/login", payload)
  ).data;

export const verifyLoginOtp = async (payload) =>
  (await apiClient.post("/auth/login/verify-otp", payload)).data;

export const logout = async () =>
  (
    await apiClient.post("/auth/logout")
  ).data;

export const getProfile = async () =>
  (
    await apiClient.get("/auth/profile")
  ).data.customer;

export const updateProfile = async (payload) =>
  (
    await apiClient.put("/auth/profile", payload)
  ).data.customer;
  export const changePassword = async (payload) =>
  (
    await apiClient.put("/auth/change-password", payload)
  ).data;

export const getMyBookings = async () =>
  (
    await apiClient.get("/bookings/my")
  ).data.bookings || [];

export const cancelMyBooking = async (id, reason = "Cancelled by customer") =>
  (await apiClient.patch(`/bookings/${encodeURIComponent(id)}/cancel`, { reason })).data.booking;

const SLOT_CONFIG_KEY = "localpintu-slot-settings:" + API_BASE;
let slotConfigPending;
export function readCheckoutSlotSettings() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(SLOT_CONFIG_KEY));
    return Date.now() - saved.savedAt < 5 * 60 * 1000 && Array.isArray(saved.value?.enabledSlots) ? saved.value : null;
  } catch { return null; }
}
export function getCheckoutSlotSettings() {
  if (slotConfigPending) return slotConfigPending;
  slotConfigPending = request("GET", "/bookings/slot-settings", undefined, {}, false).then(response => {
    if (!Array.isArray(response.data.enabledSlots)) throw new Error("Slot settings unavailable");
    try { sessionStorage.setItem(SLOT_CONFIG_KEY, JSON.stringify({ savedAt: Date.now(), value: response.data })); } catch { /* Optional cache. */ }
    return response.data;
  }).finally(() => { slotConfigPending = null; });
  return slotConfigPending;
}
const slotRequests = new Map();
export const getSlotAvailability = (selection) => {
  const params = { ...selection, view: "checkout" };
  const key = buildUrl("/bookings/slot-availability", params);
  if (slotRequests.has(key)) return slotRequests.get(key);
  // Reuse concurrent reads only. Always revalidate after login or a new visit.
  const pending = request("GET", "/bookings/slot-availability", undefined, { params }, false)
    .then(response => response.data.slots || [])
    .finally(() => slotRequests.delete(key));
  slotRequests.set(key, pending);
  return pending;
};

/* ==================================
   TECHNICIAN API
================================== */

export const technicianLogin = async (payload) =>
  (
    await technicianClient.post(
      "/technicians/login",
      payload
    )
  ).data;

export const technicianMyJobs = async (token) =>
  (
    await technicianClient.get(
      "/technicians/me/jobs",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )
  ).data.jobs || [];

export const technicianJobAction = async (
  token,
  id,
  action
) =>
  (
    await technicianClient.patch(
      `/technicians/me/jobs/${id}/${action}`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )
  ).data.job;

export const technicianLogout = async (token) =>
  (
    await technicianClient.post(
      "/technicians/logout",
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )
  ).data;

/* ==================================
   EXPORT
================================== */

export default apiClient;



export const getFaultApproval = async id => (await apiClient.get(`/bookings/${encodeURIComponent(id)}/fault-approval`)).data;
export const declineFaultApproval = async (id, requestId) => (await apiClient.post(`/bookings/${encodeURIComponent(id)}/fault-approval/decline`, { requestId })).data;
