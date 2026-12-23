// ============================================================
// GSIC-Research-Hub - Type Definitions
// ============================================================

// Re-export Prisma enums so string fields are type-safe without duplicating
// the literal unions in this file.
import { UserRole, OpportunityType, Status, EventType, DocumentType, TestType, RegistrationStatus, Theme, PostStatus } from "../generated/prisma/enums";
export { UserRole, OpportunityType, Status, EventType, DocumentType, TestType, RegistrationStatus, Theme, PostStatus } from "../generated/prisma/enums";

// ============================================================
// GENERIC API RESPONSE
// ============================================================
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  success: boolean;
}

export interface MajorInfo {
  code: string;
  name: string;
}

export const FACULTY_MAJOR_MAP: Record<string, MajorInfo[]> = {
  "FMIPA": [
    { code: "101", name: "Mathematics" },
    { code: "102", name: "Physics" },
    { code: "103", name: "Astronomy" },
    { code: "105", name: "Chemistry" },
    { code: "108", name: "Actuarial Science" },
  ],
  "FITB": [
    { code: "120", name: "Geological Engineering" },
    { code: "128", name: "Meteorology" },
    { code: "129", name: "Oceanography" },
    { code: "151", name: "Geodesy and Geomatics Engineering" },
  ],
  "FTI": [
    { code: "130", name: "Chemical Engineering" },
    { code: "133", name: "Engineering Physics" },
    { code: "134", name: "Industrial Engineering" },
    { code: "143", name: "Food Engineering" },
    { code: "144", name: "Engineering Management" },
    { code: "145", name: "Bioenergy and Chemurgical Engineering" },
    { code: "194", name: "Industrial Engineering (Cirebon Campus)" },
  ],
  "FTMD": [
    { code: "131", name: "Mechanical Engineering" },
    { code: "136", name: "Aerospace Engineering" },
    { code: "137", name: "Materials Engineering" },
  ],
  "FTTM": [
    { code: "121", name: "Mining Engineering" },
    { code: "122", name: "Petroleum Engineering" },
    { code: "123", name: "Geophysical Engineering" },
    { code: "125", name: "Metallurgical Engineering" },
  ],
  "FTSL": [
    { code: "150", name: "Civil Engineering" },
    { code: "153", name: "Environmental Engineering" },
    { code: "155", name: "Ocean Engineering" },
    { code: "157", name: "Environmental Infrastructure Engineering" },
    { code: "158", name: "Water Resources Engineering and Management" },
  ],
  "FSRD": [
    { code: "170", name: "Visual Art" },
    { code: "171", name: "Craft (Cirebon Campus)" },
    { code: "172", name: "Craft" },
    { code: "173", name: "Interior Design" },
    { code: "174", name: "Visual Communication Design" },
    { code: "175", name: "Product Design" },
  ],
  "SITH": [
    { code: "104", name: "Microbiology" },
    { code: "106", name: "Biology" },
    { code: "112", name: "Bioengineering" },
    { code: "114", name: "Agricultural Engineering" },
    { code: "115", name: "Forestry Engineering" },
    { code: "119", name: "Postharvest Technology" },
  ],
  "STEI": [
    { code: "132", name: "Electrical Engineering" },
    { code: "135", name: "Informatics/Computer Science" },
    { code: "180", name: "Electrical Power Engineering" },
    { code: "181", name: "Telecommunication Engineering" },
    { code: "182", name: "Information System and Technology" },
    { code: "183", name: "Biomedical Engineering" },
  ],
  "SF": [
    { code: "107", name: "Pharmaceutical Science and Technology" },
    { code: "116", name: "Clinical and Community Pharmacy" },
  ],
  "SAPPK": [
    { code: "152", name: "Architecture" },
    { code: "154", name: "Urban and Regional Planning" },
    { code: "156", name: "Urban and Regional Planning (Cirebon Campus)" },
  ],
  "SBM": [
    { code: "190", name: "Management" },
    { code: "192", name: "Entrepreneurship" },
  ],
};

