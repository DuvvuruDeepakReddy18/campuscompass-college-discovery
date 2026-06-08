export type Course = {
  id?: string;
  name: string;
  duration: string;
  annualFees: number;
  seats: number;
};

export type Cutoff = {
  id?: string;
  exam: string;
  program: string;
  category: string;
  closingRank: number;
};

export type Review = {
  id?: string;
  author: string;
  rating: number;
  graduationYear: number;
  text: string;
};

export type CollegeSummary = {
  id: string;
  slug: string;
  name: string;
  city: string;
  state: string;
  type: string;
  annualFees: number;
  rating: number;
  medianPackage: number;
  highestPackage: number;
  placementRate: number;
  nirfRank?: number | null;
  dataVerifiedAt: string;
  dataSourceUrls: string[];
  dataNotes: string;
  exams: string[];
  programs: string[];
  saved: boolean;
};

export type CollegeDetail = CollegeSummary & {
  overview: string;
  established: number;
  accreditation: string;
  campusSize: number;
  facilities: string[];
  topRecruiters: string[];
  courses: Course[];
  cutoffs: Cutoff[];
  reviews: Review[];
};

export type SearchFilters = {
  query?: string;
  state?: string;
  program?: string;
  exam?: string;
  minRating?: number;
  maxFees?: number;
  page?: number;
  pageSize?: number;
  sort?: "rating" | "fees" | "placements" | "name";
};

export type SearchResponse = {
  colleges: CollegeSummary[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  facets: {
    states: string[];
    programs: string[];
    exams: string[];
  };
};

export type PredictorInput = {
  exam: string;
  rank: number;
  program?: string;
};

export type PredictorMatch = CollegeSummary & {
  matchedCutoff: Cutoff;
  confidence: "Likely" | "Reach" | "Ambitious";
  fitScore: number;
  rankDelta: number;
  scoreBreakdown: {
    rank: number;
    program: number;
    placement: number;
    fees: number;
    institute: number;
  };
  riskFactors: string[];
  explanation: string;
};

export type UserSafe = {
  id: string;
  name: string;
  email: string;
  role: "student" | "admin";
};

export type SavedComparison = {
  id: string;
  name: string;
  collegeIds: string[];
  createdAt: string;
};

export type DiscussionAnswer = {
  id: string;
  questionId: string;
  authorName: string;
  body: string;
  createdAt: string;
};

export type DiscussionQuestion = {
  id: string;
  collegeId: string;
  authorName: string;
  title: string;
  body: string;
  createdAt: string;
  answers: DiscussionAnswer[];
};

export type CreateDiscussionQuestionInput = {
  collegeId: string;
  title: string;
  body: string;
};

export type CreateDiscussionAnswerInput = {
  body: string;
};

export type CollegeImportRow = {
  slug: string;
  name: string;
  city: string;
  state: string;
  type: string;
  overview: string;
  established: number;
  accreditation: string;
  annualFees: number;
  rating: number;
  medianPackage: number;
  highestPackage: number;
  placementRate: number;
  campusSize: number;
  nirfRank?: number | null;
  dataVerifiedAt?: string;
  dataSourceUrls?: string[];
  dataNotes?: string;
  exams: string[];
  programs: string[];
  facilities: string[];
  topRecruiters: string[];
};
