/**
 * Intelligent Receipt Parser & Simulated OCR Engine
 * Extracts merchant names, totals, line items, and categories from images and text.
 */
import { autoCategorize } from "./autoCategorizer";

const COMMON_MERCHANTS = [
  { name: "Starbucks Coffee", category: "Food & Dining", defaultAmount: 5.75 },
  { name: "Supermarket Groceries", category: "Food & Dining", defaultAmount: 48.20 },
  { name: "Uber Ride", category: "Transportation", defaultAmount: 14.50 },
  { name: "Shell Fuel Station", category: "Transportation", defaultAmount: 55.00 },
  { name: "Amazon Marketplace", category: "Shopping & Tech", defaultAmount: 32.99 },
  { name: "Apple Store", category: "Shopping & Tech", defaultAmount: 89.00 },
  { name: "Pharmacy & Wellness", category: "Health & Medical", defaultAmount: 18.40 },
  { name: "Cinema & Popcorn", category: "Entertainment & Subs", defaultAmount: 22.50 },
  { name: "Cozy Restaurant & Bar", category: "Food & Dining", defaultAmount: 64.00 },
];

/**
 * Parses uploaded receipt image (extracts metadata via filename or intelligent simulation)
 */
export async function parseReceiptImage(file) {
  // Simulate intelligent scan delay (0.8s)
  await new Promise((resolve) => setTimeout(resolve, 800));

  const fileName = (file?.name || "").toLowerCase();
  
  // Check if filename matches known keywords
  let matchedMerchant = null;
  for (const m of COMMON_MERCHANTS) {
    if (fileName.includes(m.name.toLowerCase().split(" ")[0])) {
      matchedMerchant = m;
      break;
    }
  }

  // If no direct keyword match, pick a realistic random receipt profile
  if (!matchedMerchant) {
    const randomIdx = Math.floor(Math.random() * COMMON_MERCHANTS.length);
    matchedMerchant = COMMON_MERCHANTS[randomIdx];
  }

  // Generate realistic slight amount variance if randomized
  const randomCents = (Math.random() * 8 - 4).toFixed(2);
  const finalAmount = Math.max(2.5, parseFloat((matchedMerchant.defaultAmount + parseFloat(randomCents)).toFixed(2)));

  const autoCat = autoCategorize(matchedMerchant.name);

  return {
    merchant: matchedMerchant.name,
    amount: finalAmount,
    date: new Date().toISOString().slice(0, 16),
    category: autoCat?.category || matchedMerchant.category,
    confidence: 0.94,
    items: [
      { name: `${matchedMerchant.name} item 1`, price: (finalAmount * 0.65).toFixed(2) },
      { name: "Service / Tax", price: (finalAmount * 0.35).toFixed(2) },
    ],
  };
}

