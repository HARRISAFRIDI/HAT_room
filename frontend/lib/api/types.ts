// Types mirroring the FastAPI response schemas (backend/schemas/*).

export type Option = "A" | "B" | "C" | "D";
export const OPTIONS: Option[] = ["A", "B", "C", "D"];

export interface Me {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  city: string | null;
  role: "student" | "admin";
  preferred_category: string | null;
  /** Display name of the track, e.g. HAT-ENGINEERING (MS). */
  preferred_category_name?: string | null;
  /** False for accounts created with Google that have not set a password. */
  has_password?: boolean;
  google_linked?: boolean;
  target_exam: string | null;
  daily_goal: number;
  created_at: string;
  is_super_admin: boolean;
  /** Premium is open (admins always). */
  is_premium?: boolean;
  premium_until?: string | null;
  /** false: a super admin switched Premium off, so everything is free for everyone. */
  premium_enabled?: boolean;
}

export interface SectionSummary {
  code: string;
  name: string;
  mcq_count: number;
}

export interface CategoryBrief {
  id: number;
  code: string;
  name: string;
  description: string | null;
  disciplines: string[];
  mcq_duration_min: number;
  essay_duration_min: number | null;
  total_mcqs: number;
  sections: SectionSummary[];
}

export interface Exam {
  id: number;
  code: string;
  name: string;
  description: string | null;
  categories: CategoryBrief[];
}

export interface TopicOut {
  id: number;
  name: string;
  available: number;
}

export interface SubjectOut {
  id: number;
  slug: string;
  name: string;
  mcq_count: number;
  available: number;
  topics: TopicOut[];
}

export interface SectionOut {
  id: number;
  code: string;
  name: string;
  mcq_count: number;
  available: number;
  subjects: SubjectOut[];
}

export interface CategoryOverview {
  exam: { id: number; code: string; name: string };
  category: {
    id: number;
    code: string;
    name: string;
    description: string | null;
    disciplines: string[];
    mcq_duration_min: number;
    essay_duration_min: number | null;
  };
  total_mcqs: number;
  total_available: number;
  sections: SectionOut[];
  mocks: { id: number; title: string; description: string | null; duration_min: number; question_count: number }[];
  essays: { argument: number; narrative: number; duration_min: number } | null;
}

export interface AttemptQuestion {
  position: number;
  section_id: number;
  subject_id: number;
  stem: string;
  image_url: string | null;
  options: Record<Option, string>;
  /** The admin removed this question; `stem` then holds a short note. */
  deleted?: boolean;
  selected: Option | null;
  marked: boolean;
  seq: number;
  checked: boolean;
  correct: Option | null;
  explanation: string | null;
}

export interface Attempt {
  id: string;
  title: string;
  mode: "topic" | "subject" | "section" | "full_mock" | "essay" | "quiz" | "mistakes" | "past_paper";
  status: "in_progress" | "submitted";
  essay_status: string;
  category: { code: string; name: string; exam: string };
  started_at: string;
  deadline_at: string | null;
  server_now: string;
  sections: { id: number; name: string }[];
  subjects: { id: number; name: string }[];
  questions: AttemptQuestion[];
}

export interface CheckResult {
  position: number;
  selected: Option | null;
  correct: Option;
  is_correct: boolean;
  explanation: string | null;
  solution: string | null;
}

export interface Breakdown {
  id: number;
  name: string;
  total: number;
  attempted: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  score: number;
  max_score: number;
}

export interface EssayResult {
  essay_type: "argument" | "narrative";
  topic: string | null;
  word_count: number;
  status: string;
  score: number | null;
  max_score: number;
  feedback: string | null;
  content: string;
}

export interface Result {
  attempt_id: string;
  title: string;
  mode: string;
  category: { code: string; name: string; exam: string };
  started_at: string;
  submitted_at: string | null;
  score: number;
  total_marks: number;
  percentage: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  accuracy: number;
  time_used_sec: number;
  question_count: number;
  sections: Breakdown[];
  subjects: Breakdown[];
  essay_status: string;
  essay_score: number | null;
  essay_total: number | null;
  essays: EssayResult[];
}

