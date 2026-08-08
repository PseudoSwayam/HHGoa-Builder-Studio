import { nanoid } from 'nanoid';

/**
 * Creates a URL-friendly slug from a name and appends a short unique identifier.
 * Example: slugifyName("Swayam") -> "swayam-a8f3"
 */
export function generateSlug(name: string): string {
  // 1. Lowercase
  // 2. Remove accents/diacritics
  // 3. Replace spaces with hyphens
  // 4. Remove all non-word characters
  // 5. Trim hyphens
  const baseSlug = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
  
  // Append a short 4-character random suffix
  const suffix = nanoid(4).toLowerCase();
  
  return baseSlug ? `${baseSlug}-${suffix}` : suffix;
}
