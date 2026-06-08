import type {
  Course,
  Cutoff,
  CollegeImportRow,
  CollegeDetail,
  CollegeSummary,
  CreateDiscussionAnswerInput,
  CreateDiscussionQuestionInput,
  DiscussionAnswer,
  DiscussionQuestion,
  PredictorInput,
  PredictorMatch,
  Review,
  SavedComparison,
  SearchFilters,
  SearchResponse,
  UserSafe
} from "@/lib/types";
import { getPrisma } from "@/lib/prisma";
import { catalogFacets, seedColleges } from "@/lib/seed-data";

type DbCollege = Omit<CollegeDetail, "saved" | "courses" | "cutoffs" | "reviews" | "dataVerifiedAt"> & {
  createdAt: Date;
  updatedAt: Date;
  dataVerifiedAt: Date | null;
  courses: Array<Course & { id: string; collegeId: string }>;
  cutoffs: Array<Cutoff & { id: string; collegeId: string }>;
  reviews: Array<Review & { id: string; collegeId: string; createdAt: Date }>;
};

type UserWithPassword = UserSafe & {
  passwordHash: string;
};

type UserRole = UserSafe["role"];

type MemoryStore = {
  colleges: CollegeDetail[];
  users: Map<string, UserWithPassword>;
  sessions: Map<string, { userId: string; expiresAt: Date }>;
  savedColleges: Map<string, Set<string>>;
  savedComparisons: Map<string, SavedComparison[]>;
  discussionQuestions: Map<string, DiscussionQuestion>;
  discussionAnswers: Map<string, DiscussionAnswer[]>;
};

const memoryGlobal = globalThis as unknown as {
  campusCompassMemory?: MemoryStore;
};

