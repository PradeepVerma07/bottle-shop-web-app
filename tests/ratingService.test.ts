import { parseCustomRating } from '../src/services/ratingService';
import { Metafield } from '../src/types/shopify';

describe('ratingService — custom.rating Metafield Parsing', () => {
  it('correctly parses standard Shopify JSON rating format', () => {
    const metafields: Metafield[] = [
      {
        namespace: 'custom',
        key: 'rating',
        value: '{"value":"4.8","scale_max":"5.0","review_count":24}',
      },
    ];

    const result = parseCustomRating(metafields);
    expect(result).not.toBeNull();
    expect(result?.value).toBe(4.8);
    expect(result?.scaleMax).toBe(5.0);
    expect(result?.formatted).toBe('4.8');
    expect(result?.reviewCount).toBe(24);
  });

  it('correctly parses plain numeric float string format', () => {
    const metafields: Metafield[] = [
      {
        namespace: 'custom',
        key: 'rating',
        value: '4.5',
      },
    ];

    const result = parseCustomRating(metafields);
    expect(result).not.toBeNull();
    expect(result?.value).toBe(4.5);
    expect(result?.scaleMax).toBe(5.0);
    expect(result?.formatted).toBe('4.5');
    // NEVER invent review count if not present
    expect(result?.reviewCount).toBeUndefined();
  });

  it('strictly ignores reviews.rating fallback namespace', () => {
    const metafields: Metafield[] = [
      {
        namespace: 'reviews',
        key: 'rating',
        value: '5.0',
      },
      {
        namespace: 'spr',
        key: 'reviews',
        value: '4.9',
      },
    ];

    const result = parseCustomRating(metafields);
    expect(result).toBeNull();
  });

  it('rejects out-of-bounds rating values', () => {
    const negativeRating: Metafield[] = [
      {
        namespace: 'custom',
        key: 'rating',
        value: '-1.5',
      },
    ];
    expect(parseCustomRating(negativeRating)).toBeNull();

    const excessiveRating: Metafield[] = [
      {
        namespace: 'custom',
        key: 'rating',
        value: '{"value":"6.2","scale_max":"5.0"}',
      },
    ];
    expect(parseCustomRating(excessiveRating)).toBeNull();
  });

  it('handles null, undefined, and empty metafield arrays gracefully', () => {
    expect(parseCustomRating(null)).toBeNull();
    expect(parseCustomRating(undefined)).toBeNull();
    expect(parseCustomRating([])).toBeNull();
    expect(parseCustomRating([{ namespace: 'custom', key: 'rating', value: '' }])).toBeNull();
  });
});
