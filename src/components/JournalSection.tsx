import { ArrowUpRight, Clock } from 'lucide-react'
import { QUICK_LOOKUP_TAGS, type JournalArticle } from '../data/travelData'
import { Tilt3D } from './Tilt3D'

interface JournalSectionProps {
  articles: JournalArticle[]
  onReadArticle: (article: JournalArticle) => void
  onQuickAction: (action: (typeof QUICK_LOOKUP_TAGS)[number]['action']) => void
}

export function JournalSection({
  articles,
  onReadArticle,
  onQuickAction,
}: JournalSectionProps) {
  return (
    <section
      id="journal"
      className="mx-auto max-w-[1240px] px-4 pt-16 pb-20 sm:px-6 sm:pt-20 lg:px-10"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-[34px]">
            Kinh nghiệm du lịch vùng cao
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted sm:text-[15px]">
            Bài viết thực tế từ người bản địa giúp bạn chuẩn bị hành trình săn mây trọn vẹn nhất.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onReadArticle(articles[0])}
          className="inline-flex min-h-[36px] items-center gap-1 self-start py-1.5 text-sm font-bold text-forest-700 hover:text-forest-900 sm:self-auto"
        >
          <span>Đọc cẩm nang nổi bật</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* 3-Column Editorial Article Grid */}
      <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-3">
        {articles.map((art) => (
          <Tilt3D key={art.id} maxTilt={4.5} className="bm-scroll-reveal rounded-[22px]">
            <article className="group flex h-full flex-col rounded-[22px] p-1">
            <button
              type="button"
              onClick={() => onReadArticle(art)}
              className="aspect-[16/10] w-full overflow-hidden rounded-[22px] bg-forest-900 text-left"
            >
              <img
                src={art.image}
                alt={art.title}
                loading="lazy"
                width={640}
                height={400}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </button>

            <div className="mt-3.5 flex items-center gap-3 text-xs font-semibold text-forest-700">
              <span>{art.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-ink-muted">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {art.readTime}
              </span>
            </div>

            <h3 className="mt-2 text-lg leading-snug font-extrabold text-ink">
              <button
                type="button"
                onClick={() => onReadArticle(art)}
                className="inline-block min-h-[28px] py-0.5 text-left transition-colors hover:text-forest-700"
              >
                {art.title}
              </button>
            </h3>

            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-muted">
              {art.excerpt}
            </p>
            </article>
          </Tilt3D>
        ))}
      </div>

      {/* Signature Quick-Lookup Pill Bar ("Tra nhanh trước khi đi:") */}
      <div className="mt-10 flex flex-wrap items-center gap-2.5 border-t border-forest-900/10 pt-7">
        <span className="mr-1 text-sm font-extrabold text-ink">
          Tra nhanh trước khi đi:
        </span>
        {QUICK_LOOKUP_TAGS.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onQuickAction(item.action)}
            className="min-h-[38px] whitespace-nowrap rounded-full border border-forest-300/80 bg-forest-50/75 px-4 text-xs font-bold text-forest-800 transition-colors hover:border-forest-600 hover:bg-forest-800 hover:text-white"
          >
            {item.label}
          </button>
        ))}
      </div>
    </section>
  )
}