function getMemory() {
  if (!memoryGlobal.campusCompassMemory) {
    memoryGlobal.campusCompassMemory = {
      colleges: seedColleges,
      users: new Map(),
      sessions: new Map(),
      savedColleges: new Map(),
      savedComparisons: new Map(),
      discussionQuestions: new Map(),
      discussionAnswers: new Map()
    };
  }

  return memoryGlobal.campusCompassMemory;
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function isNonEmpty(value?: string) {
  return Boolean(value && value.trim() && value !== "all");
}

function clampPage(value?: number) {
  if (!value || value < 1) return 1;
  return Math.floor(value);
}

function clampPageSize(value?: number) {
  if (!value || value < 1) return 8;
  return Math.min(24, Math.floor(value));
}

function getSavedSet(userId?: string) {
  if (!userId) return new Set<string>();
  return getMemory().savedColleges.get(userId) ?? new Set<string>();
}

function getMemoryUser(userId: string) {
  return getMemory().users.get(userId);
}

function normalizeRole(role?: string): UserRole {
  return role === "admin" ? "admin" : "student";
}

function toSummary(college: CollegeDetail, saved = false): CollegeSummary {
  return {
    id: college.id,
    slug: college.slug,
    name: college.name,
    city: college.city,
    state: college.state,
    type: college.type,
    annualFees: college.annualFees,
    rating: college.rating,
    medianPackage: college.medianPackage,
    highestPackage: college.highestPackage,
    placementRate: college.placementRate,
    nirfRank: college.nirfRank ?? null,
    dataVerifiedAt: college.dataVerifiedAt,
    dataSourceUrls: college.dataSourceUrls,
    dataNotes: college.dataNotes,
    exams: college.exams,
    programs: college.programs,
    saved
  };
}

function mapDbCollege(college: DbCollege, saved = false): CollegeDetail {
  return {
    id: college.id,
    slug: college.slug,
    name: college.name,
    city: college.city,
    state: college.state,
    type: college.type,
    overview: college.overview,
    established: college.established,
    accreditation: college.accreditation,
    annualFees: college.annualFees,
    rating: college.rating,
    medianPackage: college.medianPackage,
    highestPackage: college.highestPackage,
    placementRate: college.placementRate,
    campusSize: college.campusSize,
    nirfRank: college.nirfRank,
    dataVerifiedAt: college.dataVerifiedAt?.toISOString() ?? new Date(0).toISOString(),
    dataSourceUrls: college.dataSourceUrls,
    dataNotes: college.dataNotes,
    exams: college.exams,
    programs: college.programs,
    facilities: college.facilities,
    topRecruiters: college.topRecruiters,
    courses: college.courses.map((course) => ({
      id: course.id,
      name: course.name,
      duration: course.duration,
      annualFees: course.annualFees,
      seats: course.seats
    })),
    cutoffs: college.cutoffs.map((cutoff) => ({
      id: cutoff.id,
      exam: cutoff.exam,
      program: cutoff.program,
      category: cutoff.category,
      closingRank: cutoff.closingRank
    })),
    reviews: college.reviews.map((review) => ({
      id: review.id,
      author: review.author,
      rating: review.rating,
      graduationYear: review.graduationYear,
      text: review.text
    })),
    saved
  };
}

function sortColleges(colleges: CollegeDetail[], sort: SearchFilters["sort"]) {
  return [...colleges].sort((left, right) => {
    if (sort === "fees") return left.annualFees - right.annualFees;
    if (sort === "placements") return right.medianPackage - left.medianPackage;
    if (sort === "name") return left.name.localeCompare(right.name);
    return right.rating - left.rating;
  });
}

async function savedIdsFromDb(userId?: string) {
  const prisma = getPrisma();
  if (!prisma || !userId) return new Set<string>();

  const rows = await prisma.savedCollege.findMany({
    where: { userId },
    select: { collegeId: true }
  });

  return new Set(rows.map((row) => row.collegeId));
}

export async function searchColleges(
  filters: SearchFilters,
  userId?: string
): Promise<SearchResponse> {
  const page = clampPage(filters.page);
  const pageSize = clampPageSize(filters.pageSize);
  const prisma = getPrisma();

  if (!prisma) {
    const saved = getSavedSet(userId);
    const query = filters.query?.trim().toLowerCase();
    let results = getMemory().colleges.filter((college) => {
      const queryMatch =
        !query ||
        college.name.toLowerCase().includes(query) ||
        college.city.toLowerCase().includes(query) ||
        college.state.toLowerCase().includes(query);
      const stateMatch = !isNonEmpty(filters.state) || college.state === filters.state;
      const programMatch =
        !isNonEmpty(filters.program) || college.programs.includes(filters.program as string);
      const examMatch = !isNonEmpty(filters.exam) || college.exams.includes(filters.exam as string);
      const ratingMatch = !filters.minRating || college.rating >= filters.minRating;
      const feesMatch = !filters.maxFees || college.annualFees <= filters.maxFees;

      return queryMatch && stateMatch && programMatch && examMatch && ratingMatch && feesMatch;
    });

    results = sortColleges(results, filters.sort);
    const total = results.length;
    const offset = (page - 1) * pageSize;
    const colleges = results.slice(offset, offset + pageSize).map((college) => {
      return toSummary(college, saved.has(college.id));
    });

    return {
      colleges,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
      facets: catalogFacets
    };
  }

  type CollegeCountArgs = NonNullable<Parameters<typeof prisma.college.count>[0]>;
  type CollegeFindManyArgs = NonNullable<Parameters<typeof prisma.college.findMany>[0]>;
  type CollegeWhere = NonNullable<CollegeCountArgs["where"]>;

  const and: CollegeWhere[] = [];

  if (isNonEmpty(filters.query)) {
    const query = filters.query as string;
    and.push({
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { city: { contains: query, mode: "insensitive" } },
        { state: { contains: query, mode: "insensitive" } }
      ]
    });
  }

  if (isNonEmpty(filters.state)) and.push({ state: { equals: filters.state } });
  if (isNonEmpty(filters.program)) and.push({ programs: { has: filters.program as string } });
  if (isNonEmpty(filters.exam)) and.push({ exams: { has: filters.exam as string } });
  if (filters.minRating) and.push({ rating: { gte: filters.minRating } });
  if (filters.maxFees) and.push({ annualFees: { lte: filters.maxFees } });

  const where: CollegeCountArgs["where"] = and.length ? { AND: and } : {};
  const orderBy: CollegeFindManyArgs["orderBy"] =
    filters.sort === "fees"
      ? { annualFees: "asc" }
      : filters.sort === "placements"
        ? { medianPackage: "desc" }
        : filters.sort === "name"
          ? { name: "asc" }
          : { rating: "desc" };

  const [total, rows, savedIds, allRows] = await Promise.all([
    prisma.college.count({ where }),
    prisma.college.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { courses: true, cutoffs: true, reviews: true }
    }),
    savedIdsFromDb(userId),
    prisma.college.findMany({ select: { state: true, programs: true, exams: true } })
  ]);

  return {
    colleges: rows.map((college) => toSummary(mapDbCollege(college), savedIds.has(college.id))),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    facets: {
      states: Array.from(new Set(allRows.map((college) => college.state))).sort(),
      programs: Array.from(new Set(allRows.flatMap((college) => college.programs))).sort(),
      exams: Array.from(new Set(allRows.flatMap((college) => college.exams))).sort()
    }
  };
}

