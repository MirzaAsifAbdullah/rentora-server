
export const RESERVING_RENTAL_STATUSES = [
  "pending",
  "confirmed",
  "active",
  "needs_review",
];

export const EQUIPMENT_SORTS = {
  newest: { createdAt: -1, _id: -1 },
  "price-asc": { price: 1, _id: 1 },
  "price-desc": { price: -1, _id: -1 },
};
