export type Product = {
  id: string;
  nombre: string;
  precio: string;
  descripcion: string;
  imagen?: string;
};

export type ToneOfVoice = "cercano" | "premium" | "divertido" | "artesanal";

export type Profile = {
  nombre: string;
  websiteUrl: string;
  giro: string;
  giroLibre: string;
  producto: string;
  p1: string;
  p2: string;
  p3: string;
  tono: ToneOfVoice;
  paleta: number;
  customColors?: [string, string, string, string];
  whatsapp: string;
  slogan: string;
  tipografia: string;
  coloresHex: string;
  logoElegido: string;
  logoDataUrl?: string;
  videoFinal: string;
  aiWatermark: boolean;
};

export type Checks = {
  branding: boolean[];
  fotos: boolean[];
  final: boolean[];
};

export type PhotoshootTemplate = "studio" | "lifestyle" | "macro" | "editorial";
export type BackdropStyle = "minimal" | "warm-wood" | "pastel-studio" | "botanical";

export type CampaignGoal = "lanzamiento" | "promo" | "testimonio" | "temporada";
export type CampaignPlatform = "instagram" | "tiktok" | "facebook" | "whatsapp" | "linkedin";

export type MotionPreset = "ken-burns" | "parallax" | "pulse" | "reveal";

export type StudioRecord = {
  profile: Profile;
  products: Product[];
  checks: Checks;
  updatedAt: string;
};