export async function getCollegeBySlug(slug: string, userId?: string) {
  const prisma = getPrisma();

  if (!prisma) {
    const saved = getSavedSet(userId);
    const college = getMemory().colleges.find((item) => item.slug === slug);
    return college ? { ...college, saved: saved.has(college.id) } : null;
  }

  const [college, savedIds] = await Promise.all([
    prisma.college.findUnique({
      where: { slug },
      include: { courses: true, cutoffs: true, reviews: true }
    }),
    savedIdsFromDb(userId)
  ]);

  return college ? mapDbCollege(college, savedIds.has(college.id)) : null;
}

export async function getCollegesByIds(ids: string[], userId?: string) {
  const uniqueIds = Array.from(new Set(ids)).slice(0, 3);
  const order = new Map(uniqueIds.map((id, index) => [id, index]));
  const prisma = getPrisma();

  if (!prisma) {
    const saved = getSavedSet(userId);
    return getMemory()
      .colleges.filter((college) => uniqueIds.includes(college.id))
      .map((college) => ({ ...college, saved: saved.has(college.id) }))
      .sort((left, right) => (order.get(left.id) ?? 0) - (order.get(right.id) ?? 0));
  }

  const [rows, savedIds] = await Promise.all([
    prisma.college.findMany({
      where: { id: { in: uniqueIds } },
      include: { courses: true, cutoffs: true, reviews: true }
    }),
    savedIdsFromDb(userId)
  ]);

  return rows
    .map((college) => mapDbCollege(college, savedIds.has(college.id)))
    .sort((left, right) => (order.get(left.id) ?? 0) - (order.get(right.id) ?? 0));
}

function confidenceFor(rank: number, closingRank: number): PredictorMatch["confidence"] {
  if (rank <= closingRank * 0.72) return "Likely";
  if (rank <= closingRank * 1.12) return "Reach";
  return "Ambitious";
}

