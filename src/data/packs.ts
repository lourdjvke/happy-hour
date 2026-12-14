import cigClassicImg from '../assets/images/cig_classic_cork_1797274871288.jpg';
import cigMentholImg from '../assets/images/cig_menthol_white_1797274871406.jpg';
import cigGoldImg from '../assets/images/cig_gold_smooth_1797274872558.jpg';
import cigCharcoalImg from '../assets/images/cig_charcoal_reserve_1797274872739.jpg';
import cigAzureImg from '../assets/images/cig_azure_slim_1797274873587.jpg';
import bluntSweetImg from '../assets/images/blunt_sweet_aromatic_1797276063102.jpg';
import bluntDarkImg from '../assets/images/blunt_dark_stout_1797276062344.jpg';
import bluntHoneyImg from '../assets/images/blunt_honey_berry_1797276062338.jpg';
import skinBackwoodsImg from '../assets/images/skin_backwoods_leaf_1797276063853.jpg';
import skinMaduroImg from '../assets/images/skin_maduro_leaf_1797276064758.jpg';

export type BlendCategory = 'all' | 'cigarettes' | 'blunts' | 'menthol';

export interface CraftDetails {
  wrapperOrFilter: string;
  leafOrigin: string;
  aromaNotes: string;
  drawProfile: string;
  lengthMm: string;
  burnEstimate: string;
}

export interface CigarettePack {
  id: string;
  brand: string;
  edition: string;
  category: Exclude<BlendCategory, 'all'>;
  isBluntPack?: boolean;
  skinImage?: string;
  blendNote: string;
  origin: string;
  tarMg: string;
  nicotineMg: string;
  stickCount: number;
  cigaretteImage: string;
  details: CraftDetails;
  palette: {
    primaryTop: string;
    primaryMid: string;
    primaryBottom: string;
    primaryLidEdge: string;
    lowerTop: string;
    lowerMid: string;
    lowerBottom: string;
    collarFace: string;
    collarHighlight: string;
    collarShadow: string;
    cavityTop: string;
    cavityBottom: string;
    accent: string;
    fallbackTip: string;
    fallbackBand: string;
  };
}

