// custom.rating Metafield Parser & Validator
// Requirements:
// - Read custom.rating exclusively
// - Parse supported Shopify metafield formats (JSON rating format or raw float string)
// - Validate numeric values and scale (0.0 to 5.0)
// - Hide blank or invalid scores
// - Never invent review counts
// - Never use reviews.rating as fallback

import { Metafield, ParsedRating } from '../types/shopify';

export function parseCustomRating(
  metafields?: (Metafield | null)[] | null
): ParsedRating | null {
  if (!metafields || !Array.isArray(metafields)) {
    return null;
  }

  // Look ONLY for namespace: "custom", key: "rating"
  const ratingField = metafields.find(
    (m) => m && m.namespace === 'custom' && m.key === 'rating'
  );

  if (!ratingField || !ratingField.value || typeof ratingField.value !== 'string') {
    return null;
  }

  const rawValue = ratingField.value.trim();
  if (!rawValue) {
    return null;
  }

  let numericValue: number | null = null;
  let scaleMax = 5.0;
  let reviewCount: number | undefined = undefined;

  // Format 1: Shopify JSON rating object e.g. {"value":"4.8","scale_max":"5.0"}
  if (rawValue.startsWith('{') && rawValue.endsWith('}')) {
    try {
      const parsed = JSON.parse(rawValue);
      if (parsed && typeof parsed === 'object') {
        const val = parseFloat(parsed.value ?? parsed.rating);
        const max = parseFloat(parsed.scale_max ?? parsed.scaleMax ?? '5.0');
        if (!isNaN(val)) {
          numericValue = val;
        }
        if (!isNaN(max) && max > 0) {
          scaleMax = max;
        }
        // ONLY assign reviewCount if genuinely provided in the metafield JSON, NEVER invent
        if (typeof parsed.review_count === 'number' && parsed.review_count >= 0) {
          reviewCount = parsed.review_count;
        }
      }
    } catch {
      // JSON parse error, ignore and fall through
    }
  }

  // Format 2: Direct float/decimal string e.g. "4.8"
  if (numericValue === null) {
    const directFloat = parseFloat(rawValue);
    if (!isNaN(directFloat)) {
      numericValue = directFloat;
    }
  }

  // Validation: must be numeric and within legitimate 0 to scaleMax bounds
  if (numericValue === null || isNaN(numericValue)) {
    return null;
  }

  if (numericValue < 0 || numericValue > scaleMax) {
    return null; // Invalid out-of-bounds score
  }

  return {
    value: Math.round(numericValue * 10) / 10,
    scaleMax,
    reviewCount,
    formatted: numericValue.toFixed(1),
  };
}
