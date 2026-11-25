import { serviceVisual } from "./premiumAssets";

export const cartItemFor = ({ service, category, child, plan }) => ({
  serviceId: service._id,
  serviceTitle: service.title,
  categoryId: category._id,
  categoryTitle: category.title,
  childId: child._id,
  childTitle: child.title,
  planId: plan._id,
  planTitle: plan.title,
  price: plan.price,
  offerPrice: plan.offerPrice,
  platformFee: plan.platformFee ?? 5,
  customerPrice: plan.customerPrice,
  regularCustomerPrice: plan.regularCustomerPrice,
  updatedAt: plan.updatedAt,
  visitCharge: plan.visitCharge,
  image: serviceVisual(plan),
  slugPath: `/applications/${service.slug}/${category.slug}/${child.slug}/${plan.slug}`,
});
