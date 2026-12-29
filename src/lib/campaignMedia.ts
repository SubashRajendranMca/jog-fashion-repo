import campaignFullHeroImg from '../assets/images/campaign_full_hero_1798521153289.jpg';
import campaignShirtsDetailImg from '../assets/images/campaign_shirts_detail_1798521155680.jpg';
import campaignTrousersStrideImg from '../assets/images/campaign_trousers_stride_1798521154125.jpg';
import campaignDenimPortraitImg from '../assets/images/campaign_denim_portrait_1798521157225.jpg';
import campaignFabricMacroImg from '../assets/images/campaign_fabric_macro_1798521154231.jpg';
import campaignIntroSilhouetteImg from '../assets/images/campaign_intro_silhouette_1798521155842.jpg';

import edShirtMotionImg from '../assets/images/ed_shirt_editorial_motion_1798522884533.jpg';
import edShirtCollarMacroImg from '../assets/images/ed_shirt_collar_macro_1798522884268.jpg';
import edTrouserPortraitImg from '../assets/images/ed_trouser_portrait_1798522887414.jpg';
import edTrouserDetailImg from '../assets/images/ed_trouser_detail_1798522885634.jpg';
import edDenimFullbodyImg from '../assets/images/ed_denim_fullbody_1798522886931.jpg';
import edDenimStitchMacroImg from '../assets/images/ed_denim_stitch_macro_1798522885738.jpg';

import heroCampaignImg from '../assets/images/jog_hero_campaign_1798367550337.jpg';
import shirtsEditorialImg from '../assets/images/jog_shirts_editorial_1798367552796.jpg';
import trousersEditorialImg from '../assets/images/jog_trousers_editorial_1798367552219.jpg';
import denimEditorialImg from '../assets/images/jog_denim_editorial_1798367553476.jpg';
import craftEditorialImg from '../assets/images/jog_editorial_craft_1798007359229.jpg';
import collectionMensImg from '../assets/images/jog_collection_mens_1798007358992.jpg';

import prodShirtIvoryImg from '../assets/images/prod_shirt_ivory_1798367576686.jpg';
import prodShirtSlateImg from '../assets/images/prod_shirt_slate_1798367574999.jpg';
import prodTrouserSandImg from '../assets/images/prod_trouser_sand_1798367578481.jpg';
import prodTrouserOliveImg from '../assets/images/prod_trouser_olive_1798367577767.jpg';
import prodDenimIndigoImg from '../assets/images/prod_denim_indigo_1798367578598.jpg';
import prodDenimCharcoalImg from '../assets/images/prod_denim_charcoal_1798367578354.jpg';

export const CAMPAIGN_MEDIA = {
  fullHero: campaignFullHeroImg,
  shirtsDetail: campaignShirtsDetailImg,
  trousersStride: campaignTrousersStrideImg,
  denimPortrait: campaignDenimPortraitImg,
  fabricMacro: campaignFabricMacroImg,
  introSilhouette: campaignIntroSilhouetteImg,
  edShirtMotion: edShirtMotionImg,
  edShirtCollarMacro: edShirtCollarMacroImg,
  edTrouserPortrait: edTrouserPortraitImg,
  edTrouserDetail: edTrouserDetailImg,
  edDenimFullbody: edDenimFullbodyImg,
  edDenimStitchMacro: edDenimStitchMacroImg,
  legacyHero: heroCampaignImg,
  shirtsEditorial: shirtsEditorialImg,
  trousersEditorial: trousersEditorialImg,
  denimEditorial: denimEditorialImg,
  craftEditorial: craftEditorialImg,
  collectionMens: collectionMensImg,
} as const;

export interface IntroSlideItem {
  id: string;
  src: string;
  alt: string;
  focusClass: string;
  cropFilm?: boolean;
}

