export type CategoryId =
  | 'all'
  | 'apparel'
  | 'drinkware'
  | 'desk'
  | 'keyring'
  | 'stationery'
  | 'fabric'
  | 'collectible';

export type CollectionId =
  | 'all'
  | 'origin'
  | 'cyborg'
  | 'night-deploy'
  | 'heritage';

export type MockupType =
  | 'tshirt'
  | 'hoodie'
  | 'sweatshirt'
  | 'cap'
  | 'socks'
  | 'mug'
  | 'tumbler'
  | 'glass'
  | 'coaster'
  | 'deskmat'
  | 'phonecase'
  | 'sleeve'
  | 'keyring'
  | 'pin'
  | 'stickerpack'
  | 'tote'
  | 'cushion'
  | 'notebook'
  | 'acrylicstand'
  | 'poster'
  | 'keycap'
  | 'techgadget';

export type BadgeType = 'BEST' | 'NEW' | 'LIMITED' | 'MOTION' | 'SALE' | 'COLLAB';

export interface ProductColor {
  id: string;
  name: string;
  hex: string;
  textHex?: string;
  accentHex?: string;
}

export interface ProductReview {
  id: string;
  author: string;
  role: string;
  rating: number;
  date: string;
  option: string;
  comment: string;
  helpful: number;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  nameEn: string;
  subtitle: string;
  category: Exclude<CategoryId, 'all'>;
  collection: Exclude<CollectionId, 'all'>;
  mockupType: MockupType;
  price: number;
  originalPrice?: number;
  badges: BadgeType[];
  mascotId: string;
  mascotName: string;
  secondaryMascotIds?: string[];
  isMotion?: boolean;
  motionGifUrl?: string;
  printCaption?: string;
  colors: ProductColor[];
  options: string[];
  optionLabel: string;
  rating: number;
  reviewCount: number;
  stockLeft: number;
  story: string;
  specs: { label: string; value: string }[];
  tags: string[];
  reviews: ProductReview[];
}

export interface CartItem {
  cartKey: string;
  productId: string;
  slug: string;
  name: string;
  sku: string;
  mockupType: MockupType;
  mascotId: string;
  secondaryMascotIds?: string[];
  isMotion?: boolean;
  motionGifUrl?: string;
  color: ProductColor;
  option: string;
  unitPrice: number;
  quantity: number;
  customText?: string;
  isCustom?: boolean;
}

export interface MascotAsset {
  id: string;
  nameKo: string;
  nameEn: string;
  category: string;
  mediaType: 'image' | 'motion';
  imageUrl: string;
  gifUrl?: string;
  tags: string[];
}

export interface VirtualOrder {
  orderNo: string;
  createdAt: string;
  recipient: string;
  memo: string;
  paymentMethod: string;
  couponCode: string | null;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  items: CartItem[];
}
