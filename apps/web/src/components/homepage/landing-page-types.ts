/**
 * Landing Page Content Types
 * These define the structure for each section of the editable landing page
 */

export interface HeroPosterItem {
  id: string;
  title: string;
  genre: string;
  rating: string;
  image: string;
  link?: string;
  ctaText?: string;
}

export interface HeroSection {
  headline: string;
  subtitle: string;
  posters: HeroPosterItem[];
  primaryCta: { text: string; href: string };
  secondaryCta: { text: string; href: string };
}

export interface DeviceFeatureItem {
  iconType: 'tv' | 'tablet' | 'phone' | 'laptop' | 'gamepad' | 'vr';
  title: string;
  desc: string;
}

export interface DeviceFeaturesSection {
  title: string;
  subtitle: string;
  features: DeviceFeatureItem[];
}

export interface WhyChooseFeature {
  title: string;
  desc: string;
}

export interface WhyChooseSection {
  title: string;
  features: WhyChooseFeature[];
}

export interface UniverseMiniPoster {
  title: string;
  image: string;
}

export interface UniverseCategory {
  name: string;
  slug: string;
  miniPosters: UniverseMiniPoster[];
}

export interface UniverseCategoriesSection {
  title: string;
  subtitle: string;
  cta: { text: string; href: string };
  categories: UniverseCategory[];
}

export interface GalleryMosaicItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  badge: string;
}

export interface GalleryMosaicSection {
  title: string;
  subtitle: string;
  items: GalleryMosaicItem[];
}

export interface FAQItem {
  id: string;
  num: string;
  question: string;
  answer: string;
}

export interface FAQSection {
  title: string;
  subtitle: string;
  items: FAQItem[];
}

export interface TestimonialItem {
  quote: string;
  author: string;
  role: string;
  avatar?: string;
}

export interface TestimonialsSection {
  title: string;
  items: TestimonialItem[];
}

export interface NewsletterSection {
  title: string;
  description: string;
  ctaText?: string;
}

export interface AppDownloadSection {
  title: string;
  description: string;
  appStoreUrl?: string;
  googlePlayUrl?: string;
  image?: string;
}

export interface FooterSection {
  companyName?: string;
  tagline?: string;
  copyright?: string;
  links?: Record<string, Array<{ label: string; href: string }>>;
  socialLinks?: Record<string, string>;
}

export interface LandingPageConfig {
  hero?: HeroSection;
  deviceFeatures?: DeviceFeaturesSection;
  whyAzeeboplus?: WhyChooseSection;
  universeCategories?: UniverseCategoriesSection;
  galleryMosaic?: GalleryMosaicSection;
  faq?: FAQSection;
  testimonials?: TestimonialsSection;
  newsletter?: NewsletterSection;
  appDownload?: AppDownloadSection;
  footer?: FooterSection;
}

