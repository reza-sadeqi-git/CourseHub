import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import SearchBar from '../components/common/SearchBar.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import {
  getCategories,
  getCourses,
  getInstructors,
  getReviews,
  getUsers,
} from '../data/dataService.js'
import './Home.css'

const CATEGORY_NAMES = ['Programming', 'Design', 'Marketing', 'Business']

// Returns null when a collection cannot be read, so it is not mistaken for "empty".
function load(getter) {
  try {
    return getter().filter((item) => item && typeof item === 'object')
  } catch (error) {
    console.error(error)
    return null
  }
}

const loadHomeData = () => ({
  courses: load(getCourses),
  instructors: load(getInstructors),
  categories: load(getCategories),
  reviews: load(getReviews),
  users: load(getUsers),
})

const fullName = (person, fallback) =>
  [person?.firstName, person?.lastName].filter(Boolean).join(' ') || fallback

const hasDiscount = ({ price, discountPrice }) =>
  typeof price === 'number' &&
  typeof discountPrice === 'number' &&
  discountPrice > 0 &&
  discountPrice < price

const formatPrice = (value) => value.toLocaleString('en-US')

const coursePath = (id) => `/courses/${encodeURIComponent(id)}`

const LOAD_ERROR = 'This information could not be loaded.'

function CourseImage({ src, title }) {
  const [hasFailed, setHasFailed] = useState(false)
  if (!src || hasFailed) {
    return <div className="ch-home-image ch-home-image-fallback">No image available</div>
  }
  return <img className="ch-home-image" src={src} alt={title} onError={() => setHasFailed(true)} />
}

