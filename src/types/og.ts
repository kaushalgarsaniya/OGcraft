export type ThemeMode = "dark" | "light";

export type BackgroundPattern =
  | "none"
  | "grid"
  | "dots"
  | "radial-glow"
  | "diagonal"
  | "circuit";

export interface GradientStop {
  color: string;
  position: number; // 0 to 100
}

export interface BackgroundGradient {
  kind: "linear" | "radial";
  angle: number; // degrees for linear
  stops: GradientStop[];
}

export interface OGBackground {
  mode: "solid" | "gradient" | "image";
  solidColor: string;
  gradient: BackgroundGradient;
  imageSrc?: string;
  imageFit: "cover" | "contain" | "fill";
  imageOpacity: number; // 0 to 1
  overlayColor: string;
  overlayOpacity: number; // 0 to 1
  pattern: BackgroundPattern;
  patternColor: string;
  patternOpacity: number; // 0 to 1
}

export interface LayerShadow {
  enabled: boolean;
  color: string;
  blur: number;
  offsetX: number;
  offsetY: number;
}

export interface BaseLayer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number; // 0 to 1
}

export type FontFamilyOption =
  | "Geist"
  | "Inter"
  | "Geist Mono"
  | "Space Grotesk"
  | "Plus Jakarta Sans"
  | "Playfair Display";

export interface TextLayer extends BaseLayer {
  type: "text";
  content: string;
  fontFamily: FontFamilyOption;
  fontSize: number;
  fontWeight: 400 | 500 | 600 | 700 | 800;
  color: string;
  textAlign: "left" | "center" | "right";
  letterSpacing: number; // em-like px offset
  lineHeight: number; // unitless multiplier e.g. 1.2
  backgroundColor?: string;
  paddingX?: number;
  paddingY?: number;
  borderRadius?: number;
  shadow: LayerShadow;
}

export type ShapeKind =
  | "rectangle"
  | "circle"
  | "pill"
  | "line"
  | "code-window";

export interface ShapeLayer extends BaseLayer {
  type: "shape";
  shapeKind: ShapeKind;
  fill: string;
  useGradient?: boolean;
  gradient?: BackgroundGradient;
  strokeColor: string;
  strokeWidth: number;
  borderRadius: number;
  shadow: LayerShadow;
}

export interface ImageLayer extends BaseLayer {
  type: "image";
  src: string;
  fit: "cover" | "contain" | "fill";
  borderRadius: number;
  borderColor: string;
  borderWidth: number;
  shadow: LayerShadow;
}

export type IconKind =
  | "sparkles"
  | "terminal"
  | "code"
  | "rocket"
  | "cpu"
  | "globe"
  | "zap"
  | "shield"
  | "layers"
  | "git-branch";

export interface IconLayer extends BaseLayer {
  type: "icon";
  iconName: IconKind;
  color: string;
  backgroundColor: string;
  borderRadius: number;
  borderColor?: string;
  borderWidth?: number;
  padding: number;
}

export type OGLayer = TextLayer | ShapeLayer | ImageLayer | IconLayer;

export interface OGDocument {
  id: string;
  title: string;
  width: 1200;
  height: 630;
  background: OGBackground;
  layers: OGLayer[];
  metadata?: {
    sourceTemplateId?: string;
    aiGenerated?: boolean;
    aiModelUsed?: string;
    updatedAt: string;
  };
}

export type TemplateCategory =
  | "All"
  | "Portfolio"
  | "SaaS"
  | "Startup"
  | "Blog"
  | "Technology"
  | "GitHub"
  | "Documentation"
  | "AI Projects"
  | "Hackathons"
  | "Personal Branding";

export interface OGTemplate {
  id: string;
  name: string;
  category: Exclude<TemplateCategory, "All">;
  description: string;
  tags: string[];
  accentColor: string;
  document: OGDocument;
}

export type AIDesignStyle =
  | "Minimal"
  | "Futuristic"
  | "Modern"
  | "Abstract"
  | "Corporate"
  | "Gradient"
  | "3D"
  | "Developer-focused"
  | "Editorial";

export interface AIGenerateRequest {
  title: string;
  description: string;
  brandName: string;
  prompt: string;
  style: AIDesignStyle;
  palette: string;
  logoDataUrl?: string;
}

export interface AIGenerateResponse {
  success: boolean;
  document?: OGDocument;
  conceptSummary?: string;
  reasoningModel?: string;
  imageModel?: string | null;
  artworkGenerated?: boolean;
  warning?: string;
  error?: string;
  code?: "MISSING_CREDENTIALS" | "RATE_LIMIT" | "INVALID_INPUT" | "MODEL_UNSUPPORTED" | "PROVIDER_ERROR";
}

export interface OGMetadataInput {
  title: string;
  description: string;
  url: string;
  imageUrl: string;
  siteName: string;
  type: "website" | "article" | "product" | "profile";
  twitterCard: "summary_large_image" | "summary";
  twitterHandle: string;
}
