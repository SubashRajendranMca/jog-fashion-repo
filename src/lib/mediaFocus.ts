/**
 * Art-directed focal points derived from actual image compositions
 * so subjects are never awkwardly cropped across responsive aspect ratios.
 */
export function getCollectionFocusClass(slug?: string): string {
  switch (slug) {
    case 'casual-shirts':
      // Subject stands right-of-center against courtyard wall
      return 'object-[58%_18%]';
    case 'cotton-trousers':
      // Mid-stride trouser silhouette fills center-lower frame
      return 'object-[50%_55%]';
    case 'denim':
      // Subject leans against left concrete pillar
      return 'object-[41%_20%]';
    default:
      return 'object-top';
  }
}

export function getProductFocusClass(category?: string, isSecondary = false): string {
  if (isSecondary) {
    const normalized = (category ?? '').toLowerCase();
    if (normalized.includes('shirt')) return 'object-[58%_18%]';
    if (normalized.includes('trouser')) return 'object-[50%_55%]';
    if (normalized.includes('denim')) return 'object-[41%_20%]';
  }
  const normalized = (category ?? '').toLowerCase();
  if (normalized.includes('trouser') || normalized.includes('denim')) {
    // Full waist-to-shoe studio shots frame best centered
    return 'object-center';
  }
  return 'object-top';
}

export function getHeroSlideFocusClass(index: number): string {
  if (index === 1) return 'object-[58%_18%]';
  if (index === 2) return 'object-center';
  return 'object-[50%_18%]';
}

export function getSocialFocusClass(index: number): string {
  switch (index) {
    case 0:
      return 'object-[50%_18%]';
    case 1:
      return 'object-[58%_18%]';
    case 2:
      return 'object-[50%_55%]';
    case 3:
      return 'object-[41%_20%]';
    default:
      return 'object-top';
  }
}
