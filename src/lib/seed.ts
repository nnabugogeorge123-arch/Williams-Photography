import type { Category, Package, SiteContent } from './types';

export const seedCategories: Category[] = [
  {
    id: 'cat-girls-birthday',
    slug: 'girls-birthday',
    name: 'Indoor (Girls Birthdays)',
    tagline: 'High-contrast studio birthday portraits',
    group_tag: 'indoor',
    cover_image: '/images/cat-girls-birthday.jpg',
    sort_order: 1,
    active: true,
  },
  {
    id: 'cat-boys-indoor',
    slug: 'boys-indoor',
    name: 'Boys Indoor Photoshoot',
    tagline: 'Tailored studio lighting & sharp framing',
    group_tag: 'indoor',
    cover_image: '/images/cat-boys-indoor.jpg',
    sort_order: 2,
    active: true,
  },
  {
    id: 'cat-prewedding',
    slug: 'prewedding',
    name: 'Indoor Prewedding Photoshoot',
    tagline: 'Intimate editorial portraits for couples',
    group_tag: 'prewedding',
    cover_image: '/images/cat-prewedding.jpg',
    sort_order: 3,
    active: true,
  },
  {
    id: 'cat-convocation',
    slug: 'convocation',
    name: 'Convocation Indoor Packages (Boys and Girls)',
    tagline: 'Boys & Girls graduation studio portraits',
    group_tag: 'milestone',
    cover_image: '/images/cat-convocation.jpg',
    sort_order: 4,
    active: true,
  },
  {
    id: 'cat-kiddies',
    slug: 'kiddies',
    name: 'Kiddies Indoor Photoshoot',
    tagline: 'Warm, patient studio sessions for children',
    group_tag: 'milestone',
    cover_image: '/images/cat-kiddies.jpg',
    sort_order: 5,
    active: true,
  },
  {
    id: 'cat-girls-outdoor',
    slug: 'girls-outdoor',
    name: 'Girls Outdoor Photoshoot',
    tagline: 'Golden hour architectural & natural light',
    group_tag: 'outdoor',
    cover_image: '/images/cat-girls-outdoor.jpg',
    sort_order: 6,
    active: true,
  },
  {
    id: 'cat-boys-lifestyle',
    slug: 'boys-lifestyle',
    name: 'Boys Lifestyle Photoshoot',
    tagline: 'Urban editorial & lifestyle portraiture',
    group_tag: 'outdoor',
    cover_image: '/images/cat-boys-lifestyle.jpg',
    sort_order: 7,
    active: true,
  },
];

function pkg(
  id: string,
  category_id: string,
  outfit_count: number,
  edited_images: number,
  price_ngn: number,
  sort_order: number,
  label?: string
): Package {
  return {
    id,
    category_id,
    name:
      label ??
      `${outfit_count} Outfit${outfit_count > 1 ? 's' : ''} (${edited_images} edited pictures)`,
    outfit_count,
    edited_images,
    price_ngn,
    image: null,
    sort_order,
    active: true,
  };
}