function clampScore(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function rankFitScore(rank: number, closingRank: number) {
  const ratio = rank / closingRank;
  if (ratio <= 1.12) return clampScore(100 - Math.abs(ratio - 0.9) * 95);
  return clampScore(72 - (ratio - 1.12) * 120);
}

function placementScore(college: CollegeDetail) {
  const packageScore = Math.min(100, (college.medianPackage / 24) * 100);
  const placementRateScore = Math.min(100, college.placementRate);
  return clampScore(packageScore * 0.65 + placementRateScore * 0.35);
}

function feeScore(college: CollegeDetail) {
  return clampScore(100 - Math.max(0, (college.annualFees - 80_000) / 5_500));
}

function instituteScore(college: CollegeDetail) {
  if (!college.nirfRank) return clampScore(college.rating * 16);
  return clampScore(100 - Math.min(72, (college.nirfRank - 1) * 1.15));
}

function scoreBreakdownFor(rank: number, cutoff: Cutoff, college: CollegeDetail, exactProgram: boolean) {
  return {
    rank: rankFitScore(rank, cutoff.closingRank),
    program: exactProgram ? 100 : 70,
    placement: placementScore(college),
    fees: feeScore(college),
    institute: instituteScore(college)
  };
}

function fitScoreFor(rank: number, cutoff: Cutoff, college: CollegeDetail, exactProgram: boolean) {
  const breakdown = scoreBreakdownFor(rank, cutoff, college, exactProgram);
  return clampScore(
    breakdown.rank * 0.42 +
      breakdown.program * 0.16 +
      breakdown.placement * 0.18 +
      breakdown.fees * 0.1 +
      breakdown.institute * 0.14
  );
}

function riskFactorsFor(rank: number, cutoff: Cutoff, college: CollegeDetail) {
  const risks: string[] = [];
  if (rank > cutoff.closingRank) risks.push("Rank is outside the last recorded closing-rank line.");
  if (college.annualFees >= 350_000) risks.push("Annual fees are high compared with public options.");
  if (college.placementRate < 85) risks.push("Placement rate is below the strongest options in this catalog.");
  if (!college.nirfRank || college.nirfRank > 50) risks.push("Institute ranking signal is weaker or banded.");
  if (!risks.length) risks.push("No major catalog risk flags for the chosen exam and program.");
  return risks;
}

function explanationFor(rank: number, cutoff: Cutoff, college: CollegeDetail) {
  const delta = cutoff.closingRank - rank;
  const rankLine =
    delta >= 0
      ? `Your rank is ${delta.toLocaleString("en-IN")} within the ${cutoff.program} closing rank for ${cutoff.exam}.`
      : `Your rank is ${Math.abs(delta).toLocaleString("en-IN")} beyond the ${cutoff.program} closing rank for ${cutoff.exam}, so this is a stretch option.`;
  const sourceLine = college.nirfRank
    ? ` NIRF 2025 Engineering rank ${college.nirfRank} and median placement package of ${college.medianPackage} LPA are included in the score.`
    : ` Placement strength, fee fit, and catalog source confidence are included because this college has no exact NIRF top-100 rank.`;

  return `${rankLine}${sourceLine}`;
}

function bestCutoffFor(college: CollegeDetail, input: PredictorInput, program?: string) {
  const exactCutoffs = college.cutoffs
    .filter((cutoff) => cutoff.exam === input.exam)
    .filter((cutoff) => !program || cutoff.program === program)
    .sort((left, right) => rankFitScore(input.rank, right.closingRank) - rankFitScore(input.rank, left.closingRank));

  if (exactCutoffs.length) return { cutoff: exactCutoffs[0], exactProgram: true };

  const fallbackCutoffs = college.cutoffs
    .filter((cutoff) => cutoff.exam === input.exam)
    .sort((left, right) => rankFitScore(input.rank, right.closingRank) - rankFitScore(input.rank, left.closingRank));

  return fallbackCutoffs[0] ? { cutoff: fallbackCutoffs[0], exactProgram: false } : null;
}

export async function predictColleges(
  input: PredictorInput,
  userId?: string
): Promise<PredictorMatch[]> {
  const prisma = getPrisma();
  const program = input.program && input.program !== "all" ? input.program : undefined;

  const buildMatches = (colleges: CollegeDetail[]) => {
    const saved = getSavedSet(userId);

    return colleges
      .map((college) => {
        const match = bestCutoffFor(college, input, program);
        if (!match) return null;
        const { cutoff: reachable, exactProgram } = match;
        const scoreBreakdown = scoreBreakdownFor(input.rank, reachable, college, exactProgram);

        return {
          ...toSummary(college, saved.has(college.id)),
          matchedCutoff: reachable,
          confidence: confidenceFor(input.rank, reachable.closingRank),
          fitScore: fitScoreFor(input.rank, reachable, college, exactProgram),
          rankDelta: reachable.closingRank - input.rank,
          scoreBreakdown,
          riskFactors: riskFactorsFor(input.rank, reachable, college),
          explanation: explanationFor(input.rank, reachable, college)
        };
      })
      .filter(Boolean)
      .sort((left, right) => {
        return (right as PredictorMatch).fitScore - (left as PredictorMatch).fitScore;
      })
      .slice(0, 6) as PredictorMatch[];
  };

  if (!prisma) {
    return buildMatches(
      getMemory().colleges.filter((college) => {
        return college.exams.includes(input.exam) && (!program || college.programs.includes(program));
      })
    );
  }

  const rows = await prisma.college.findMany({
    where: {
      exams: { has: input.exam },
      ...(program ? { programs: { has: program } } : {})
    },
    include: { courses: true, cutoffs: true, reviews: true }
  });

  const savedIds = await savedIdsFromDb(userId);
  return buildMatches(rows.map((college) => mapDbCollege(college, savedIds.has(college.id))));
}

export async function createUserRecord(
  name: string,
  email: string,
  passwordHash: string,
  role: UserRole = "student"
): Promise<UserSafe> {
  const prisma = getPrisma();
  const normalizedEmail = normalizeEmail(email);
  const normalizedRole = normalizeRole(role);

  if (!prisma) {
    const memory = getMemory();
    const existing = Array.from(memory.users.values()).find((user) => user.email === normalizedEmail);
    if (existing) throw new Error("An account already exists for this email.");

    const user = {
      id: crypto.randomUUID(),
      name,
      email: normalizedEmail,
      passwordHash,
      role: normalizedRole
    };
    memory.users.set(user.id, user);
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  }

  const user = await prisma.user.create({
    data: { name, email: normalizedEmail, passwordHash, role: normalizedRole },
    select: { id: true, name: true, email: true, role: true }
  });

  return { ...user, role: normalizeRole(user.role) };
}

export async function findUserByEmail(email: string): Promise<UserWithPassword | null> {
  const prisma = getPrisma();
  const normalizedEmail = normalizeEmail(email);

  if (!prisma) {
    return (
      Array.from(getMemory().users.values()).find((user) => user.email === normalizedEmail) ?? null
    );
  }

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true, name: true, email: true, role: true, passwordHash: true }
  });

  return user ? { ...user, role: normalizeRole(user.role) } : null;
}