export const CIGARETTE_PACKS: CigarettePack[] = [
  {
    id: 'crimson-classic',
    brand: 'Marlowe Red',
    edition: 'Heritage Full Flavor',
    category: 'cigarettes',
    blendNote: 'Rich cured Virginia & Burley leaf',
    origin: 'Virginia Blend',
    tarMg: '10 mg',
    nicotineMg: '0.8 mg',
    stickCount: 7,
    cigaretteImage: cigClassicImg,
    details: {
      wrapperOrFilter: '27mm speckled cork acetate filter with gold collar band',
      leafOrigin: 'Flue-cured Piedmont Virginia & air-cured Kentucky Burley',
      aromaNotes: 'Toasted cedar, warm caramel, and deep roasted leaf',
      drawProfile: 'Full-bodied structured draw with dense white ash',
      lengthMm: '84 mm',
      burnEstimate: '6–7 min',
    },
    palette: {
      primaryTop: '#D62822',
      primaryMid: '#BD1A15',
      primaryBottom: '#93100C',
      primaryLidEdge: '#E84D46',
      lowerTop: '#F0E3CC',
      lowerMid: '#E6D6B8',
      lowerBottom: '#CEBC9A',
      collarFace: '#E2D4BA',
      collarHighlight: '#F7EFE0',
      collarShadow: '#9B896D',
      cavityTop: '#1A0B07',
      cavityBottom: '#0C0503',
      accent: '#BD1A15',
      fallbackTip: '#D5873B',
      fallbackBand: '#D4AF37',
    },
  },
  {
    id: 'backwoods-sweet',
    brand: 'Backwoods Sweet',
    edition: 'Natural Broadleaf',
    category: 'blunts',
    isBluntPack: true,
    skinImage: skinBackwoodsImg,
    blendNote: 'Aged Connecticut broadleaf leaf wrap',
    origin: 'Broadleaf Pouch',
    tarMg: '14 mg',
    nicotineMg: '1.3 mg',
    stickCount: 5,
    cigaretteImage: bluntSweetImg,
    details: {
      wrapperOrFilter: 'Unfiltered hand-rolled natural broadleaf tobacco leaf',
      leafOrigin: '12-month barrel-aged Connecticut River Valley broadleaf',
      aromaNotes: 'Molasses, wild honey, roasted chestnut, and warm earth',
      drawProfile: 'Slow, rustic, thick-walled leaf burn with rich oil sheen',
      lengthMm: '112 mm',
      burnEstimate: '18–22 min',
    },
    palette: {
      primaryTop: '#7D4221',
      primaryMid: '#5C2E14',
      primaryBottom: '#3D1D0B',
      primaryLidEdge: '#A36139',
      lowerTop: '#C49A62',
      lowerMid: '#A67C46',
      lowerBottom: '#7E592C',
      collarFace: '#8E6236',
      collarHighlight: '#D4AE78',
      collarShadow: '#3D2410',
      cavityTop: '#160B05',
      cavityBottom: '#080402',
      accent: '#7D4221',
      fallbackTip: '#7C4B27',
      fallbackBand: '#5E3418',
    },
  },
  {
    id: 'backwoods-stout',
    brand: 'Backwoods Stout',
    edition: 'Dark Maduro Leaf',
    category: 'blunts',
    isBluntPack: true,
    skinImage: skinMaduroImg,
    blendNote: 'Dark espresso-cured broadleaf skin',
    origin: 'Maduro Leaf',
    tarMg: '15 mg',
    nicotineMg: '1.4 mg',
    stickCount: 5,
    cigaretteImage: bluntDarkImg,
    details: {
      wrapperOrFilter: 'Heavy-veined dark maduro broadleaf outer wrapper',
      leafOrigin: 'Fire-cured dark broadleaf fermented at high humidity',
      aromaNotes: 'Dark espresso bean, bittersweet cacao, and toasted oak',
      drawProfile: 'Velvety dense smoke with lingering sweet-bitter finish',
      lengthMm: '114 mm',
      burnEstimate: '20–25 min',
    },
    palette: {
      primaryTop: '#4A2C1D',
      primaryMid: '#321C11',
      primaryBottom: '#1F1009',
      primaryLidEdge: '#6E4632',
      lowerTop: '#9A7856',
      lowerMid: '#7D5E3F',
      lowerBottom: '#594028',
      collarFace: '#684A32',
      collarHighlight: '#B4916D',
      collarShadow: '#26170D',
      cavityTop: '#100805',
      cavityBottom: '#050302',
      accent: '#4A2C1D',
      fallbackTip: '#452A1B',
      fallbackBand: '#2D1A10',
    },
  },
  {
    id: 'alpine-menthol',
    brand: 'Kool Frost',
    edition: 'Botanical Menthol',
    category: 'menthol',
    blendNote: 'Crisp peppermint leaf & bright blend',
    origin: 'Menthol Leaf',
    tarMg: '8 mg',
    nicotineMg: '0.6 mg',
    stickCount: 7,
    cigaretteImage: cigMentholImg,
    details: {
      wrapperOrFilter: 'Laser-perforated cellulose filter with emerald foil band',
      leafOrigin: 'Bright Virginia leaf infused with Pacific Northwest mint oil',
      aromaNotes: 'Crushed peppermint, cool eucalyptus, and crisp clean straw',
      drawProfile: 'Cooling airy draw with crisp brisk finish',
      lengthMm: '84 mm',
      burnEstimate: '6 min',
    },
    palette: {
      primaryTop: '#15825E',
      primaryMid: '#0F684B',
      primaryBottom: '#084732',
      primaryLidEdge: '#39A782',
      lowerTop: '#EEF4F0',
      lowerMid: '#DEE8E2',
      lowerBottom: '#C1D1C8',
      collarFace: '#DCE5DF',
      collarHighlight: '#F5FAF7',
      collarShadow: '#7D9287',
      cavityTop: '#081812',
      cavityBottom: '#040B08',
      accent: '#0E6B4C',
      fallbackTip: '#C97E3B',
      fallbackBand: '#0C8B5C',
    },
  },
  {
    id: 'backwoods-honey',
    brand: 'Backwoods Honey',
    edition: 'Amber Cured Leaf',
    category: 'blunts',
    isBluntPack: true,
    skinImage: skinBackwoodsImg,
    blendNote: 'Golden honey-dipped natural wrapper',
    origin: 'Honey Broadleaf',
    tarMg: '13 mg',
    nicotineMg: '1.2 mg',
    stickCount: 5,
    cigaretteImage: bluntHoneyImg,
    details: {
      wrapperOrFilter: 'Supple amber broadleaf cured in wildflower honey mist',
      leafOrigin: 'Sun-warmed middle-priming natural broadleaf leaf',
      aromaNotes: 'Amber wildflower honey, dried fig, and sweet cured hay',
      drawProfile: 'Smooth effortless pull with supple pliable leaf edge',
      lengthMm: '110 mm',
      burnEstimate: '17–21 min',
    },
    palette: {
      primaryTop: '#A86224',
      primaryMid: '#854B18',
      primaryBottom: '#5B310D',
      primaryLidEdge: '#C9833E',
      lowerTop: '#DFBE86',
      lowerMid: '#C7A164',
      lowerBottom: '#9D7941',
      collarFace: '#B88D52',
      collarHighlight: '#EED4A2',
      collarShadow: '#5E411C',
      cavityTop: '#170E05',
      cavityBottom: '#090502',
      accent: '#854B18',
      fallbackTip: '#8E6234',
      fallbackBand: '#6F4A23',
    },
  },
  {
    id: 'sovereign-gold',
    brand: 'Benson Gold',
    edition: 'Satin Reserve',
    category: 'cigarettes',
    blendNote: 'Sun-matured golden leaf & velvety draw',
    origin: 'Golden Virginia',
    tarMg: '6 mg',
    nicotineMg: '0.5 mg',
    stickCount: 7,
    cigaretteImage: cigGoldImg,
    details: {
      wrapperOrFilter: '25mm champagne cork filter with brushed gold band',
      leafOrigin: 'High-sugar golden Virginia upper-stalk primings',
      aromaNotes: 'Warm brioche, dried apricot, and mellow toasted hay',
      drawProfile: 'Silky medium-light draw with fine ribbed paper burn',
      lengthMm: '84 mm',
      burnEstimate: '5–6 min',
    },
    palette: {
      primaryTop: '#D1A853',
      primaryMid: '#B98E39',
      primaryBottom: '#8C671F',
      primaryLidEdge: '#E7C77E',
      lowerTop: '#F5EFE3',
      lowerMid: '#EAE0CD',
      lowerBottom: '#D2C4AC',
      collarFace: '#E6D9BE',
      collarHighlight: '#FAF4E8',
      collarShadow: '#9B8968',
      cavityTop: '#1A1308',
      cavityBottom: '#0C0803',
      accent: '#A97F2B',
      fallbackTip: '#D8B37C',
      fallbackBand: '#D4AF37',
    },
  },
  {
    id: 'obsidian-slate',
    brand: 'Sobranie Slate',
    edition: 'Charcoal Filter',
    category: 'cigarettes',
    blendNote: 'Dark fire-cured leaf & charcoal tip',
    origin: 'Dark Reserve',
    tarMg: '9 mg',
    nicotineMg: '0.7 mg',
    stickCount: 7,
    cigaretteImage: cigCharcoalImg,
    details: {
      wrapperOrFilter: 'Matte black activated-carbon chamber filter with titanium ring',
      leafOrigin: 'Turkish Samsun Oriental & dark fire-cured Virginias',
      aromaNotes: 'Smoked clove, black tea leaf, and dry mineral spice',
      drawProfile: 'Ultra-clean filtered pull with crisp velvet mouthfeel',
      lengthMm: '84 mm',
      burnEstimate: '6–7 min',
    },
    palette: {
      primaryTop: '#33363C',
      primaryMid: '#23262B',
      primaryBottom: '#131518',
      primaryLidEdge: '#545861',
      lowerTop: '#E5E7EB',
      lowerMid: '#D4D7DD',
      lowerBottom: '#B5BAC4',
      collarFace: '#CDD1D8',
      collarHighlight: '#EFF1F5',
      collarShadow: '#6E7480',
      cavityTop: '#0D0E10',
      cavityBottom: '#050506',
      accent: '#23262B',
      fallbackTip: '#2B2D31',
      fallbackBand: '#A8AEB8',
    },
  },
  {
    id: 'azure-smooth',
    brand: 'Dunhill Azure',
    edition: 'Porcelain Light',
    category: 'menthol',
    blendNote: 'Air-cured bright leaf & crisp finish',
    origin: 'Fine Cut Light',
    tarMg: '4 mg',
    nicotineMg: '0.4 mg',
    stickCount: 7,
    cigaretteImage: cigAzureImg,
    details: {
      wrapperOrFilter: 'Porcelain white recessed filter with dual cobalt bands',
      leafOrigin: 'Delicate air-cured white Burley and bright flue leaf',
      aromaNotes: 'Crisp cotton paper, subtle almond blossom, and light breeze',
      drawProfile: 'Feather-light effortless draw with minimal residual linger',
      lengthMm: '84 mm',
      burnEstimate: '5 min',
    },
    palette: {
      primaryTop: '#2464BF',
      primaryMid: '#1B509E',
      primaryBottom: '#113670',
      primaryLidEdge: '#4F89DB',
      lowerTop: '#F0F3F8',
      lowerMid: '#E1E7F0',
      lowerBottom: '#C5D0E0',
      collarFace: '#DCE2EC',
      collarHighlight: '#F7F9FC',
      collarShadow: '#7E8BA0',
      cavityTop: '#0A1322',
      cavityBottom: '#050911',
      accent: '#1B509E',
      fallbackTip: '#F3F4F6',
      fallbackBand: '#1D5BC0',
    },
  },
];