export interface ReviewItem {
  position: number;
  section: string;
  subject: string;
  topic: string | null;
  stem: string;
  image_url: string | null;
  options: Record<Option, string>;
  deleted?: boolean;
  selected: Option | null;
  correct: Option | null;
  is_correct: boolean | null;
  marked: boolean;
  explanation: string | null;
  solution: string | null;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface HistoryItem {
  id: string;
  title: string;
  mode: string;
  category_code: string;
  status: string;
  essay_status: string;
  started_at: string;
  submitted_at: string | null;
  score: number | null;
  total_marks: number | null;
  question_count: number;
}

export interface EssayState {
  attempt_id: string;
  title: string;
  mode: string;
  status: string;
  server_now: string;
  deadline_at: string | null;
  options: Record<"argument" | "narrative", { id: number; prompt: string }[]>;
  essays: {
    essay_type: "argument" | "narrative";
    topic_id: number | null;
    content: string;
    word_count: number;
    status: string;
    max_score: number;
    seq: number;
  }[];
}

// ---------------------------------------------------------------- progress

export interface SubjectStat {
  id: number;
  name: string;
  section: string;
  answered: number;
  correct: number;
  accuracy: number;
  seen: number;
  bank: number;
  coverage: number;
}

export type RecAction =
  | { type: "practice"; mode: "quiz" | "subject" | "section" | "mistakes"; ref_id: number | null; count: number }
  | { type: "link"; href: string };

export interface Overview {
  category: { code: string; name: string; exam: string };
  progress: { percent: number; seen: number; bank: number; answered: number; accuracy: number };
  streak: {
    current: number;
    best: number;
    active_today: boolean;
    last14: { date: string; count: number; active: boolean }[];
  };
  completed: { attempts: number; mocks: number; quizzes: number };
  scores: {
    recent: { id: string; title: string; mode: string; date: string; percent: number }[];
    average: number | null;
    best: number | null;
  };
  subjects: SubjectStat[];
  weak_subjects: SubjectStat[];
  strong_subjects: SubjectStat[];
  mistakes: { total: number; wrong: number };
  goals: { key: "daily" | "weekly" | "mock"; label: string; current: number; target: number }[];
  recommendations: { kind: string; title: string; body: string; action: RecAction }[];
  achievements: { key: string; title: string; description: string; earned: boolean }[];
  memorize: { due: number; new: number; reviewed_today: number };
  plan_today: { day: number; days: number; percent: number; behind: number; finished: boolean; tasks: PlanTask[] } | null;
  past_papers: { available: number; solved: number };
  lessons_done: number;
}

export interface MistakeItem {
  question_id: number;
  subject: string;
  subject_id: number;
  kind: "wrong" | "skipped" | "flagged";
  flagged: boolean;
  difficulty: "easy" | "medium" | "hard";
  seen_at: string;
  stem: string;
  image_url: string | null;
  options: Record<Option, string>;
  selected: Option | null;
  correct: Option;
  explanation: string | null;
  solution: string | null;
}

export interface Mistakes extends Page<MistakeItem> {
  counts: { all: number; wrong: number; skipped: number; flagged: number };
  subjects: { id: number; name: string; count: number }[];
}

// ---------------------------------------------------------------- memorize

export type DeckKind = "vocabulary" | "formula" | "fact";
export type CardStatus = "new" | "learning" | "mastered";

export interface DeckSummary {
  relevance?: string | null;
  id: number;
  kind: DeckKind;
  title: string;
  description: string | null;
  subject: string | null;
  total: number;
  new: number;
  due: number;
  mastered: number;
}

export interface Decks {
  decks: DeckSummary[];
  totals: { cards: number; due: number; new: number; mastered: number; reviewed_today: number };
}

export interface DeckDetail {
  relevance?: string | null;
  id: number;
  kind: DeckKind;
  title: string;
  description: string | null;
  subject: string | null;
  cards: { id: number; front: string; back: string; example: string | null; status: CardStatus; due_at: string | null }[];
}

export type Grade = "again" | "hard" | "good" | "easy";

export interface QueueCard {
  relevance?: string | null;
  id: number;
  front: string;
  back: string;
  example: string | null;
  deck_id: number;
  deck: string;
  kind: DeckKind;
  status: CardStatus;
  preview: Record<Grade, string>;
}

// ---------------------------------------------------------------- study plans

export type PlanTaskKind = "practice_subject" | "practice_section" | "quiz" | "mock" | "mistakes" | "memorize" | "essay";

export interface PlanTask {
  id: number;
  kind: PlanTaskKind;
  title: string;
  ref_id: number | null;
  count: number | null;
  minutes: number;
  done: boolean;
  manual: boolean;
  attempt_id: string | null;
  in_progress: boolean;
}

export interface StudyPlan {
  id: string;
  kind: "30" | "14" | "custom";
  days: number;
  start_date: string;
  end_date: string;
  exam_date: string | null;
  daily_minutes: number;
  category: string;
  category_name?: string | null;
  matches_track: boolean;
  today: number;
  finished: boolean;
  progress: { done: number; total: number; percent: number; behind: number };
  schedule: { day: number; date: string; tasks: PlanTask[]; done: boolean }[];
}

// ------------------------------------------------------------ past papers + learn

export interface PastPaper {
  id: number;
  title: string;
  description: string | null;
  year: number | null;
  held_on: string | null;
  held_time: string | null;
  duration_min: number;
  question_count: number;
  attempts: number;
  best: number | null;
  in_progress: string | null;
  last_attempt: string | null;
}

export interface PastPapers {
  category: { code: string; name: string };
  exam: string;
  papers: PastPaper[];
  totals: { papers: number; solved: number };
  /** Free plan: past-paper attempts allowed in this category (left is null with Premium). */
  access?: FreeAllowance & { premium: boolean };
}

export interface LessonCard {
  id: number;
  title: string;
  summary: string | null;
  minutes: number;
  done: boolean;
  /** Topic headings, in reading order. */
  topics?: string[];
  /** Part of Premium: the student sees the card but cannot open the lesson. */
  locked?: boolean;
}

export interface LearnHome {
  subjects: { id: number | null; name: string; slug: string; lessons: LessonCard[]; total: number; done: number }[];
  totals: { lessons: number; done: number };
  next: LessonCard | null;
  premium?: boolean;
  free_lessons_per_subject?: number;
  /** Study books for the student's test (the Dogar guide for USAT). */
  books?: StudyBook[];
}

export interface StudyBook {
  slug: string;
  title: string;
  publisher: string;
  pages: number;
  order_url: string;
}

/** A book opened for reading: `url` is a private link that expires after a few hours. */
export interface StudyBookOpen extends StudyBook {
  url: string;
  /** File size in bytes, so the reader can fetch only the pages it shows. */
  size: number;
}

export interface LessonDetail {
  id: number;
  title: string;
  summary: string | null;
  minutes: number;
  done: boolean;
  body: import("@/features/learn/lesson-body").LessonBlock[];
  subject: { id: number | null; name: string; slug: string | null };
  position: number;
  count: number;
  /** Lessons of this subject the student has finished. */
  subject_done?: number;
  prev: { id: number; title: string } | null;
  next: { id: number; title: string } | null;
  /** Premium lesson on the free plan: body holds only the topic headings. */
  locked?: boolean;
}

// ------------------------------------------------------------------ premium

export interface FreeAllowance {
  free: number;
  used: number;
  /** null when the student has Premium. */
  left: number | null;
}

export interface PaymentRequestOut {
  id: number;
  amount: number;
  transaction_ref: string | null;
  sender_number: string | null;
  note: string | null;
  status: "pending" | "approved" | "rejected";
  days: number;
  admin_note: string | null;
  created_at: string;
  reviewed_at: string | null;
}

export interface PaymentAccount {
  method: string;
  account_number: string;
  account_name: string;
}

export interface PremiumStatus {
  is_premium: boolean;
  premium_until: string | null;
  premium_enabled?: boolean;
  price: number;
  days: number;
  accounts: PaymentAccount[];
  usage: {
    premium: boolean;
    free_lessons_per_subject: number;
    past_papers: FreeAllowance;
    practice: FreeAllowance;
  };
  request: PaymentRequestOut | null;
}

export interface AdminPayment extends PaymentRequestOut {
  size: number;
  user_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  premium_until: string | null;
  premium_active: boolean;
  category: string | null;
  reviewer: string | null;
}

export interface AdminPayments {
  accounts: PaymentAccount[];
  paper_limits: Record<"HAT" | "USAT", number>;
  price: number;
  /** Premium switched on for the site. */
  enabled: boolean;
  items: AdminPayment[];
  counts: { pending: number; approved: number; rejected: number };
  premium_users: { user_id: string; full_name: string; email: string; premium_until: string }[];
}

// ------------------------------------------------------------------ forum

export type ForumSection = "general" | "verbal" | "analytical" | "quantitative" | "subjects" | "admissions";

export interface ForumAuthor {
  id: string | null;
  name: string;
  /** Posted by the HATroom team (an admin). */
  team: boolean;
}

export interface ForumThreadSummary {
  id: number;
  section: ForumSection;
  title: string;
  /** HAT or USAT; null when posted for everyone. */
  exam: string | null;
  author: ForumAuthor;
  pinned: boolean;
  locked: boolean;
  reply_count: number;
  created_at: string;
  last_activity_at: string;
  mine: boolean;
}

export interface ForumList {
  threads: ForumThreadSummary[];
  total: number;
  page: number;
  page_size: number;
  sections: ForumSection[];
  can_moderate: boolean;
  banned: boolean;
}

export interface ForumPostOut {
  id: number;
  body: string;
  author: ForumAuthor;
  created_at: string;
  mine: boolean;
}

export interface ForumThreadPage {
  thread: ForumThreadSummary & { body: string };
  posts: ForumPostOut[];
  can_moderate: boolean;
  banned: boolean;
}

export interface ForumBans {
  bans: { user_id: string; name: string; email: string; reason: string | null; created_at: string }[];
}

export interface Announcement {
  id: number;
  kind: "news" | "test_date";
  title: string;
  body: string | null;
  /** HAT or USAT; null when it is for everyone. */
  exam: string | null;
  test_date: string | null;
  register_by: string | null;
  /** Days from today in Pakistan; negative once the day has passed. */
  days_left: number | null;
  register_days_left: number | null;
  link_url: string | null;
  pinned: boolean;
  published: boolean;
  published_at: string | null;
}

export interface Announcements {
  test_dates: Announcement[];
  news: Announcement[];
}
