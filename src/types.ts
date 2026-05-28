export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  description: string;
  compatibility: string[];
  sku: string;
  brand: string;
  stock: number;
  complements: string[]; // Product IDs of complementary products
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface VehicleFilter {
  brand: string;
  model: string;
  year: string;
  engine: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ia';
  text: string;
  timestamp: string;
  suggestedProduct?: Product;
}

export interface AIRecommendationRequest {
  cartItems: { productId: string; name: string; price: number }[];
  lastAddedId?: string;
  vehicle?: VehicleFilter | null;
}

export interface AIRecommendationResponse {
  recommendationText: string;
  suggestedProduct?: Product | null;
}
