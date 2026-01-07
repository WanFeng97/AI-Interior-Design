
export enum DesignStyle {
  MID_CENTURY_MODERN = 'Mid-Century Modern',
  SCANDINAVIAN = 'Scandinavian',
  INDUSTRIAL = 'Industrial',
  BOHEMIAN = 'Bohemian',
  MINIMALIST = 'Minimalist',
  JAPANDI = 'Japandi',
  ART_DECO = 'Art Deco'
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  image?: string;
  groundingLinks?: { title: string; uri: string }[];
}

export interface DesignState {
  originalImage: string | null;
  currentImage: string | null;
  isLoading: boolean;
  history: ChatMessage[];
  currentStyle: DesignStyle | null;
}