export async function createSessionRecord(userId: string) {
  const session = {
    id: crypto.randomUUID(),
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7)
  };
  const prisma = getPrisma();

  if (!prisma) {
    getMemory().sessions.set(session.id, { userId, expiresAt: session.expiresAt });
    return session;
  }

  await prisma.session.create({
    data: { id: session.id, userId, expiresAt: session.expiresAt }
  });

  return session;
}

export async function getUserBySession(sessionId?: string): Promise<UserSafe | null> {
  if (!sessionId) return null;
  const prisma = getPrisma();

  if (!prisma) {
    const memory = getMemory();
    const session = memory.sessions.get(sessionId);
    if (!session) return null;
    if (session.expiresAt.getTime() < Date.now()) {
      memory.sessions.delete(sessionId);
      return null;
    }

    const user = memory.users.get(session.userId);
    return user ? { id: user.id, name: user.name, email: user.email, role: user.role } : null;
  }

  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: { user: { select: { id: true, name: true, email: true, role: true } } }
  });

  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now()) {
    await prisma.session.delete({ where: { id: sessionId } });
    return null;
  }

  return { ...session.user, role: normalizeRole(session.user.role) };
}

export function isAdminUser(user: UserSafe | null | undefined) {
  return user?.role === "admin";
}

export async function deleteSessionRecord(sessionId?: string) {
  if (!sessionId) return;
  const prisma = getPrisma();

  if (!prisma) {
    getMemory().sessions.delete(sessionId);
    return;
  }

  await prisma.session.deleteMany({ where: { id: sessionId } });
}

export async function toggleSavedCollege(userId: string, collegeId: string) {
  const prisma = getPrisma();

  if (!prisma) {
    const memory = getMemory();
    if (!memory.colleges.some((college) => college.id === collegeId)) {
      throw new Error("College not found.");
    }

    const set = memory.savedColleges.get(userId) ?? new Set<string>();
    const saved = !set.has(collegeId);
    if (saved) set.add(collegeId);
    else set.delete(collegeId);
    memory.savedColleges.set(userId, set);
    return { saved };
  }

  const college = await prisma.college.findUnique({ where: { id: collegeId }, select: { id: true } });
  if (!college) throw new Error("College not found.");

  const existing = await prisma.savedCollege.findUnique({
    where: { userId_collegeId: { userId, collegeId } }
  });

  if (existing) {
    await prisma.savedCollege.delete({ where: { id: existing.id } });
    return { saved: false };
  }

  await prisma.savedCollege.create({ data: { userId, collegeId } });
  return { saved: true };
}

export async function getSavedColleges(userId: string) {
  const prisma = getPrisma();

  if (!prisma) {
    const saved = getSavedSet(userId);
    return getMemory()
      .colleges.filter((college) => saved.has(college.id))
      .map((college) => toSummary(college, true));
  }

  const rows = await prisma.savedCollege.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      college: {
        include: { courses: true, cutoffs: true, reviews: true }
      }
    }
  });

  return rows.map((row) => toSummary(mapDbCollege(row.college), true));
}