export const FACULTY_NAMES: Record<string, string> = {
  "FMIPA": "Faculty of Mathematics and Natural Sciences",
  "FITB": "Faculty of Earth Sciences and Technology",
  "FTI": "Faculty of Industrial Technology",
  "FTMD": "Faculty of Mechanical and Aerospace Engineering",
  "FTTM": "Faculty of Mining and Petroleum Engineering",
  "FTSL": "Faculty of Civil and Environmental Engineering",
  "FSRD": "Faculty of Art and Design",
  "SITH": "School of Life Sciences and Technology",
  "STEI": "School of Electrical Engineering and Informatics",
  "SF": "School of Pharmacy",
  "SAPPK": "School of Architecture, Planning, and Policy Development",
  "SBM": "School of Business and Management",
};

export type Rumpun = "Art" | "Technology" | "Discovery";

export interface UserProfile {
  uid: string;
  htaId: string;
  email: string;
  name: string;
  faculty: string;
  major: string;
  majorCode?: string;
  year: number;
  whatsapp?: string;
  avatarUrl: string | null;
  classcardTheme: Theme;
  skills: string[];
  softSkills?: string[];
  interests?: string[];
  preferredRole?: string | null;
  pkmRole?: string | null;
  fields?: string[];
  institution?: string;
  /** Own profile and admin views only. Never in another user's data. */
  nim?: string | null;
  linkedinUrl?: string | null;
  hasCv?: boolean;
  username?: string | null;
  headline?: string;
  competitionInterests?: string[];
  openToTeam?: boolean;
  directoryVisible?: boolean;
  portfolioUrl?: string | null;
  githubUrl?: string | null;
  lineId?: string | null;
  achievements?: { title: string; year?: number; result?: string }[];
  /** Short-lived signed URL; only present on the user's own profile responses. */
  cvUrl?: string | null;
  bio: string;
  isVerified: boolean;
  role: UserRole;
  emailConfirmed?: boolean;
  provider?: string;
  lastSignInAt?: string | null;
  createdAt: string;
  updatedAt?: string;
}