function Section({ id, title, viewAll, children }) {
  return (
    <section className="ch-home-section" aria-labelledby={id}>
      <div className="d-flex justify-content-between align-items-center gap-3 mb-3">
        <h2 className="h4 m-0" id={id}>
          {title}
        </h2>
        {viewAll && (
          <Link className="ch-home-view-all" to={viewAll} aria-label={`View all: ${title}`}>
            View All
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}

export default function Home() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [{ courses, instructors, categories, reviews, users }] = useState(loadHomeData)

  const [selectedCategory, setSelectedCategory] = useState('')

  const offers = (courses ?? []).filter(hasDiscount).slice(0, 3)

  const rating = (review) => (Number.isFinite(review.rating) ? review.rating : 0)
  // Array sort is stable: equal ratings keep their stored (newest-first) order.
  const topReviews = [...(reviews ?? [])].sort((a, b) => rating(b) - rating(a)).slice(0, 3)

  const goToCourses = (params) => {
    const query = new URLSearchParams(params).toString()
    navigate(query ? `/courses?${query}` : '/courses')
  }

  const quickLinks = isAuthenticated
    ? [
        { label: 'Profile', to: '/profile' },
        { label: 'My Reservations', to: '/profile#reservations-title' },
      ]
    : [
        { label: 'Login', to: '/login' },
        { label: 'Signup', to: '/signup' },
      ]

  return (
    <div className="container ch-home">
      <h1 className="visually-hidden">CourseHub home</h1>

      <div className="ch-home-search">
        <h2 className="ch-hero-title">Learn something new today</h2>
        <p className="ch-hero-text">Practical courses with experienced instructors.</p>
        <select
          className="form-select mb-2"
          aria-label="Category"
          value={selectedCategory}
          onChange={(event) => setSelectedCategory(event.target.value)}
        >
          <option value="">All categories</option>
          {(categories ?? []).map((category) => (
            <option key={category.id} value={category.name}>
              {category.name}
            </option>
          ))}
        </select>
        <SearchBar
          courses={courses ?? []}
          instructors={instructors ?? []}
          categories={categories ?? []}
          onSearch={(query) => {
            const params = {}
            if (query) params.search = query
            if (selectedCategory) params.category = selectedCategory
            goToCourses(params)
          }}
          onCourseSelect={(course) => goToCourses({ search: course.title ?? '' })}
          onCategorySelect={(category) => goToCourses({ category: category.name })}
        />
      </div>

      <Section id="offers-title" title="Special Offers" viewAll="/courses">
        {courses === null ? (
          <p className="ch-home-muted" role="alert">
            {LOAD_ERROR}
          </p>
        ) : offers.length === 0 ? (
          <p className="ch-home-muted">No special offers are available right now.</p>
        ) : (
          <div className="ch-home-grid">
            {offers.map((course) => {
              const instructor = instructors?.find((item) => item.id === course.instructorId)
              const percent = Math.round((1 - course.discountPrice / course.price) * 100)
              return (
                <Link key={course.id} className="ch-home-card" to={coursePath(course.id)}>
                  <CourseImage src={course.image} title={course.title} />
                  <div className="p-3">
                    <h3 className="h6 mb-1">{course.title}</h3>
                    <p className="ch-home-muted mb-2">
                      {fullName(instructor, 'Instructor unavailable')}
                    </p>
                    <div className="d-flex flex-wrap align-items-center gap-2">
                      <del className="ch-home-muted">
                        <span className="visually-hidden">Original price: </span>
                        {formatPrice(course.price)}
                      </del>
                      <strong>
                        <span className="visually-hidden">Discounted price: </span>
                        {formatPrice(course.discountPrice)}
                      </strong>
                      <span className="badge text-bg-danger ms-auto">{percent}% off</span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </Section>

      <Section id="categories-title" title="Popular Categories">
        <div className="ch-home-grid ch-home-categories">
          {CATEGORY_NAMES.map((name) => (
            <Link
              key={name}
              className="ch-home-card ch-home-tile"
              to={`/courses?${new URLSearchParams({ category: name })}`}
            >
              {name}
            </Link>
          ))}
        </div>
      </Section>

      <Section id="reviews-title" title="Top Reviews" viewAll="/reviews">
        {reviews === null ? (
          <p className="ch-home-muted" role="alert">
            {LOAD_ERROR}
          </p>
        ) : topReviews.length === 0 ? (
          <p className="ch-home-muted">No reviews have been submitted yet.</p>
        ) : (
          <div className="ch-home-grid">
            {topReviews.map((review) => {
              const author = users?.find((item) => item.id === review.userId)
              const course = courses?.find((item) => item.id === review.courseId)
              const stars = Math.min(5, Math.max(0, Math.round(rating(review))))
              const content = (
                <div className="p-3">
                  {course?.image && (
                    <img className="ch-thumb" src={course.image} alt="" loading="lazy" />
                  )}
                  <p className="fw-semibold mb-1">{fullName(author, 'Unknown user')}</p>
                  <p
                    className="ch-home-stars mb-2"
                    role="img"
                    aria-label={`Rating: ${stars} out of 5`}
                  >
                    {'★'.repeat(stars) + '☆'.repeat(5 - stars)}
                  </p>
                  <p className="mb-2">{review.text}</p>
                  <p className="ch-home-course m-0">{course?.title ?? 'Course unavailable'}</p>
                </div>
              )
              // A review of a missing course has nowhere to link to.
              return course ? (
                <Link key={review.id} className="ch-home-card" to={coursePath(course.id)}>
                  {content}
                </Link>
              ) : (
                <article key={review.id} className="ch-home-card ch-home-static">
                  {content}
                </article>
              )
            })}
          </div>
        )}
      </Section>

      <Section id="quick-title" title="Quick Access">
        <div className="ch-home-grid">
          {quickLinks.map(({ label, to }) => (
            <Link key={label} className="ch-home-card ch-home-tile" to={to}>
              {label}
            </Link>
          ))}
          <Link className="ch-home-card ch-home-tile" to="/support">
            Support
          </Link>
        </div>
      </Section>
    </div>
  )
}