export async function saveComparison(userId: string, name: string | undefined, collegeIds: string[]) {
  const uniqueIds = Array.from(new Set(collegeIds)).slice(0, 3);
  if (uniqueIds.length < 2) throw new Error("Choose at least two colleges.");
  const colleges = await getCollegesByIds(uniqueIds, userId);
  if (colleges.length !== uniqueIds.length) throw new Error("One or more colleges could not be found.");
  const comparisonName = name || colleges.map((college) => college.name.split(",")[0]).join(" vs ");
  const comparison: SavedComparison = {
    id: crypto.randomUUID(),
    name: comparisonName,
    collegeIds: uniqueIds,
    createdAt: new Date().toISOString()
  };
  const prisma = getPrisma();

  if (!prisma) {
    const memory = getMemory();
    const current = memory.savedComparisons.get(userId) ?? [];
    memory.savedComparisons.set(userId, [comparison, ...current]);
    return comparison;
  }

  const saved = await prisma.savedComparison.create({
    data: { userId, name: comparison.name, collegeIds: uniqueIds }
  });

  return {
    id: saved.id,
    name: saved.name,
    collegeIds: saved.collegeIds,
    createdAt: saved.createdAt.toISOString()
  };
}

export async function getSavedComparisons(userId: string) {
  const prisma = getPrisma();

  if (!prisma) {
    return getMemory().savedComparisons.get(userId) ?? [];
  }

  const rows = await prisma.savedComparison.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" }
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    collegeIds: row.collegeIds,
    createdAt: row.createdAt.toISOString()
  }));
}

export async function getCollegeDiscussions(collegeId: string): Promise<DiscussionQuestion[]> {
  const prisma = getPrisma();

  if (!prisma) {
    const memory = getMemory();
    return Array.from(memory.discussionQuestions.values())
      .filter((question) => question.collegeId === collegeId)
      .map((question) => ({
        ...question,
        answers: memory.discussionAnswers.get(question.id) ?? []
      }))
      .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt));
  }

  const rows = await prisma.discussionQuestion.findMany({
    where: { collegeId },
    orderBy: { createdAt: "desc" },
    include: { answers: { orderBy: { createdAt: "asc" } } }
  });

  return rows.map((question) => ({
    id: question.id,
    collegeId: question.collegeId,
    authorName: question.authorName,
    title: question.title,
    body: question.body,
    createdAt: question.createdAt.toISOString(),
    answers: question.answers.map((answer) => ({
      id: answer.id,
      questionId: answer.questionId,
      authorName: answer.authorName,
      body: answer.body,
      createdAt: answer.createdAt.toISOString()
    }))
  }));
}

export async function createDiscussionQuestion(
  userId: string,
  input: CreateDiscussionQuestionInput
): Promise<DiscussionQuestion> {
  const prisma = getPrisma();

  if (!prisma) {
    const memory = getMemory();
    const college = memory.colleges.find((item) => item.id === input.collegeId);
    const user = getMemoryUser(userId);
    if (!college) throw new Error("College not found.");
    if (!user) throw new Error("User not found.");

    const question: DiscussionQuestion = {
      id: crypto.randomUUID(),
      collegeId: input.collegeId,
      authorName: user.name,
      title: input.title,
      body: input.body,
      createdAt: new Date().toISOString(),
      answers: []
    };
    memory.discussionQuestions.set(question.id, question);
    return question;
  }

  const [college, user] = await Promise.all([
    prisma.college.findUnique({ where: { id: input.collegeId }, select: { id: true } }),
    prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true } })
  ]);
  if (!college) throw new Error("College not found.");
  if (!user) throw new Error("User not found.");

  const question = await prisma.discussionQuestion.create({
    data: {
      collegeId: input.collegeId,
      userId,
      authorName: user.name,
      title: input.title,
      body: input.body
    },
    include: { answers: true }
  });

  return {
    id: question.id,
    collegeId: question.collegeId,
    authorName: question.authorName,
    title: question.title,
    body: question.body,
    createdAt: question.createdAt.toISOString(),
    answers: []
  };
}

