import type { BrandState } from '../types/brand';
import { DEFAULT_THEME } from './themePresets';

import heroCampaignImg from '../assets/images/jog_hero_campaign_1798367550337.jpg';
import shirtsEditorialImg from '../assets/images/jog_shirts_editorial_1798367552796.jpg';
import trousersEditorialImg from '../assets/images/jog_trousers_editorial_1798367552219.jpg';
import denimEditorialImg from '../assets/images/jog_denim_editorial_1798367553476.jpg';
import craftEditorialImg from '../assets/images/jog_editorial_craft_1798007359229.jpg';
import storeInteriorImg from '../assets/images/jog_store_interior_1798367552502.jpg';
import storeDetailImg from '../assets/images/jog_store_detail_1798367579631.jpg';
import storeRackImg from '../assets/images/jog_store_rack_1798367602001.jpg';
import storeTableImg from '../assets/images/jog_store_table_1798367604550.jpg';

import prodShirtIvoryImg from '../assets/images/prod_shirt_ivory_1798367576686.jpg';
import prodShirtSlateImg from '../assets/images/prod_shirt_slate_1798367574999.jpg';
import prodTrouserSandImg from '../assets/images/prod_trouser_sand_1798367578481.jpg';
import prodTrouserOliveImg from '../assets/images/prod_trouser_olive_1798367577767.jpg';
import prodDenimIndigoImg from '../assets/images/prod_denim_indigo_1798367578598.jpg';
import prodDenimCharcoalImg from '../assets/images/prod_denim_charcoal_1798367578354.jpg';

import heroShirtStripedImg from '../assets/images/hero_shirt_striped.png';
import heroShirtIvoryImg from '../assets/images/hero_shirt_ivory.png';
import heroShirtCharcoalImg from '../assets/images/hero_shirt_charcoal.png';

