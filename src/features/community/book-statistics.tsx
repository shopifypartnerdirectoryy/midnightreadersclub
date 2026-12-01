import type { Book, Engagement } from './types';
import { BOOK_STATISTICS, resolveBookStatistics } from './statistics';

export function BookStatisticsPanel({ book, activity }: { book: Book; activity: Engagement | undefined }) {
  const { display, actual, benchmarks } = resolveBookStatistics(book, activity);
  return <section aria-label="Book statistics" className="border-y border-border py-6 my-6">
    <h2 className="editorial text-xl mb-5">At the reading table</h2>
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-6">
      {BOOK_STATISTICS.map(({ key, label }) => <div key={key} data-statistic={key}>
        <strong className="editorial text-2xl" data-statistic-value>{key === 'average_rating' ? display[key].toFixed(1) : display[key].toLocaleString('en-US')}</strong>
        <p className="text-xs mt-1">{label}</p>
        <p className="text-[10px] text-muted-foreground mt-1">
          {benchmarks[key] !== undefined
            ? `Display benchmark · ${key === 'average_rating' ? actual[key].toFixed(1) : actual[key].toLocaleString('en-US')} from readers`
            : key === 'views' ? 'No view count recorded' : 'Reader activity'}
        </p>
      </div>)}
      <div data-statistic="discussion_activity">
        <strong className="editorial text-2xl" data-statistic-value>{Number(activity?.discussions ?? 0).toLocaleString('en-US')}</strong>
        <p className="text-xs mt-1">Discussion Activity</p>
        <p className="text-[10px] text-muted-foreground mt-1">Reader activity</p>
      </div>
    </div>
  </section>;
}