import { getCategories, getCourses, getInstructors, getReviews } from '../data/dataService.js'
import { effectivePrice } from './pricing.js'

export const PAGE_SIZE = 7
export const LEVELS = ['Beginner', 'Intermediate', 'Advanced']
export const SORTS = {
  relevant: 'Most Relevant',
  rating: 'Highest Rated',
  'price-asc': 'Lowest Price',
  'price-desc': 'Highest Price',
}

const normalize = (value) =>
  String(value ?? '')
    .trim()
    .toLowerCase()
export const fullName = (person) => [person?.firstName, person?.lastName].filter(Boolean).join(' ')
// The largest step that lands exactly on every course price.
const gcd = (a, b) => (b ? gcd(b, a % b) : a)

// A failed read gives null, so it is not mistaken for an empty collection.
function load(getter) {
  try {
    return getter().filter((item) => item && typeof item === 'object')
  } catch (error) {
    console.error(error)
    return null
  }
}

export function loadData() {
  const courses = load(getCourses)
  const instructors = load(getInstructors)
  const categories = load(getCategories)
  const reviews = load(getReviews)

  const ratings = new Map()
  for (const { courseId, rating } of reviews ?? []) {
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) continue
    const entry = ratings.get(courseId) ?? { total: 0, count: 0 }
    ratings.set(courseId, { total: entry.total + rating, count: entry.count + 1 })
  }

  const prices = (courses ?? []).map(effectivePrice).filter((price) => price !== null)
  const min = prices.length ? Math.min(...prices) : 0
  const max = prices.length ? Math.max(...prices) : 0
  const step = prices.reduce((result, price) => gcd(result, price - min), 0) || 1

  return {
    courses,
    instructors: instructors ?? [],
    categories: categories ?? [],
    ratings,
    bounds: { min, max, step },
    languages: [...new Set((courses ?? []).map((c) => c.language).filter(Boolean))],
    reviewsFailed: reviews === null,
    partialFailure: !instructors || !categories || !reviews,
  }
}

// Unknown or unusable URL values are ignored.
export function readFilters(params, data) {
  const { bounds } = data
  const price = (name, fallback) => {
    const raw = params.get(name)
    const value = Number(raw)
    if (!raw || !Number.isFinite(value)) return fallback
    return Math.min(bounds.max, Math.max(bounds.min, value))
  }
  const selected = (name, allowed) =>
    [...new Set(params.getAll(name))].filter((value) => allowed.includes(value))

  let minPrice = price('minPrice', bounds.min)
  let maxPrice = price('maxPrice', bounds.max)
  if (minPrice > maxPrice) [minPrice, maxPrice] = [bounds.min, bounds.max]

  const sort = params.get('sort')
  const page = Number(params.get('page'))

  return {
    search: (params.get('search') ?? '').trim(),
    category:
      data.categories.find((c) => normalize(c.name) === normalize(params.get('category'))) ?? null,
    minPrice,
    maxPrice,
    instructor: selected(
      'instructor',
      data.instructors.map((i) => i.id),
    ),
    level: selected('level', LEVELS),
    language: selected('language', data.languages),
    sort: Object.hasOwn(SORTS, sort ?? '') ? sort : 'relevant',
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}

export function getResults(data, filters) {
  const { bounds, ratings } = data
  const term = normalize(filters.search)
  const priceActive = filters.minPrice > bounds.min || filters.maxPrice < bounds.max
  const oneOf = (list, value) => list.length === 0 || list.includes(value)

  const results = data.courses.filter((course) => {
    const instructor = data.instructors.find((i) => i.id === course.instructorId)
    const category = data.categories.find((c) => c.id === course.categoryId)
    const price = effectivePrice(course)
    return (
      (!term ||
        [course.title, fullName(instructor), category?.name].some((text) =>
          normalize(text).includes(term),
        )) &&
      (!filters.category || course.categoryId === filters.category.id) &&
      (!priceActive ||
        (price !== null && price >= filters.minPrice && price <= filters.maxPrice)) &&
      oneOf(filters.instructor, course.instructorId) &&
      oneOf(filters.level, course.level) &&
      oneOf(filters.language, course.language)
    )
  })

  const average = (course) => {
    const entry = ratings.get(course.id)
    return entry ? entry.total / entry.count : 0
  }
  // Array sort is stable, so ties and "relevant" keep the original order.
  // Unrated courses and courses without a price go last.
  const compare = {
    rating: (a, b) => average(b) - average(a),
    'price-asc': (a, b) => (effectivePrice(a) ?? Infinity) - (effectivePrice(b) ?? Infinity),
    'price-desc': (a, b) => (effectivePrice(b) ?? -Infinity) - (effectivePrice(a) ?? -Infinity),
  }[filters.sort]

  return compare ? results.sort(compare) : results
}