export const INITIAL_BRAND_STATE: BrandState = {
  content: {
    brandName: 'JOG',
    fullName: "John O' Groats",
    logoImage: undefined,
    heroImage: heroShirtStripedImg,
    heroEyebrow: "JOG – John O' Groats · Men's Clothing",
    heroHeadline: 'Designed for Everyday Confidence.',
    heroStatement:
      'A focused men’s clothing collection bringing together style, comfort, and everyday versatility across Casual Shirts, Cotton Trousers, and Denim.',
    heroSlides: [
      {
        id: 'slide-1',
        image: heroShirtStripedImg,
        eyebrow: "JOG – John O' Groats · Men's Clothing",
        headline: 'Designed for Everyday Confidence.',
        statement:
          'Bringing together style, comfort, and everyday versatility across Casual Shirts, Cotton Trousers, and Denim.',
        ctaLabel: 'Explore Collections',
        ctaRoute: '/collections',
      },
      {
        id: 'slide-2',
        image: heroShirtIvoryImg,
        eyebrow: '01 · Casual Shirts',
        headline: 'Everyday Style. Refined Details.',
        statement:
          'Versatile casual shirts presented with attention to overall look, fit, finishing, and comfort.',
        ctaLabel: 'View Casual Shirts',
        ctaRoute: '/collections/casual-shirts',
      },
      {
        id: 'slide-3',
        image: heroShirtCharcoalImg,
        eyebrow: 'Physical Retail Presence',
        headline: 'Four Stores Across Tamil Nadu.',
        statement:
          'Visit JOG in Komarapalayam, Sankagiri, Edappadi, and Sathyamangalam to experience the collections in person.',
        ctaLabel: 'Our Stores',
        ctaRoute: '/stores',
      },
    ],
    editorialCampaignImage: denimEditorialImg,
    editorialHeadline: 'A Focused Wardrobe for Everyday Wear.',
    editorialStatement:
      'JOG centres its collection on three dependable categories — Casual Shirts, Cotton Trousers, and Denim — designed to complement different everyday occasions with a clean, composed appearance.',
    philosophyHeadline: 'Designed for Everyday Confidence.',
    philosophyBody:
      "JOG – John O' Groats is a men's clothing brand focused on bringing together style, comfort and everyday versatility. With a focused collection of Casual Shirts, Cotton Trousers and Denim, JOG presents clothing designed to complement different everyday occasions.",
    philosophySecondary:
      'Our focus is on product presentation, wearable styles and clothing that makes everyday dressing simple and confident. Explore our collections online and experience JOG at our physical retail stores.',
    philosophyImage: craftEditorialImg,
    socialHandle: 'jog_john_o_groats',
    instagramUrl: 'https://www.instagram.com/jog_john_o_groats/',
    socialImages: [
      heroCampaignImg,
      shirtsEditorialImg,
      trousersEditorialImg,
      denimEditorialImg,
    ],
    contactEmail: undefined,
    contactPhone: undefined,
    headquarters: 'Tamil Nadu, India',
    regionLine: 'Namakkal · Salem · Erode Districts',
  },
  collections: [
    {
      id: 'col-casual-shirts',
      slug: 'casual-shirts',
      name: 'Casual Shirts',
      headline: 'Everyday Style. Refined Details.',
      shortDescription:
        'Discover the JOG collection of casual shirts, designed to bring together a refined appearance and everyday versatility.',
      editorialStory:
        'Each style is presented with attention to its overall look, fit, finishing and comfort. From relaxed everyday dressing to smart casual occasions, JOG casual shirts offer versatile styling for different moments. Explore a collection that brings together contemporary style and practical everyday wear.',
      coverImage: shirtsEditorialImg,
      galleryImages: [shirtsEditorialImg, prodShirtIvoryImg, prodShirtSlateImg],
      visible: true,
      featured: true,
      sortOrder: 1,
    },
    {
      id: 'col-cotton-trousers',
      slug: 'cotton-trousers',
      name: 'Cotton Trousers',
      headline: 'Comfort in Every Detail.',
      shortDescription:
        'Explore JOG cotton trousers, designed for versatile everyday dressing with a clean and refined appearance.',
      editorialStory:
        'Discover styles that complement casual shirts and everyday outfits, offering a balance of comfort, fit and practical styling. The collection focuses on wearable designs that suit different occasions while maintaining a neat and confident appearance.',
      coverImage: trousersEditorialImg,
      galleryImages: [trousersEditorialImg, prodTrouserSandImg, prodTrouserOliveImg],
      visible: true,
      featured: true,
      sortOrder: 2,
    },
    {
      id: 'col-denim',
      slug: 'denim',
      name: 'Denim',
      headline: 'Timeless Denim. Everyday Character.',
      shortDescription:
        'Explore the JOG denim collection, featuring versatile styles designed for everyday wear.',
      editorialStory:
        'From casual combinations to more defined everyday looks, denim offers a dependable wardrobe essential with lasting styling versatility. Discover different denim styles through the JOG product collection.',
      coverImage: denimEditorialImg,
      galleryImages: [denimEditorialImg, prodDenimIndigoImg, prodDenimCharcoalImg],
      visible: true,
      featured: true,
      sortOrder: 3,
    },
  ],
  products: [
    {
      id: 'prod-shirt-ivory',
      slug: 'ivory-textured-casual-shirt',
      name: 'Ivory Textured Casual Shirt',
      category: 'Casual Shirts',
      collectionIds: ['col-casual-shirts'],
      description:
        'Long-sleeve casual shirt in a soft ivory textured cotton finish with a clean collar and tonal buttons.',
      composition: '100% Cotton',
      fitNote: 'Regular tailored silhouette for effortless everyday wear.',
      careNote: 'Gentle machine wash cold. Hang dry in shade.',
      colours: [
        { name: 'Ivory', hex: '#F3EFE4' },
      ],
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      images: [prodShirtIvoryImg, shirtsEditorialImg],
      featured: true,
      isNewArrival: true,
      published: true,
      createdAt: '2026-12-20T09:00:00.000Z',
    },
    {
      id: 'prod-shirt-slate',
      slug: 'slate-blue-oxford-shirt',
      name: 'Slate Blue Oxford Shirt',
      category: 'Casual Shirts',
      collectionIds: ['col-casual-shirts'],
      description:
        'Classic button-down oxford shirt in muted slate blue, designed to transition cleanly from daytime errands to smart casual evenings.',
      composition: '100% Cotton Oxford',
      fitNote: 'Composed regular fit with single chest pocket.',
      careNote: 'Machine wash cold with similar colours.',
      colours: [
        { name: 'Slate Blue', hex: '#5D7082' },
      ],
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      images: [prodShirtSlateImg, shirtsEditorialImg],
      featured: true,
      isNewArrival: false,
      published: true,
      createdAt: '2026-12-19T09:00:00.000Z',
    },
    {
      id: 'prod-trouser-sand',
      slug: 'sand-cotton-trousers',
      name: 'Sand Cotton Trousers',
      category: 'Cotton Trousers',
      collectionIds: ['col-cotton-trousers'],
      description:
        'Tailored cotton chino trousers in warm sand beige with a clean pressed crease and versatile everyday drape.',
      composition: 'Cotton Twill',
      fitNote: 'Mid-rise tapered leg designed for comfort and polish.',
      careNote: 'Wash cold inside out. Warm iron if needed.',
      colours: [
        { name: 'Sand', hex: '#CBB89D' },
      ],
      sizes: ['28', '30', '32', '34', '36'],
      images: [prodTrouserSandImg, trousersEditorialImg],
      featured: true,
      isNewArrival: true,
      published: true,
      createdAt: '2026-12-18T09:00:00.000Z',
    },
    {
      id: 'prod-trouser-olive',
      slug: 'olive-cotton-trousers',
      name: 'Olive Cotton Trousers',
      category: 'Cotton Trousers',
      collectionIds: ['col-cotton-trousers'],
      description:
        'Straight-cut everyday cotton trousers in muted olive green, easy to pair with neutral shirts and footwear.',
      composition: 'Cotton Twill',
      fitNote: 'Clean straight fit with tailored waistband.',
      careNote: 'Gentle cold wash. Dry in shade.',
      colours: [
        { name: 'Olive', hex: '#63684E' },
      ],
      sizes: ['28', '30', '32', '34', '36'],
      images: [prodTrouserOliveImg, trousersEditorialImg],
      featured: true,
      isNewArrival: false,
      published: true,
      createdAt: '2026-12-17T09:00:00.000Z',
    },
    {
      id: 'prod-denim-indigo',
      slug: 'indigo-straight-denim',
      name: 'Indigo Straight Denim',
      category: 'Denim',
      collectionIds: ['col-denim'],
      description:
        'Deep indigo straight-leg denim crafted for reliable structure and timeless everyday styling.',
      composition: 'Cotton Denim',
      fitNote: 'Classic straight fit from hip to hem.',
      careNote: 'Wash cold sparingly to preserve deep indigo tone.',
      colours: [
        { name: 'Raw Indigo', hex: '#1F3047' },
      ],
      sizes: ['28', '30', '32', '34', '36'],
      images: [prodDenimIndigoImg, denimEditorialImg],
      featured: true,
      isNewArrival: true,
      published: true,
      createdAt: '2026-12-16T09:00:00.000Z',
    },
    {
      id: 'prod-denim-charcoal',
      slug: 'charcoal-washed-denim',
      name: 'Charcoal Washed Denim',
      category: 'Denim',
      collectionIds: ['col-denim'],
      description:
        'Slim-straight washed charcoal denim offering an understated monochrome alternative to classic blue jeans.',
      composition: 'Cotton Denim',
      fitNote: 'Slim-straight everyday fit.',
      careNote: 'Machine wash cold inside out.',
      colours: [
        { name: 'Charcoal Wash', hex: '#4B4B4D' },
      ],
      sizes: ['28', '30', '32', '34', '36'],
      images: [prodDenimCharcoalImg, denimEditorialImg],
      featured: true,
      isNewArrival: false,
      published: true,
      createdAt: '2026-12-15T09:00:00.000Z',
    },
  ],
  stores: [
    {
      id: 'store-01',
      code: '01',
      name: 'JOG Komarapalayam',
      locality: 'Komarapalayam',
      district: 'Namakkal District',
      state: 'Tamil Nadu',
      country: 'India',
      landmark: 'Near State Bank',
      address: 'Near State Bank, Komarapalayam, Namakkal District, Tamil Nadu.',
      addressConfirmed: true,
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Near+State+Bank+Komarapalayam+Namakkal+Tamil+Nadu',
      images: [storeInteriorImg],
      description:
        'Physical retail location presenting the JOG men’s collection of Casual Shirts, Cotton Trousers, and Denim.',
    },
    {
      id: 'store-02',
      code: '02',
      name: 'JOG Sankagiri',
      locality: 'Sankagiri',
      district: 'Salem District',
      state: 'Tamil Nadu',
      country: 'India',
      landmark: 'Opposite Bhuvaneshwari Hospital',
      address: 'Opposite Bhuvaneshwari Hospital, Sankagiri, Salem District, Tamil Nadu.',
      addressConfirmed: true,
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Opposite+Bhuvaneshwari+Hospital+Sankagiri+Salem+Tamil+Nadu',
      images: [storeDetailImg],
      description:
        'Physical retail location in Sankagiri showcasing Casual Shirts, Cotton Trousers, and Denim.',
    },
    {
      id: 'store-03',
      code: '03',
      name: 'JOG Edappadi',
      locality: 'Edappadi',
      district: 'Salem District',
      state: 'Tamil Nadu',
      country: 'India',
      landmark: 'Opposite Government Hospital (GH)',
      address: 'Opposite Government Hospital (GH), Edappadi, Salem District, Tamil Nadu.',
      addressConfirmed: true,
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Opposite+Government+Hospital+Edappadi+Salem+Tamil+Nadu',
      images: [storeRackImg],
      description:
        'Physical retail location in Edappadi presenting the JOG men’s clothing collection.',
    },
    {
      id: 'store-04',
      code: '04',
      name: 'JOG Sathyamangalam',
      locality: 'Sathyamangalam',
      district: 'Erode District',
      state: 'Tamil Nadu',
      country: 'India',
      landmark: 'Opposite Chettinad Hotel',
      address: 'Opposite Chettinad Hotel, Sathyamangalam, Erode District, Tamil Nadu.',
      addressConfirmed: true,
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Opposite+Chettinad+Hotel+Sathyamangalam+Erode+Tamil+Nadu',
      images: [storeTableImg],
      description:
        'Physical retail location in Sathyamangalam showcasing Casual Shirts, Cotton Trousers, and Denim.',
    },
  ],
  enquiries: [],
  unassignedMedia: [],
  theme: DEFAULT_THEME,
};
