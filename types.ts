
export enum Gender {
  MALE = 'Masculino',
  FEMALE = 'Feminino'
}

export enum Fidelity {
  EXEMPT = 'ISENTO',
  THREE_MONTHS = '3 MESES',
  SIX_MONTHS = '6 MESES',
  ONE_YEAR = '1 ANO'
}

export type ClientStatus = 'active' | 'disabled';

export type PaymentStatus = 'a-pagar' | 'pago' | 'em-atraso';

export type ApprovalStatus = 'approved' | 'pending' | 'revision' | 'draft';

export interface ChatMessage {
  id: string;
  senderName: string;
  text: string;
  timestamp: string;
  isAgency: boolean;
  avatar?: string;
}

export interface MediaFile {
  id: string;
  data: string; // Base64 or URL
  name: string;
  type: string; // mime type (image/png, video/mp4 etc)
}

export interface ContentSection {
  text: string;
  status: ApprovalStatus;
  file?: string; // Legacy single file
  fileName?: string; // Legacy single file
  files?: MediaFile[]; // New multiple files support
}

export interface ContentItem {
  id: string;
  type?: 'content' | 'script';
  date: string;
  postingDate?: string;
  postingTime?: string;
  theme: ContentSection;
  script: ContentSection;
  media: ContentSection;
  caption: ContentSection;
  generalStatus: ApprovalStatus;
  messages?: ChatMessage[];
  hasUnreadAgency?: boolean;
  hasUnreadClient?: boolean;
}

export interface WhatsAppContact {
  id: string;
  name: string;
  number: string;
}

export interface CalendarEvent {
  id: string;
  date: string; // ISO format YYYY-MM-DD
  color: string;
  category: string;
}

export interface FinancialData {
  id: string;
  packageValue: string;
  dueDate: string;
  paymentMethod: 'pix' | 'boleto';
  paymentCode: string;
  paymentDetails: string; // Chave Pix ou Código do Boleto
  status: PaymentStatus;
}

export interface ReportItem {
  id: string;
  date: string;
  title: string;
  description: string;
  fileName: string;
  fileData: string; // Base64
  status: ApprovalStatus;
  messages: ChatMessage[];
  hasUnreadAgency?: boolean;
  hasUnreadClient?: boolean;
}

export interface BriefingData {
  instagramMainGoal: string;
  instagramOtherGoals: string;
  definitionOfResult: string;
  idealCustomer: string;
  targetAgeRange: string;
  predominantGender: string;
  targetProfessionRoutine: string;
  customerPainsNeeds: string;
  buyingDecisionFactor: string;
  buyingObjections: string;
  offeredProductsServices: string;
  mainProductService: string;
  priorityProductService: string;
  plannedLaunchCampaign: string;
  whyChooseYou: string;
  competitorDifferentials: string;
  importantStrengths: string;
  authorityProof: string;
  brandPerceptionGoal: string;
  toneOfVoiceAdjectives: string;
  communicationProhibitions: string;
  avoidedPositioning: string;
  mainCompetitors: string;
  admiredInstagramProfiles: string;
  whatYouLikeAboutThem: string;
  whatNotToCopy: string;
  producedPreviousContent: string;
  bestPerformingContent: string;
  worstPerformingContent: string;
  previousAdsPerformance: string;
  preferredFormats: string;
  doYouAppear: string;
  teamMemberAppears: string;
  availableMaterials: string;
  expectedWeeklyPosts: string;
  postingLimitations: string;
  canSendMaterials: string;
  ctaDirection: string;
  standardCTA: string;
  mostDesiredAction: string;
  prohibitedTopics: string;
  prohibitedWordsThemes: string;
  importantDatesEvents: string;
  expectationsThreeMonths: string;
  expectationsSixMonths: string;
  successDefinition: string;
}

// Módulos (abas/funções) que podem ser ligados/desligados por cliente no portal.
export type PortalModule =
  | 'home'
  | 'calendar'
  | 'approvals'
  | 'scripts'
  | 'reports'
  | 'finance'
  | 'trello'
  | 'terms';

export const ALL_PORTAL_MODULES: { id: PortalModule; label: string }[] = [
  { id: 'home', label: 'Início' },
  { id: 'calendar', label: 'Agenda' },
  { id: 'approvals', label: 'Posts' },
  { id: 'scripts', label: 'Roteiros' },
  { id: 'reports', label: 'Relatórios' },
  { id: 'finance', label: 'Financeiro' },
  { id: 'trello', label: 'Trello' },
  { id: 'terms', label: 'Contrato' },
];

export interface Client {
  id: string;
  name: string;
  gender: Gender;
  companyName: string;
  whatsAppContacts: WhatsAppContact[];
  address: string;
  niche: string;
  instagram: string;
  facebookPage: string;
  googleDriveLink: string;
  entryDate: string;
  fidelity: Fidelity;
  contractType: 'text' | 'file';
  contractText: string;
  contractFile?: string;
  contractFileName?: string;
  status: ClientStatus;
  photo?: string;
  themeColor?: string;
  calendarEvents: CalendarEvent[];
  financialData: FinancialData[];
  contentApprovalItems: ContentItem[];
  reports: ReportItem[];
  briefing?: BriefingData;
  termsAccepted?: boolean;
  termsAcceptedAt?: string;
  // Link do quadro Trello do cliente (aba dedicada no portal).
  trelloLink?: string;
  // Módulos habilitados no portal deste cliente. Ausente = todos habilitados.
  enabledModules?: PortalModule[];
}

export type ViewType = 'dashboard' | 'client-list' | 'client-form' | 'client-management' | 'client-portal' | 'approved-contents' | 'financial-overview' | 'pending-approvals' | 'revision-requests';