/** Full-bleed kinetic montage frames for the opening cinematic sequence */
export const INTRO_SEQUENCE: IntroSlideItem[] = [
  {
    id: 'intro-01',
    src: campaignFullHeroImg,
    alt: 'South Asian male model walking in sunlit limestone courtyard wearing JOG menswear',
    focusClass: 'object-[62%_22%]',
  },
  {
    id: 'intro-02',
    src: edShirtMotionImg,
    alt: 'Full-body menswear editorial in stone-grey casual shirt under pale colonnade',
    focusClass: 'object-[50%_20%]',
  },
  {
    id: 'intro-03',
    src: edTrouserPortraitImg,
    alt: 'Tailored olive cotton twill trousers inside warm ivory plaster gallery',
    focusClass: 'object-[50%_18%]',
  },
  {
    id: 'intro-04',
    src: edDenimFullbodyImg,
    alt: 'Raw indigo straight-leg denim and charcoal overshirt in concrete courtyard',
    focusClass: 'object-[50%_18%]',
  },
  {
    id: 'intro-05',
    src: edDenimStitchMacroImg,
    alt: 'Close-up raw indigo denim twill weave, bronze rivet, and tonal stitching',
    focusClass: 'object-center',
  },
];

export interface EditorialPlate {
  id: string;
  src: string;
  alt: string;
  caption: string;
  /** Desktop horizontal slot placement around the centered serif title */
  slot:
    | 'top-left'
    | 'mid-right'
    | 'bottom-center'
    | 'left-wide'
    | 'center-front'
    | 'right-tall'
    | 'top-right'
    | 'low-left'
    | 'low-right';
  aspectClass: string;
  focusClass: string;
  /** 'front' passes smoothly in front of the giant centered serif word */
  zLayer: 'behind' | 'front';
  /** Relative vertical parallax intensity (-1 to +1) */
  speed: number;
  cropFilm?: boolean;
  /** Optional product slug for direct link to PDP */
  productSlug?: string;
}

export interface EditorialChapterConfig {
  slug: string;
  displayWord: string;
  prefixLabel: string;
  initialLetter: string;
  fullName: string;
  countLabel: string;
  heroImage: string;
  heroFocusClass: string;
  thumbnail: string;
  plates: EditorialPlate[];
}