// Default fallback data matching the current static implementation
export const DEFAULT_HERO_POSTERS: HeroPosterItem[] = [
  {
    id: 'p1',
    title: 'The Ember Queen',
    genre: 'Historical Epic',
    rating: '4.9',
    image: '/images/poster_ember_queen.webp',
  },
  {
    id: 'p2',
    title: 'Neo Lagos 2099',
    genre: 'Afro-Cyberpunk',
    rating: '4.8',
    image: '/images/poster_neo_lagos.webp',
  },
  {
    id: 'p3',
    title: 'King of Boys: Return',
    genre: 'Political Crime',
    rating: '5.0',
    image: '/images/posters/poster_01.jpg',
  },
  {
    id: 'p4',
    title: 'Shanty Town Saga',
    genre: 'Underworld Thriller',
    rating: '4.7',
    image: '/images/posters/poster_02.jpg',
  },
  {
    id: 'p5',
    title: 'Blood & Water Legacy',
    genre: 'Mystery Drama',
    rating: '4.8',
    image: '/images/posters/poster_03.jpg',
  },
  {
    id: 'p6',
    title: 'Jagun Jagun: Awakening',
    genre: 'Yoruba Epic',
    rating: '4.9',
    image: '/images/posters/poster_04.jpg',
  },
  {
    id: 'p7',
    title: 'Lekki Wives: Uncut',
    genre: 'High Society',
    rating: '4.6',
    image: '/images/posters/poster_05.jpg',
  },
  {
    id: 'p8',
    title: 'Aníkúlápó: Mystic',
    genre: 'Dark Fantasy',
    rating: '4.9',
    image: '/images/posters/poster_06.jpg',
  },
  {
    id: 'p9',
    title: 'The Black Book',
    genre: 'Revenge Thriller',
    rating: '4.8',
    image: '/images/posters/poster_07.jpg',
  },
  {
    id: 'p10',
    title: 'Brotherhood: Final Stand',
    genre: 'Heist Action',
    rating: '4.7',
    image: '/images/posters/poster_08.jpg',
  },
  {
    id: 'p11',
    title: 'Far From Home',
    genre: 'Teen Drama',
    rating: '4.7',
    image: '/images/posters/poster_09.jpg',
  },
  {
    id: 'p12',
    title: 'Abuja Hustlers Club',
    genre: 'Satirical Comedy',
    rating: '4.6',
    image: '/images/posters/poster_10.jpg',
  },
  {
    id: 'p13',
    title: 'Sisi Eko Nights',
    genre: 'Urban Romance',
    rating: '4.8',
    image: '/images/posters/poster_11.jpg',
  },
  {
    id: 'p14',
    title: 'Gangs of Lagos',
    genre: 'Gritty Action',
    rating: '4.9',
    image: '/images/posters/poster_12.jpg',
  },
  {
    id: 'p15',
    title: 'Bling Lagosians: All Stars',
    genre: 'Drama Comedy',
    rating: '4.7',
    image: '/images/posters/poster_13.jpg',
  },
  {
    id: 'p16',
    title: 'Oloture: The Run',
    genre: 'Investigative',
    rating: '4.8',
    image: '/images/posters/poster_14.jpg',
  },
  {
    id: 'p17',
    title: 'Lionheart: Dynasty',
    genre: 'Business Drama',
    rating: '4.7',
    image: '/images/posters/poster_15.jpg',
  },
  {
    id: 'p18',
    title: 'Glamour Girls: Midnight',
    genre: 'Glamour Noir',
    rating: '4.5',
    image: '/images/posters/poster_16.jpg',
  },
  {
    id: 'p19',
    title: 'Citation: Justice',
    genre: 'Legal Drama',
    rating: '4.9',
    image: '/images/posters/poster_17.jpg',
  },
  {
    id: 'p20',
    title: 'Ijakumo: Born Again',
    genre: 'Spiritual Thriller',
    rating: '4.6',
    image: '/images/posters/poster_18.jpg',
  },
  {
    id: 'p21',
    title: 'Sugar Rush: Heist',
    genre: 'Action Comedy',
    rating: '4.7',
    image: '/images/posters/poster_19.jpg',
  },
  {
    id: 'p22',
    title: 'Chief Daddy: The Will',
    genre: 'Family Comedy',
    rating: '4.6',
    image: '/images/posters/poster_20.jpg',
  },
  {
    id: 'p23',
    title: 'Wedding Party: Forever',
    genre: 'Romance Comedy',
    rating: '4.8',
    image: '/images/posters/poster_21.jpg',
  },
  {
    id: 'p24',
    title: 'The Trade: Kingpins',
    genre: 'Cartel Crime',
    rating: '4.9',
    image: '/images/posters/poster_22.jpg',
  },
];