export const seedPackages: Package[] = [
  pkg('pkg-gb-1', 'cat-girls-birthday', 1, 4, 35000, 1),
  pkg('pkg-gb-2', 'cat-girls-birthday', 2, 6, 55000, 2),
  pkg('pkg-gb-3', 'cat-girls-birthday', 3, 9, 75000, 3),

  pkg('pkg-bi-1', 'cat-boys-indoor', 1, 4, 40000, 1, '1 Outfit (4 Pictures)'),
  pkg('pkg-bi-2', 'cat-boys-indoor', 2, 6, 55000, 2, '2 Outfits (6 Pictures)'),

  pkg('pkg-pw-1', 'cat-prewedding', 1, 4, 50000, 1),
  pkg('pkg-pw-2', 'cat-prewedding', 2, 8, 65000, 2),
  pkg('pkg-pw-3', 'cat-prewedding', 3, 9, 75000, 3, '3 Outfits (9 Pictures)'),
  pkg('pkg-pw-4', 'cat-prewedding', 3, 12, 85000, 4),

  pkg('pkg-cv-1', 'cat-convocation', 1, 4, 35000, 1),
  pkg('pkg-cv-2', 'cat-convocation', 2, 6, 55000, 2),
  pkg('pkg-cv-3', 'cat-convocation', 3, 9, 75000, 3),

  pkg('pkg-kd-1', 'cat-kiddies', 1, 4, 35000, 1),
  pkg('pkg-kd-2', 'cat-kiddies', 2, 6, 45000, 2),
  pkg('pkg-kd-3', 'cat-kiddies', 3, 9, 60000, 3),

  pkg('pkg-go-1', 'cat-girls-outdoor', 1, 4, 48500, 1),
  pkg('pkg-go-2', 'cat-girls-outdoor', 2, 6, 60000, 2),
  pkg('pkg-go-3', 'cat-girls-outdoor', 3, 9, 80000, 3),

  pkg('pkg-bl-1', 'cat-boys-lifestyle', 1, 4, 55000, 1),
  pkg('pkg-bl-2', 'cat-boys-lifestyle', 2, 6, 70000, 2),
  pkg('pkg-bl-3', 'cat-boys-lifestyle', 3, 9, 90000, 3),
];

export const seedSiteContent: SiteContent = {
  hero: {
    headline: 'Light. Form. Timeless Presence.',
    subheadline:
      'Minimalist gallery portraiture crafted with sculpted studio lighting and rich, high-contrast warmth.',
    ctaLabel: 'Book a Session',
    slides: [
      {
        id: 'hero-slide-1',
        image: '/images/hero-1.jpg',
        eyebrow: 'Port Harcourt Editorial Portrait & Film Studio',
        title: 'Light. Form. Timeless Presence.',
        sub: 'Minimalist gallery portraiture crafted with sculpted studio lighting and rich, high-contrast warmth.',
      },
      {
        id: 'hero-slide-2',
        image: '/images/hero-2.jpg',
        eyebrow: 'Prewedding & Couples',
        title: 'Two Stories. One Frame.',
        sub: 'Intimate editorial portraits for couples — quiet direction, deliberate light, unforgettable presence.',
      },
      {
        id: 'hero-slide-3',
        image: '/images/hero-3.jpg',
        eyebrow: 'Lifestyle & Editorial',
        title: 'Presence, Sculpted in Bronze.',
        sub: 'Urban lifestyle and studio sessions with magazine-grade framing, delivered in 5–7 days.',
      },
    ],
  },
  about: {
    title: 'My Photography Journey',
    tagline: 'Your Story, Our Perspective',
    paragraphs: [
      'My name is Williams Ndifreke Ephraim, and my journey into photography started with passion and a strong desire to create something meaningful.',
      'I didn’t start with everything figured out, and I didn’t have my parents or anyone to build the journey for me. I started from scratch, learning as I went. I had the opportunity to learn from my Boss DEPRINCE PHOTOGRAPHY who taught me photography for free, and I’m forever grateful for that opportunity. I also appreciate my boss for the knowledge, guidance, and experience that helped shape my skills.',
      'Over time, I developed a deeper love for capturing moments and creating images that people can look back on and appreciate.',
      'Photography has taught me patience, creativity, discipline, and the importance of constantly improving. I’m still learning, still exploring new techniques, and pushing myself to become better, especially in videography.',
      'Today, through WILLIAMS PHOTOGRAPHY, my goal is to create timeless images that tell stories, capture real emotions, and make every moment worth remembering.',
      'This is only the beginning of my journey.',
    ],
  },
  contact: {
    whatsappNumber: '2348152229716',
    whatsappDisplay: '08152229716',
    phoneDisplay: '07076450553',
    phoneHref: 'tel:+2347076450553',
    email: 'bookings@williamsphotography.ng',
    instagramHandle: '@williams_photography_.1',
    instagramUrl: 'https://www.instagram.com/williams_photography_.1',
    tiktokHandle: '@.williams.photography',
    tiktokUrl: 'https://www.tiktok.com/@.williams.photography',
    location: 'Peter Odili Axis, Port Harcourt, Rivers State',
    note: 'Studio & on-location sessions booked online.',
  },
};