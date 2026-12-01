import { equipmentsCollection } from "../config/db.js";
import { EQUIPMENT_SORTS } from "../utils/constants.js";

const MAX_LIMIT = 50;

/* Escapes the user's input so it is matched as plain text, then joins words with optional spaces/hyphens so "power tools" also matches "power-tools". */
function searchPattern(term) {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  return new RegExp(escaped.split(/\s+/).join("[\\s-]*"), "i");
}

/** Accepts `category=a,b` as well as repeated `category=a&category=b`. */
function readList(value) {
  const raw = Array.isArray(value) ? value : [value];

  return raw
    .flatMap((entry) => (entry ? String(entry).split(",") : []))
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function readNumber(value) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : null;
}

// GET /equipment-search — search, filter, sort and paginate the public marketplace entirely inside MongoDB; the client never fetches the whole catalogue.
export async function searchEquipments(req, res) {
  try {
    // Public marketplace: only approved listings are ever searchable.
    const query = { status: "approved" };

    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";

    if (search) {
      const pattern = searchPattern(search);

      query.$or = [
        { name: pattern },
        { description: pattern },
        { brand: pattern },
        { model: pattern },
        { category: pattern },
        { location: pattern },
      ];
    }

    const categories = readList(req.query.category);

    if (categories.length > 0) {
      query.category = { $in: categories };
    }

    const rentalTypes = readList(req.query.rentalType);

    if (rentalTypes.length > 0) {
      query.rentalType = { $in: rentalTypes };
    }

    const location =
      typeof req.query.location === "string" ? req.query.location.trim() : "";

    if (location) {
      query.location = searchPattern(location);
    }

    const minPrice = readNumber(req.query.minPrice);
    const maxPrice = readNumber(req.query.maxPrice);

    if (minPrice !== null || maxPrice !== null) {
      query.price = {};

      if (minPrice !== null) {
        query.price.$gte = minPrice;
      }

      if (maxPrice !== null) {
        query.price.$lte = maxPrice;
      }
    }

    if (req.query.available === "1" || req.query.available === "true") {
      query.isAvailable = { $ne: false };
    }

    const sort = EQUIPMENT_SORTS[req.query.sort] ?? EQUIPMENT_SORTS.newest;

    // Without paginate=true the endpoint keeps its original plain-array shape for older callers.
    if (req.query.paginate !== "true") {
      const items = await equipmentsCollection
        .find(query)
        .sort(sort)
        .toArray();

      return res.send(items);
    }

    const limit = Math.min(
      Math.max(Number.parseInt(req.query.limit, 10) || 9, 1),
      MAX_LIMIT
    );
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);

    const [total, items] = await Promise.all([
      equipmentsCollection.countDocuments(query),
      equipmentsCollection
        .find(query)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray(),
    ]);

    res.send({
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    res.status(500).send({
      message: "Failed to search equipment",
    });
  }
}