export async function createDiscussionAnswer(
  userId: string,
  questionId: string,
  input: CreateDiscussionAnswerInput
): Promise<DiscussionAnswer> {
  const prisma = getPrisma();

  if (!prisma) {
    const memory = getMemory();
    const question = memory.discussionQuestions.get(questionId);
    const user = getMemoryUser(userId);
    if (!question) throw new Error("Question not found.");
    if (!user) throw new Error("User not found.");

    const answer: DiscussionAnswer = {
      id: crypto.randomUUID(),
      questionId,
      authorName: user.name,
      body: input.body,
      createdAt: new Date().toISOString()
    };
    memory.discussionAnswers.set(questionId, [...(memory.discussionAnswers.get(questionId) ?? []), answer]);
    return answer;
  }

  const [question, user] = await Promise.all([
    prisma.discussionQuestion.findUnique({ where: { id: questionId }, select: { id: true } }),
    prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true } })
  ]);
  if (!question) throw new Error("Question not found.");
  if (!user) throw new Error("User not found.");

  const answer = await prisma.discussionAnswer.create({
    data: {
      questionId,
      userId,
      authorName: user.name,
      body: input.body
    }
  });

  return {
    id: answer.id,
    questionId: answer.questionId,
    authorName: answer.authorName,
    body: answer.body,
    createdAt: answer.createdAt.toISOString()
  };
}

function defaultCourseFromImport(row: CollegeImportRow) {
  return {
    name: `${row.programs[0] ?? "General"} Program`,
    duration: "4 years",
    annualFees: row.annualFees,
    seats: 120
  };
}

export async function importCollegeRows(rows: CollegeImportRow[]) {
  const prisma = getPrisma();

  if (!prisma) {
    const memory = getMemory();
    for (const row of rows) {
      const detail: CollegeDetail = {
        ...row,
        id: row.slug,
        nirfRank: row.nirfRank ?? null,
        dataVerifiedAt: row.dataVerifiedAt ?? new Date().toISOString(),
        dataSourceUrls: row.dataSourceUrls ?? [],
        dataNotes: row.dataNotes ?? "Imported from admin CSV.",
        courses: [defaultCourseFromImport(row)],
        cutoffs: [],
        reviews: [],
        saved: false
      };
      const existingIndex = memory.colleges.findIndex((college) => college.slug === row.slug);
      if (existingIndex >= 0) memory.colleges[existingIndex] = detail;
      else memory.colleges.push(detail);
    }
    return { imported: rows.length };
  }

  for (const row of rows) {
    await prisma.college.upsert({
      where: { slug: row.slug },
      update: {
        name: row.name,
        city: row.city,
        state: row.state,
        type: row.type,
        overview: row.overview,
        established: row.established,
        accreditation: row.accreditation,
        annualFees: row.annualFees,
        rating: row.rating,
        medianPackage: row.medianPackage,
        highestPackage: row.highestPackage,
        placementRate: row.placementRate,
        campusSize: row.campusSize,
        nirfRank: row.nirfRank ?? null,
        dataVerifiedAt: row.dataVerifiedAt ? new Date(row.dataVerifiedAt) : new Date(),
        dataSourceUrls: row.dataSourceUrls ?? [],
        dataNotes: row.dataNotes ?? "Imported from admin CSV.",
        exams: row.exams,
        programs: row.programs,
        facilities: row.facilities,
        topRecruiters: row.topRecruiters
      },
      create: {
        id: row.slug,
        slug: row.slug,
        name: row.name,
        city: row.city,
        state: row.state,
        type: row.type,
        overview: row.overview,
        established: row.established,
        accreditation: row.accreditation,
        annualFees: row.annualFees,
        rating: row.rating,
        medianPackage: row.medianPackage,
        highestPackage: row.highestPackage,
        placementRate: row.placementRate,
        campusSize: row.campusSize,
        nirfRank: row.nirfRank ?? null,
        dataVerifiedAt: row.dataVerifiedAt ? new Date(row.dataVerifiedAt) : new Date(),
        dataSourceUrls: row.dataSourceUrls ?? [],
        dataNotes: row.dataNotes ?? "Imported from admin CSV.",
        exams: row.exams,
        programs: row.programs,
        facilities: row.facilities,
        topRecruiters: row.topRecruiters,
        courses: { create: defaultCourseFromImport(row) }
      }
    });
  }

  return { imported: rows.length };
}