export const DEFAULT_DEVICE_FEATURES: DeviceFeatureItem[] = [
  {
    iconType: 'tv',
    title: 'Smart TV',
    desc: 'Enjoy high-definition viewing on your big screen with full 4K UHD support.',
  },
  {
    iconType: 'tablet',
    title: 'Tablet',
    desc: 'Stream on the go with responsive touch controls and offline downloads.',
  },
  {
    iconType: 'phone',
    title: 'Smartphone',
    desc: 'Carry your universe everywhere. Optimized for portrait and landscape.',
  },
  {
    iconType: 'laptop',
    title: 'Laptops',
    desc: 'Full desktop streaming experience with theater mode and keyboard shortcuts.',
  },
  {
    iconType: 'gamepad',
    title: 'Gaming Consoles',
    desc: 'Stream right from your PlayStation, Xbox, or compatible console.',
  },
  {
    iconType: 'vr',
    title: 'VR Headsets',
    desc: 'Immersive 360° entertainment and virtual cinema experience.',
  },
];

export const DEFAULT_WHY_FEATURES: WhyChooseFeature[] = [
  {
    title: 'Fast & Smooth Streaming',
    desc: 'Enjoy instant access to ultra-high-definition streaming optimized for low-latency playback even on variable mobile connections.',
  },
  {
    title: 'Watch Anywhere',
    desc: 'Download your favorite movies and episodes for offline viewing across flights, road trips, or off-grid entertainment.',
  },
  {
    title: 'New Content Regularly',
    desc: 'Fresh Nollywood premieres, weekly reality show drops, live sports matches, and creator exclusives updated daily.',
  },
];

export const DEFAULT_UNIVERSE_CATEGORIES: UniverseCategory[] = [
  {
    name: 'Reality Universe',
    slug: '/reality',
    miniPosters: [
      { title: 'Big Brother', image: '/images/posters/poster_29.jpg' },
      { title: 'All Stars', image: '/images/posters/poster_30.jpg' },
      { title: 'Dating Naija', image: '/images/posters/poster_31.jpg' },
      { title: 'The Penthouse', image: '/images/posters/poster_32.jpg' },
    ],
  },
  {
    name: 'Movie Universe',
    slug: '/movies',
    miniPosters: [
      { title: 'The Ember Queen', image: '/images/poster_ember_queen.webp' },
      { title: 'Neo Lagos 2099', image: '/images/poster_neo_lagos.webp' },
      { title: 'King of Boys', image: '/images/posters/poster_01.jpg' },
      { title: 'Shanty Town', image: '/images/posters/poster_02.jpg' },
    ],
  },
  {
    name: 'Comedy Universe',
    slug: '/comedy',
    miniPosters: [
      { title: 'Basketmouth Live', image: '/images/posters/poster_21.jpg' },
      { title: 'Skit Makers NG', image: '/images/posters/poster_22.jpg' },
      { title: 'Laughter Therapy', image: '/images/posters/poster_23.jpg' },
      { title: 'Stand Up Special', image: '/images/posters/poster_24.jpg' },
    ],
  },
  {
    name: 'Sports Universe',
    slug: '/sports',
    miniPosters: [
      { title: 'Super Eagles', image: '/images/posters/poster_18.jpg' },
      { title: 'African Fight League', image: '/images/posters/poster_17.jpg' },
      { title: 'Premier Highlights', image: '/images/posters/poster_20.jpg' },
      { title: 'Afrobasket 2026', image: '/images/posters/poster_19.jpg' },
    ],
  },
  {
    name: 'Creator Universe',
    slug: '/creators',
    miniPosters: [
      { title: 'Afrobeats Sessions', image: '/images/posters/poster_25.jpg' },
      { title: 'Lagos Vlogger', image: '/images/posters/poster_26.jpg' },
      { title: 'Tech Pulse Africa', image: '/images/posters/poster_27.jpg' },
      { title: 'Cooking With Chef', image: '/images/posters/poster_28.jpg' },
    ],
  },
];