export const EDITORIAL_CHAPTERS: EditorialChapterConfig[] = [
  {
    slug: 'casual-shirts',
    displayWord: 'Shirts',
    prefixLabel: 'Casual',
    initialLetter: 'S',
    fullName: 'Casual Shirts',
    countLabel: '(06)',
    heroImage: edShirtMotionImg,
    heroFocusClass: 'object-[50%_18%]',
    thumbnail: campaignShirtsDetailImg,
    plates: [
      {
        id: 'cs-1',
        src: campaignShirtsDetailImg,
        alt: 'Textured ivory casual shirt editorial portrait',
        caption: 'Textured Cotton Shirt',
        slot: 'top-left',
        aspectClass: 'aspect-[3/4]',
        focusClass: 'object-[50%_18%]',
        zLayer: 'behind',
        speed: -0.06,
      },
      {
        id: 'cs-2',
        src: edShirtMotionImg,
        alt: 'Male model walking beside warm limestone arcade in stone-grey casual shirt',
        caption: 'Everyday Colonnade Edit',
        slot: 'right-tall',
        aspectClass: 'aspect-[3/4]',
        focusClass: 'object-[50%_18%]',
        zLayer: 'front',
        speed: 0.08,
      },
      {
        id: 'cs-3',
        src: prodShirtIvoryImg,
        alt: 'Ivory Textured Casual Shirt',
        caption: 'Ivory Textured Casual Shirt',
        slot: 'bottom-center',
        aspectClass: 'aspect-[3/4]',
        focusClass: 'object-[50%_16%]',
        zLayer: 'front',
        speed: -0.1,
        productSlug: 'ivory-textured-casual-shirt',
      },
      {
        id: 'cs-4',
        src: edShirtCollarMacroImg,
        alt: 'Macro detail of ivory slub cotton shirt collar and mother-of-pearl button',
        caption: 'Collar & Stitch Detail',
        slot: 'low-left',
        aspectClass: 'aspect-[4/3]',
        focusClass: 'object-center',
        zLayer: 'behind',
        speed: 0.05,
      },
      {
        id: 'cs-5',
        src: shirtsEditorialImg,
        alt: 'Casual shirts editorial lookbook portrait',
        caption: 'Relaxed Tailoring',
        slot: 'mid-right',
        aspectClass: 'aspect-[3/4]',
        focusClass: 'object-[50%_20%]',
        zLayer: 'front',
        speed: -0.07,
      },
      {
        id: 'cs-6',
        src: prodShirtSlateImg,
        alt: 'Slate Blue Oxford Shirt',
        caption: 'Slate Blue Oxford Shirt',
        slot: 'center-front',
        aspectClass: 'aspect-[3/4]',
        focusClass: 'object-[50%_16%]',
        zLayer: 'front',
        speed: 0.09,
        productSlug: 'slate-blue-oxford-shirt',
      },
    ],
  },
  {
    slug: 'cotton-trousers',
    displayWord: 'Trousers',
    prefixLabel: 'Cotton',
    initialLetter: 'T',
    fullName: 'Cotton Trousers',
    countLabel: '(06)',
    heroImage: edTrouserPortraitImg,
    heroFocusClass: 'object-[50%_18%]',
    thumbnail: campaignTrousersStrideImg,
    plates: [
      {
        id: 'ct-1',
        src: edTrouserPortraitImg,
        alt: 'Deep olive tailored cotton twill trousers in warm plaster gallery',
        caption: 'Gallery Fit — Olive Twill',
        slot: 'top-left',
        aspectClass: 'aspect-[3/4]',
        focusClass: 'object-[50%_18%]',
        zLayer: 'front',
        speed: -0.07,
      },
      {
        id: 'ct-2',
        src: campaignTrousersStrideImg,
        alt: 'Sand cotton twill trousers photographed in stride on travertine steps',
        caption: 'Composed Stride',
        slot: 'right-tall',
        aspectClass: 'aspect-[3/4]',
        focusClass: 'object-[50%_55%]',
        zLayer: 'behind',
        speed: 0.09,
      },
      {
        id: 'ct-3',
        src: prodTrouserSandImg,
        alt: 'Sand Cotton Trousers',
        caption: 'Sand Cotton Trousers',
        slot: 'bottom-center',
        aspectClass: 'aspect-[3/4]',
        focusClass: 'object-[50%_50%]',
        zLayer: 'front',
        speed: -0.08,
        productSlug: 'sand-cotton-trousers',
      },
      {
        id: 'ct-4',
        src: edTrouserDetailImg,
        alt: 'Close-up tailoring detail of sand cotton twill pleat and pocket welt',
        caption: 'Pleat & Pocket Finish',
        slot: 'left-wide',
        aspectClass: 'aspect-[4/3]',
        focusClass: 'object-[50%_76%]',
        zLayer: 'front',
        speed: 0.06,
      },
      {
        id: 'ct-5',
        src: trousersEditorialImg,
        alt: 'Cotton trousers lifestyle editorial photograph',
        caption: 'Everyday Drape',
        slot: 'mid-right',
        aspectClass: 'aspect-[3/4]',
        focusClass: 'object-[50%_20%]',
        zLayer: 'behind',
        speed: -0.05,
      },
      {
        id: 'ct-6',
        src: prodTrouserOliveImg,
        alt: 'Olive Cotton Trousers',
        caption: 'Olive Cotton Trousers',
        slot: 'low-left',
        aspectClass: 'aspect-[3/4]',
        focusClass: 'object-[50%_50%]',
        zLayer: 'front',
        speed: 0.08,
        productSlug: 'olive-cotton-trousers',
      },
    ],
  },
  {
    slug: 'denim',
    displayWord: 'Denim',
    prefixLabel: 'Raw & Washed',
    initialLetter: 'D',
    fullName: 'Denim',
    countLabel: '(06)',
    heroImage: edDenimFullbodyImg,
    heroFocusClass: 'object-[50%_18%]',
    thumbnail: campaignDenimPortraitImg,
    plates: [
      {
        id: 'dn-1',
        src: edDenimFullbodyImg,
        alt: 'Full-length portrait in raw indigo denim and charcoal overshirt inside concrete courtyard',
        caption: 'Concrete Courtyard Study',
        slot: 'top-left',
        aspectClass: 'aspect-[3/4]',
        focusClass: 'object-[50%_18%]',
        zLayer: 'front',
        speed: -0.08,
      },
      {
        id: 'dn-2',
        src: campaignDenimPortraitImg,
        alt: 'Moody raw indigo denim campaign portrait against dark stone',
        caption: 'Deep Indigo Character',
        slot: 'top-right',
        aspectClass: 'aspect-[3/4]',
        focusClass: 'object-[50%_18%]',
        zLayer: 'behind',
        speed: 0.07,
      },
      {
        id: 'dn-3',
        src: edDenimStitchMacroImg,
        alt: 'Macro close-up of raw indigo denim weave, bronze rivet, and tonal topstitching',
        caption: 'Selvedge Twill & Hardware',
        slot: 'bottom-center',
        aspectClass: 'aspect-[4/3]',
        focusClass: 'object-center',
        zLayer: 'front',
        speed: -0.09,
      },
      {
        id: 'dn-4',
        src: prodDenimIndigoImg,
        alt: 'Indigo Straight Denim',
        caption: 'Indigo Straight Denim',
        slot: 'low-left',
        aspectClass: 'aspect-[3/4]',
        focusClass: 'object-[50%_50%]',
        zLayer: 'front',
        speed: 0.06,
        productSlug: 'indigo-straight-denim',
      },
      {
        id: 'dn-5',
        src: denimEditorialImg,
        alt: 'Denim collection editorial lookbook frame',
        caption: 'Structured Everyday Denim',
        slot: 'mid-right',
        aspectClass: 'aspect-[3/4]',
        focusClass: 'object-[50%_20%]',
        zLayer: 'behind',
        speed: -0.06,
      },
      {
        id: 'dn-6',
        src: prodDenimCharcoalImg,
        alt: 'Charcoal Washed Denim',
        caption: 'Charcoal Washed Denim',
        slot: 'center-front',
        aspectClass: 'aspect-[3/4]',
        focusClass: 'object-[50%_50%]',
        zLayer: 'front',
        speed: 0.09,
        productSlug: 'charcoal-washed-denim',
      },
    ],
  },
];

