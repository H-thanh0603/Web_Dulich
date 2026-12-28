import { DESTINATIONS, PICKUP_FARES } from '../src/data/travelData.ts'
import type { TravelListing } from '../src/data/travelData.ts'
import { todayInVietnam } from '../src/data/booking.ts'
import { FAQ_ITEMS } from '../src/data/faq.ts'
import { parseIntent, type Intent, type IntentView, type JevResult } from '../src/data/intent.ts'
import { InputError } from './store.ts'

// Jev chỉ chọn trong danh sách cho sẵn; ngày tháng và con số do code tính.
const WHEN = { today: 'hom nay', tomorrow: 'ngay mai', this_weekend: 'cuoi tuan', next_weekend: 'cuoi tuan sau' }

type Answer = { choice?: string; confidence?: number; noul?: number }

/** Không gửi số điện thoại hay mã đơn ra ngoài */
export const scrub = (text: string) =>
  text.replace(/BM-[\w-]+/gi, '[mã đơn]').replace(/\+?\d(?:[\s.-]?\d){8,}/g, '[số]')

export function makeJev(apiKey: string, fetcher: typeof fetch = fetch) {
  // ponytail: cache trong một tiến trình, mất khi khởi động lại; đủ cho một máy chủ.
  const cache = new Map<string, JevResult>()

  return async (query: string, listings: TravelListing[]): Promise<JevResult> => {
    const state = scrub(query)
    const key = `${todayInVietnam()}|${state}|${JSON.stringify(listings)}`
    const hit = cache.get(key)
    if (hit) return hit

    const choice = (instructions: string, criteria: Record<string, string>) =>
      ({ type: 'choice', instructions, criteria: { ...criteria, none: 'Not stated' } })
    const questions: Record<string, object> = {
      view: choice('The text is typed on a Vietnamese mountain travel website. What does the traveler want to do?', {
        search: 'Find or book a place to stay, transport or tour',
        weather: 'Check the weather or the chance of seeing a sea of clouds',
        lookup: 'Check the status of an existing booking',
        plan: 'Plan an itinerary, estimate a budget or see the map',
        guide: 'Read travel tips and packing advice',
      }),
      service: choice('Which travel service does the traveler ask for?', {
        homestay: 'A place to sleep: homestay, room, bungalow, glamping', cabin: 'Sleeper bus ticket',
        motorbike: 'Motorbike rental', combo: 'Bundle of bus and stay', tour: 'Guided trek or tour',
      }),
      destination: choice('Which destination does the traveler want to visit?',
        Object.fromEntries(DESTINATIONS.map((item) => [item.id, `${item.name}, ${item.province}`]))),
      pickupCity: choice('Which city does the traveler depart from?',
        Object.fromEntries(PICKUP_FARES.map((fare) => [fare.city, fare.city]))),
      faq: choice('Which frequently asked question is the traveler asking? Choose one only if it asks the same thing. Asking about the weather or clouds on a particular day is not asking which season is best.',
        Object.fromEntries(FAQ_ITEMS.map((item, index) => [String(index), item.q]))),
      guests: choice('How many people are travelling?', {
        1: 'one, alone', 2: 'two, a couple', 3: 'three', 4: 'four', 5: 'five', 6: 'six or more',
      }),
      when: choice('When does the traveler want to leave?', {
        today: 'today', tomorrow: 'tomorrow', this_weekend: 'this coming weekend', next_weekend: 'the weekend of next week',
      }),
    }
    const offered = listings.slice(0, 40)
    offered.forEach((item, index) => {
      questions[`fit${index}`] = {
        type: 'noul',
        instructions: `Does this listing satisfy what the traveler asks for? Listing: ${item.title} (${item.categoryLabel}, ${item.location}). ${item.description} Amenities: ${item.amenities.join(', ')}.`,
      }
    })

    const response = await fetcher('https://api.typesafe.ai/v1/systemone', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'jev-1.16.0', state, questions }),
      signal: AbortSignal.timeout(4000),
    }).catch(() => null)
    const data = response?.ok ? await response.json().catch(() => null) as { answers?: Record<string, Answer> } | null : null
    if (!data?.answers) {
      console.error('Lỗi Jev', response?.status ?? 'không kết nối được')
      throw new InputError('Chưa hỏi được Jev.', 502)
    }
    const answers = data.answers

    const pick = (name: string, min = 0.6) => {
      const answer = answers[name]
      return answer?.choice && answer.choice !== 'none' && (answer.confidence ?? 0) >= min ? answer.choice : undefined
    }
    const when = pick('when') as keyof typeof WHEN | undefined
    const guests = Number(pick('guests') ?? 0)
    const intent: Intent = {
      service: pick('service') as Intent['service'],
      destination: pick('destination') as Intent['destination'],
      pickupCity: pick('pickupCity'),
      guests: guests >= 1 && guests <= 5 ? guests : undefined,
      checkIn: when && parseIntent(WHEN[when], todayInVietnam())?.checkIn,
    }
    const faq = pick('faq', 0.8)
    const result: JevResult = {
      ...(faq !== undefined && { faq: Number(faq) }),
      view: (pick('view', 0.7) ?? 'search') as IntentView,
      intent: Object.fromEntries(Object.entries(intent).filter(([, value]) => value !== undefined)),
      fits: offered.map((item, index) => ({ id: item.id, score: answers[`fit${index}`]?.noul ?? 0 }))
        .filter((fit) => fit.score >= 0.7).sort((a, b) => b.score - a.score),
    }
    if (cache.size >= 200) cache.delete(cache.keys().next().value!)
    cache.set(key, result)
    return result
  }
}