export const DEFAULT_GALLERY_ITEMS: GalleryMosaicItem[] = [
  {
    id: 'g1',
    title: 'Deep Cosmos',
    subtitle: 'Sci-Fi Universe',
    image: '/images/posters/poster_13.jpg',
    badge: 'POPULAR',
  },
  {
    id: 'g2',
    title: 'Neo Lagos 2099',
    subtitle: 'Cyberpunk Nollywood',
    image: '/images/poster_neo_lagos.webp',
    badge: 'TRENDING',
  },
  {
    id: 'g3',
    title: 'The Monolith',
    subtitle: 'Art & Culture',
    image: '/images/brand_hero.webp',
    badge: 'EXCLUSIVE',
  },
  {
    id: 'g4',
    title: 'Cybernetic Eko',
    subtitle: 'Animation',
    image: '/images/posters/poster_33.jpg',
    badge: 'NEW',
  },
  {
    id: 'g5',
    title: 'Survival Game',
    subtitle: 'High-Stakes Reality',
    image: '/images/posters/poster_34.jpg',
    badge: 'TOP SHOW',
  },
  {
    id: 'g6',
    title: 'Neon Velocity',
    subtitle: 'Retro Street Racing',
    image: '/images/posters/poster_12.jpg',
    badge: 'ACTION',
  },
  {
    id: 'g7',
    title: 'The Ember Queen',
    subtitle: 'Historical Epic',
    image: '/images/poster_ember_queen.webp',
    badge: 'ORIGINAL',
  },
  {
    id: 'g8',
    title: 'Golden Phoenix',
    subtitle: 'Afro-Mythology',
    image: '/images/posters/poster_14.jpg',
    badge: 'MUST WATCH',
  },
];

export const DEFAULT_FAQ_ITEMS: FAQItem[] = [
  {
    id: 'faq-1',
    num: '01',
    question: 'What is Azeebo+?',
    answer:
      'Azeebo+ is a premier African and global streaming platform combining cinema, reality TV voting, creator content, live concerts, and a rewards economy all in one seamless experience.',
  },
  {
    id: 'faq-2',
    num: '02',
    question: 'How much does Azeebo+ cost?',
    answer:
      'Azeebo+ offers free ad-supported viewing and premium tiers starting at ₦1,800/month (or $3.99/mo USD) with full 4K UHD, zero ads, and offline downloads.',
  },
  {
    id: 'faq-3',
    num: '03',
    question: 'What content is available on Azeebo+?',
    answer:
      'Thousands of Nollywood blockbusters, Hollywood hits, African reality TV, live sporting matches, comedy specials, music festivals, and creator livestreams.',
  },
  {
    id: 'faq-4',
    num: '04',
    question: 'How do I cancel my subscription?',
    answer:
      'You can cancel anytime in your Account Settings under Subscription with a single click. You will retain access until the end of your billing cycle.',
  },
  {
    id: 'faq-5',
    num: '05',
    question: 'Where can I watch Azeebo+?',
    answer:
      'Anywhere, anytime! We support iOS, Android, Smart TVs (Samsung, LG, Sony), Chromecast, Amazon Fire TV, and modern desktop web browsers.',
  },
  {
    id: 'faq-6',
    num: '06',
    question: 'Can I download content to watch offline?',
    answer:
      'Yes, with our mobile and tablet apps on iOS and Android, Premium subscribers can download up to 25 titles for offline travel and commute viewing.',
  },
  {
    id: 'faq-7',
    num: '07',
    question: 'How does the free trial work?',
    answer:
      'New members get 7 days of full Premium access with zero commitment. You can explore all 9 Universes before your first monthly charge.',
  },
  {
    id: 'faq-8',
    num: '08',
    question: 'What devices are compatible?',
    answer:
      'Azeebo+ works seamlessly across Apple iPhone & iPad, Android phones & tablets, Apple TV, Android TV, gaming consoles, and all major web browsers.',
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    quote:
      'The variety of African stories combined with international blockbusters makes Azeebo+ unmatched. The streaming quality is butter-smooth even on mobile data.',
    author: 'David O.',
    role: 'Product Lead • Lagos',
    avatar: '/images/placeholders/avatars/100x100_01.png',
  },
  {
    quote:
      "Azeebo+ has completely replaced other streaming services for our family. The reality voting and live events are unlike anything else we've experienced.",
    author: 'Sarah K.',
    role: 'Creative Director • London',
    avatar: '/images/placeholders/avatars/100x100_02.png',
  },
];

