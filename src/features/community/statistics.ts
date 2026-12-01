import type { Book, Engagement } from './types';

export const BOOK_STATISTICS = [
  { key: 'currently_reading', label: 'Currently Reading' },
  { key: 'completed', label: 'Completed' },
  { key: 'want_to_read', label: 'Want to Read' },
  { key: 'next_reads', label: 'Next Reads' },
  { key: 'on_hold', label: 'On Hold' },
  { key: 'dropped', label: 'Dropped' },
  { key: 'want_to_reread', label: 'Want to Reread' },
  { key: 'views', label: 'Checking This Book / Views' },
  { key: 'average_rating', label: 'Average Rating' },
  { key: 'total_ratings', label: 'Total Ratings' },
  { key: 'good_book_votes', label: 'Good Book Votes' },
  { key: 'reviews', label: 'Reviews' },
  { key: 'comments', label: 'Comments' },
  { key: 'likes', label: 'Likes' },
] as const;

export type StatisticKey = (typeof BOOK_STATISTICS)[number]['key'];
export type BookStatistics = Record<StatisticKey, number>;
export type Benchmarks = Partial<BookStatistics>;

export function validateBenchmarks(input: unknown): Benchmarks {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Book statistics must be an object.');
  }
  const values = input as Record<string, unknown>;
  const output: Benchmarks = {};
  for (const [key, value] of Object.entries(values)) {
    const field = BOOK_STATISTICS.find(field => field.key === key);
    if (!field) throw new Error(`Unknown book statistic: ${key}`);
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
      throw new Error(`${field.label} must be a non-negative number.`);
    }
    if (field.key === 'average_rating') {
      if (value > 5) throw new Error('Average Rating must be between 0 and 5.');
    } else if (!Number.isSafeInteger(value)) {
      throw new Error(`${field.label} must be a whole number.`);
    }
    output[field.key] = value;
  }
  return output;
}

export function resolveBookStatistics(book: Pick<Book, 'benchmarks'>, activity?: Engagement) {
  const actual: BookStatistics = {
    currently_reading: Number(activity?.reading ?? 0),
    completed: Number(activity?.completed ?? 0),
    want_to_read: Number(activity?.want_to_read ?? 0),
    next_reads: Number(activity?.next_reads ?? 0),
    on_hold: Number(activity?.on_hold ?? 0),
    dropped: Number(activity?.dropped ?? 0),
    want_to_reread: Number(activity?.want_to_reread ?? 0),
    views: 0,
    average_rating: Number(activity?.rating ?? 0),
    total_ratings: Number(activity?.ratings ?? 0),
    good_book_votes: Number(activity?.votes ?? 0),
    reviews: Number(activity?.reviews ?? 0),
    comments: Number(activity?.comments ?? 0),
    likes: Number(activity?.likes ?? 0),
  };
  const benchmarks = validateBenchmarks(book.benchmarks);
  return { actual, display: { ...actual, ...benchmarks }, benchmarks };
}