export function getEditorialChapter(slug?: string): EditorialChapterConfig {
  return (
    EDITORIAL_CHAPTERS.find((c) => c.slug === slug) ?? EDITORIAL_CHAPTERS[0]
  );
}

export function getChapterSecondaryImage(slug?: string): {
  src: string;
  alt: string;
  focusClass: string;
  caption: string;
} {
  switch (slug) {
    case 'casual-shirts':
      return {
        src: edShirtMotionImg,
        alt: 'Tailored stone-grey casual shirt walking beside limestone colonnade',
        focusClass: 'object-[50%_18%]',
        caption: 'Tailored everyday finish',
      };
    case 'cotton-trousers':
      return {
        src: edTrouserPortraitImg,
        alt: 'Tailored olive cotton twill trousers inside warm ivory gallery',
        focusClass: 'object-[50%_18%]',
        caption: 'Composed silhouette in motion',
      };
    case 'denim':
      return {
        src: edDenimFullbodyImg,
        alt: 'Deep indigo straight-leg denim inside raw concrete courtyard',
        focusClass: 'object-[50%_18%]',
        caption: 'Dependable denim character',
      };
    default:
      return {
        src: collectionMensImg,
        alt: 'Contemporary menswear lookbook study',
        focusClass: 'object-[50%_20%]',
        caption: 'Everyday Wardrobe',
      };
  }
}