export const DEFAULT_NEWSLETTER: NewsletterSection = {
  title: 'Signup for the newsletter',
  description: 'Stay up to date with new releases, universe updates, and exclusive perks.',
  ctaText: 'Subscribe',
};

export const DEFAULT_APP_DOWNLOAD: AppDownloadSection = {
  title: 'Ready to Enter Your Universe?',
  description:
    'Movies. Comedy. Sports. Reality. Games. entertainment. And worlds waiting to be explored. Download the Azeebo+ app now and start your 7-day free trial today.',
  appStoreUrl: 'https://apps.apple.com/app/azeebo',
  googlePlayUrl: 'https://play.google.com/store/apps/details?id=com.azeebo',
  image: '/images/hand_phone_mockup.jpg',
};

export const DEFAULT_FOOTER: FooterSection = {
  companyName: 'Azeebo+',
  tagline: 'One Platform. Endless Universes.',
  copyright: '© 2026 Azeebo+. All rights reserved.',
  links: {
    Product: [
      { label: 'Movies', href: '/movies' },
      { label: 'Comedy', href: '/comedy' },
      { label: 'Reality TV', href: '/reality' },
      { label: 'Sports', href: '/sports' },
      { label: 'Games', href: '/games' },
    ],
    Company: [
      { label: 'About Us', href: '/about' },
      { label: 'Careers', href: '/careers' },
      { label: 'Press', href: '/press' },
      { label: 'Blog', href: '/blog' },
    ],
    Support: [
      { label: 'Help Center', href: '/support' },
      { label: 'Contact Us', href: '/contact' },
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
    ],
  },
  socialLinks: {
    twitter: 'https://twitter.com/azeebo',
    instagram: 'https://instagram.com/azeebo',
    facebook: 'https://facebook.com/azeebo',
    youtube: 'https://youtube.com/azeebo',
  },
};

export const DEFAULT_LANDING_PAGE_CONFIG: LandingPageConfig = {
  hero: {
    headline: 'One Platform. Endless Universes.',
    subtitle:
      'Discover movies, comedy, reality TV, sports, music, games, live entertainment, and immersive storyworlds—all in one place.',
    posters: DEFAULT_HERO_POSTERS,
    primaryCta: { text: 'Get Started', href: '/auth/register' },
    secondaryCta: { text: 'How it works', href: '#devices' },
  },
  deviceFeatures: {
    title: 'WE PROVIDE YOU STREAMING EXPERIENCE ACROSS VARIOUS DEVICES.',
    subtitle:
      'With Azeebo+, you can enjoy your favorite movies and TV shows anytime, anywhere. Our platform is designed to be compatible with a wide range of devices, ensuring that you never miss a moment of entertainment.',
    features: DEFAULT_DEVICE_FEATURES,
  },
  whyAzeeboplus: {
    title: 'WHY AZEEBO+',
    features: DEFAULT_WHY_FEATURES,
  },
  universeCategories: {
    title: 'EXPLORE OUR WIDE VARIETY OF CATEGORIES',
    subtitle: '',
    cta: { text: 'explore now', href: '/browse' },
    categories: DEFAULT_UNIVERSE_CATEGORIES,
  },
  galleryMosaic: {
    title: 'Enter A World Beyond The Screen',
    subtitle: '',
    items: DEFAULT_GALLERY_ITEMS,
  },
  faq: {
    title: 'FREQUENTLY ASKED QUESTIONS',
    subtitle: '',
    items: DEFAULT_FAQ_ITEMS,
  },
  testimonials: {
    title: 'Loved & trusted',
    items: DEFAULT_TESTIMONIALS,
  },
  newsletter: DEFAULT_NEWSLETTER,
  appDownload: DEFAULT_APP_DOWNLOAD,
  footer: DEFAULT_FOOTER,
};