// ============================================================
// SPEAKERS
// ============================================================
export interface Speaker {
  id: string;
  name: string;
  roleTitle: string;
  institution: string;
  avatarUrl: string;
  bio?: string;
  linkedinUrl?: string;
  order: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// ============================================================
// OPPORTUNITIES
// ============================================================
export interface Opportunity {
  id: string;
  type: OpportunityType;
  title: string;
  slug: string;
  organizer: string;
  description: string;
  requiredSkills: string[];
  benefits: string[];
  deadline: string;
  isAnnual: boolean;
  link: string;
  posterUrl: string | null;
  status: Status;
  cpName: string;
  cpContact: string;
  location?: string;
  programBenefits?: string;
  eligibility?: string;
  howToApply?: string;
  timeline?: OpportunityTimeline[];
  scope?: string;
  levels?: string[];
  benefitCategories?: string[];
  openDate?: string | null;
  quota?: number | null;
  summary?: string | null;
  fundingType?: string | null;
  fundingAmount?: string | null;
  attendanceMode?: string | null;
  city?: string | null;
  country?: string | null;
  ageMin?: number | null;
  ageMax?: number | null;
  nationality?: string | null;
  minGpa?: number | null;
  duration?: string | null;
  programStart?: string | null;
  programEnd?: string | null;
  language?: string | null;
  fieldsOfStudy?: string[];
  tags?: string[];
  requiredDocuments?: string[];
  eligibilityCriteria?: unknown;
  applySteps?: unknown;
  selectionStages?: unknown;
  faqs?: unknown;
  quickFacts?: unknown;
  socialLinks?: unknown;
  tips?: string | null;
  contactEmail?: string | null;
  createdAt?: string;
}

export interface OpportunityTimeline {
  phase: string;
  date: string;
  description: string;
}

export interface CuratedOpportunity {
  id: string;
  title: string;
  type: OpportunityType;
  organizer: string;
  monthOpen: string;
  description: string;
  link: string;
}

// ============================================================
// EVENTS (PKM-Bootcamp & The Sandbox)
// ============================================================
export interface EventSpeaker {
  name: string;
  title: string;
  organization: string;
  photoUrl?: string;
  topic: string;
}

export interface EventModule {
  id: string;
  title: string;
  description: string;
  cluster?: "art" | "technology" | "discovery";
  durationHours: number;
  dateLabel?: string;
  order: number;
  pdfUrl?: string;
  preTestId?: string;
  postTestId?: string;
}

export interface GSICEvent {
  certificateEnabled?: boolean;
  id: string;
  slug?: string | null;
  dateLabel?: string | null;
  mode?: "online" | "onsite" | "hybrid";
  meetingUrl?: string | null;
  registrationOpen?: boolean;
  type: EventType;
  title: string;
  description: string;
  shortDescription: string;
  startDate: string | null;
  endDate: string | null;
  registrationDeadline: string | null;
  location: string | null;
  maxParticipants: number | null;
  comingSoon?: boolean;
  series?: string | null;
  currentParticipants: number;
  status: Status;
  clusters: ("art" | "technology" | "discovery")[];
  modules: EventModule[];
  speakers: EventSpeaker[];
  hasPreTest: boolean;
  hasPostTest: boolean;
  preTestId?: string;
  postTestId?: string;
  preTestExplanation: string;
  postTestExplanation: string;
  createdBy: string;
  createdAt: string;
}

// ============================================================
// TESTS
// ============================================================
export interface TestQuestion {
  id: string;
  text: string;
  type: "multiple_choice" | "essay" | "likert" | "nps" | "single_choice" | "multi_select" | "short_text" | "long_text";
  options?: string[];
  correctAnswer?: string;
  points: number;
  explanation?: string;
  required?: boolean;
  scale?: number;
  lowLabel?: string;
  highLabel?: string;
  maxLength?: number;
}
export interface TestSection { title: string; questions: TestQuestion[] }

export interface Test {
  id: string;
  eventId: string;
  type: TestType;
  title: string;
  description: string;
  questions: TestQuestion[];
  durationMinutes: number;
  passingScore: number;
  key?: string | null;
  pairKey?: string | null;
  kind?: "pre_test" | "post_test" | "survey";
  episode?: number | null;
  code?: string | null;
  opensAt?: string | null;
  closesAt?: string | null;
  access?: "registered" | "signed_in";
  shuffleQuestions?: boolean;
  shuffleOptions?: boolean;
  showAnswersAfter?: "submit" | "pair_closed" | "never";
  sections?: TestSection[] | null;
}

export interface TestAnswer {
  questionId: string;
  answer: string;
}

export interface TestResult {
  id: string;
  testId: string;
  userId: string;
  answers: TestAnswer[];
  score: number;
  maxScore: number;
  completedAt: string;
}

// ============================================================
// REGISTRATIONS
// ============================================================
export interface Registration {
  id: string;
  userId: string;
  eventId: string;
  status: RegistrationStatus;
  preTestCompleted: boolean;
  postTestCompleted: boolean;
  registeredAt: string;
}

// ============================================================
// DOCUMENTS
// ============================================================
export interface GsicDocument {
  id: string;
  userId: string;
  title: string;
  author?: string;
  type: DocumentType;
  url: string;
  description?: string;
  tags: string[];
  opportunityId?: string;
  eventId?: string;
  uploadedAt: string;
}

// Backwards-compatible alias used throughout the existing codebase.
export interface Document extends GsicDocument {}

// ============================================================
// BLOG
// ============================================================
export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  coverImage?: string;
  authorId: string;
  author?: {
    id: string;
    name?: string | null;
    avatarUrl?: string | null;
    email?: string;
  };
  status: PostStatus;
  tags: string[];
  series?: string | null;
  seriesOrder?: number | null;
  lang?: string;
  byline?: string | null;
  reviewer?: string | null;
  checkedAt?: string | null;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
  readingTimeMinutes?: number;
}

// ============================================================
// USER PROGRESS
// ============================================================
export interface UserProgress {
  userId: string;
  bootcampsCompleted: number;
  testsTaken: number;
  averageScore: number;
  opportunitiesApplied: number;
  sandboxEventsJoined: number;
  skills: string[];
}