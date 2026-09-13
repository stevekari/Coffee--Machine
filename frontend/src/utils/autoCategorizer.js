/**
 * Automatic Transaction Categorization Engine
 * Maps keywords, merchant names, and descriptions to standard budget categories.
 */

export const CATEGORY_RULES = [
  {
    category: "Food & Dining",
    icon: "🍔",
    color: "#f97316",
    keywords: [
      "coffee", "cafe", "starbucks", "dunkin", "costa", "restaurant", "dinner", "lunch",
      "breakfast", "brunch", "pizza", "burger", "mcdonald", "kfc", "subway", "domino",
      "tacobell", "sushi", "bakery", "bar", "pub", "beer", "wine", "drinks", "food",
      "supermarket", "grocery", "groceries", "walmart", "target", "costco", "aldi",
      "lidl", "carrefour", "mercadona", "tesco", "kroger", "trader", "whole foods"
    ]
  },
  {
    category: "Transportation",
    icon: "🚗",
    color: "#3b82f6",
    keywords: [
      "uber", "lyft", "bolt", "taxi", "cab", "bus", "train", "metro", "subway",
      "tram", "railway", "airline", "flight", "ryanair", "easyjet", "delta", "fuel",
      "gas", "petrol", "diesel", "shell", "bp", "total", "chevron", "parking", "toll"
    ]
  },
  {
    category: "Shopping & Tech",
    icon: "🛍️",
    color: "#ec4899",
    keywords: [
      "amazon", "ebay", "apple", "google", "microsoft", "electronics", "clothes",
      "clothing", "zara", "h&m", "nike", "adidas", "shoes", "mall", "store",
      "hardware", "software", "gadget", "laptop", "phone"
    ]
  },
  {
    category: "Housing & Utilities",
    icon: "🏠",
    color: "#8b5cf6",
    keywords: [
      "rent", "mortgage", "electric", "electricity", "water", "gas bill", "wifi",
      "internet", "broadband", "telecom", "utility", "repair", "home", "ikea"
    ]
  },
  {
    category: "Entertainment & Subs",
    icon: "🎬",
    color: "#eab308",
    keywords: [
      "netflix", "spotify", "disney", "hulu", "hbo", "cinema", "movie", "theater",
      "concert", "ticket", "game", "steam", "playstation", "xbox", "nintendo", "gym", "fitness"
    ]
  },
  {
    category: "Health & Medical",
    icon: "💊",
    color: "#14b8a6",
    keywords: [
      "pharmacy", "medicine", "doctor", "dentist", "hospital", "clinic", "health",
      "drugs", "care", "wellness", "therapy", "optician"
    ]
  },
  {
    category: "Salary & Income",
    icon: "💰",
    color: "#22c55e",
    keywords: [
      "salary", "paycheck", "bonus", "dividend", "interest", "refund", "freelance",
      "client payment", "stripe", "paypal receive", "deposit", "wage"
    ]
  }
];

export function autoCategorize(text) {
  if (!text || typeof text !== "string") return null;
  const clean = text.toLowerCase().trim();

  for (const rule of CATEGORY_RULES) {
    for (const kw of rule.keywords) {
      if (clean.includes(kw)) {
        return rule.category;
      }
    }
  }

  return null;
}

export function autoCategorizeMeta(text) {
  if (!text || typeof text !== "string") return null;
  const clean = text.toLowerCase().trim();

  for (const rule of CATEGORY_RULES) {
    for (const kw of rule.keywords) {
      if (clean.includes(kw)) {
        return {
          category: rule.category,
          icon: rule.icon,
          color: rule.color,
          isIncome: rule.category === "Salary & Income"
        };
      }
    }
  }

  return null;
}

export function getCategoryMeta(categoryName) {
  const match = CATEGORY_RULES.find((r) => r.category.toLowerCase() === (categoryName || "").toLowerCase());
  return match || { category: categoryName || "General", icon: "🏷️", color: "#f97316" };
}
