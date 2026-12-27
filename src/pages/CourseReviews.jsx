import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useToast } from '../components/common/Toast.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import {
  getCourses,
  getReservations,
  getReviews,
  getTransactions,
  getUsers,
  saveReviews,
} from '../data/dataService.js'
import { getCurrentUserId } from '../data/storage.js'
import { createAuthRedirectState } from '../utils/authRedirect.js'
import './CourseReviews.css'

const RESERVE_FIRST = 'برای ثبت نظر ابتدا باید یک دوره رزرو کنید'
const NO_COURSE_REVIEWS = 'هنوز نظری برای این دوره ثبت نشده است'

// A failed read gives null, so it is not mistaken for an empty collection.
function load(getter) {
  try {
    return getter().filter((item) => item && typeof item === 'object')
  } catch (error) {
    console.error(error)
    return null
  }
}

const loadData = () => ({
  courses: load(getCourses),
  users: load(getUsers),
  reservations: load(getReservations),
  transactions: load(getTransactions),
})

// A successful reservation with its own successful transaction.
function eligibleIds(userId, reservations, transactions) {
  return new Set(
    reservations
      .filter(
        (r) =>
          r.userId === userId &&
          r.paymentStatus === 'success' &&
          transactions.some(
            (t) => t.reservationId === r.id && t.userId === userId && t.status === 'success',
          ),
      )
      .map((r) => r.courseId),
  )
}

function createReviewId(reviews) {
  let id
  do {
    id = `review-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
  } while (reviews.some((review) => review?.id === id))
  return id
}

function ReviewForm({ courses, userId, onSaved }) {
  const { showToast } = useToast()
  const [courseId, setCourseId] = useState('')
  const [rating, setRating] = useState(0)
  const [text, setText] = useState('')
  const [errors, setErrors] = useState({})

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!courseId) nextErrors.courseId = 'Select a course.'
    if (!rating) nextErrors.rating = 'Select a rating.'
    if (!text.trim()) nextErrors.text = 'Write your review.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    try {
      // Check the session and eligibility again against stored data.
      if (
        getCurrentUserId() !== userId ||
        !eligibleIds(userId, getReservations(), getTransactions()).has(courseId)
      ) {
        showToast('You cannot review this course. Please refresh the page.', 'error')
        return
      }
      const reviews = getReviews()
      const review = { id: createReviewId(reviews), userId, courseId, rating, text }
      const next = [review, ...reviews]
      saveReviews(next)
      setCourseId('')
      setRating(0)
      setText('')
      showToast('Your review has been submitted.', 'success')
      onSaved(next, courseId)
    } catch (error) {
      console.error(error)
      showToast('Your review could not be saved. Please try again.', 'error')
    }
  }

  const clear = (name) => setErrors((current) => ({ ...current, [name]: undefined }))

  return (
    <form noValidate onSubmit={handleSubmit}>
      <div className="mb-3">
        <label className="form-label" htmlFor="review-course">
          Course
        </label>
        <select
          id="review-course"
          className={`form-select${errors.courseId ? ' is-invalid' : ''}`}
          value={courseId}
          onChange={(e) => {
            setCourseId(e.target.value)
            clear('courseId')
          }}
          aria-describedby={errors.courseId ? 'review-course-error' : undefined}
        >
          <option value="">Choose a course</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.title}
            </option>
          ))}
        </select>
        {errors.courseId && (
          <div className="invalid-feedback" id="review-course-error">
            {errors.courseId}
          </div>
        )}
      </div>

      <fieldset
        className="mb-3"
        aria-describedby={errors.rating ? 'review-rating-error' : undefined}
      >
        <legend className="form-label fs-6">Rating</legend>
        <div className="d-flex flex-wrap align-items-center">
          {[1, 2, 3, 4, 5].map((value) => (
            <label key={value} className={`cr-star${value <= rating ? ' cr-on' : ''}`}>
              <input
                type="radio"
                name="rating"
                className="visually-hidden"
                aria-label={`${value} out of 5 stars`}
                checked={rating === value}
                onChange={() => {
                  setRating(value)
                  clear('rating')
                }}
              />
              <span aria-hidden="true">{value <= rating ? '★' : '☆'}</span>
            </label>
          ))}
          <span className="ms-2 cr-muted">{rating ? `${rating} out of 5` : 'Not selected'}</span>
        </div>
        {errors.rating && (
          <div className="text-danger small" id="review-rating-error">
            {errors.rating}
          </div>
        )}
      </fieldset>

      <div className="mb-3">
        <label className="form-label" htmlFor="review-text">
          Review
        </label>
        <textarea
          id="review-text"
          rows="4"
          className={`form-control${errors.text ? ' is-invalid' : ''}`}
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            clear('text')
          }}
          aria-describedby={errors.text ? 'review-text-error' : undefined}
        />
        {errors.text && (
          <div className="invalid-feedback" id="review-text-error">
            {errors.text}
          </div>
        )}
      </div>

      {/* Ignore the second click of a double-click, which would submit the cleared form. */}
      <button
        type="submit"
        className="ch-btn-primary"
        onClick={(event) => event.detail > 1 && event.preventDefault()}
      >
        Submit review
      </button>
    </form>
  )
}

export default function CourseReviews() {
  const { currentUser, isAuthenticated } = useAuth()
  const [data] = useState(loadData)
  const [reviews, setReviews] = useState(() => load(getReviews))
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()

  const findCourse = (id) => data.courses?.find((course) => course.id === id)
  const reviewedIds = [...new Set((reviews ?? []).map((r) => r.courseId).filter(Boolean))]

  // An unknown courseId falls back to All Courses.
  const requested = params.get('courseId')
  const selected =
    requested && (findCourse(requested) || reviewedIds.includes(requested)) ? requested : ''
  const options =
    selected && !reviewedIds.includes(selected) ? [selected, ...reviewedIds] : reviewedIds
  const visible = (reviews ?? []).filter((r) => !selected || r.courseId === selected)

  const selectCourse = (id, settings) => setParams(id ? { courseId: id } : {}, settings)

  // Remove an invalid courseId so the URL matches the filter.
  const isInvalid = data.courses !== null && reviews !== null && params.has('courseId') && !selected
  useEffect(() => {
    if (isInvalid) setParams({}, { replace: true })
  }, [isInvalid, setParams])

  const redirectToSignup = () => {
    const returnTo = `/reviews${selected ? `?${new URLSearchParams({ courseId: selected })}` : ''}`
    navigate('/signup', { state: createAuthRedirectState(returnTo, 'write-review', selected) })
  }

  const handleSaved = (next, courseId) => {
    setReviews(next.filter((r) => r && typeof r === 'object'))
    // Make sure the new review is not hidden by another course's filter.
    if (selected && selected !== courseId) selectCourse('', { replace: true })
  }

  const renderForm = () => {
    if (!isAuthenticated) {
      return (
        <button type="button" className="ch-btn-primary" onClick={redirectToSignup}>
          Write a review
        </button>
      )
    }
    if (!data.reservations || !data.transactions || !data.courses || reviews === null) {
      return (
        <p className="m-0" role="alert">
          Review submission is unavailable because some data could not be loaded.
        </p>
      )
    }
    const ids = eligibleIds(currentUser.id, data.reservations, data.transactions)
    const eligible = data.courses.filter((course) => ids.has(course.id))
    if (eligible.length === 0) {
      return (
        <p className="m-0" lang="fa" dir="rtl">
          {RESERVE_FIRST}
        </p>
      )
    }
    return (
      <ReviewForm
        key={currentUser.id}
        courses={eligible}
        userId={currentUser.id}
        onSaved={handleSaved}
      />
    )
  }

  return (
    <div className="container cr-page">
      <h1 className="h3 mb-4">Course Reviews</h1>

      <section className="cr-form" aria-labelledby="write-title">
        <h2 className="h5 mb-3" id="write-title">
          Share your experience
        </h2>
        {renderForm()}
      </section>

      <section aria-labelledby="list-title">
        <h2 className="h5 mb-3" id="list-title">
          Reviews
        </h2>
        <label className="d-flex flex-wrap align-items-center gap-2 mb-3">
          <span>Filter by course</span>
          <select
            className="form-select cr-filter"
            value={selected}
            onChange={(e) => selectCourse(e.target.value)}
          >
            <option value="">All Courses</option>
            {options.map((id) => (
              <option key={id} value={id}>
                {findCourse(id)?.title ?? 'Unknown course'}
              </option>
            ))}
          </select>
        </label>

        {reviews === null ? (
          <p className="cr-muted" role="alert">
            Reviews could not be loaded.
          </p>
        ) : visible.length === 0 ? (
          selected ? (
            <p className="cr-muted" lang="fa" dir="rtl">
              {NO_COURSE_REVIEWS}
            </p>
          ) : (
            <p className="cr-muted">No reviews have been submitted yet.</p>
          )
        ) : (
          <div className="cr-list">
            {visible.map((review, index) => {
              const author = data.users?.find((user) => user.id === review.userId)
              const course = findCourse(review.courseId)
              const stars = Math.min(5, Math.max(0, Math.round(Number(review.rating) || 0)))
              const content = (
                <>
                  {course?.image && (
                    <img className="ch-thumb" src={course.image} alt="" loading="lazy" />
                  )}
                  <p className="fw-semibold mb-1">
                    {[author?.firstName, author?.lastName].filter(Boolean).join(' ') ||
                      'Unknown user'}
                  </p>
                  <p className="cr-course mb-1">{course?.title ?? 'Course unavailable'}</p>
                  <p className="cr-on mb-2" role="img" aria-label={`Rating: ${stars} out of 5`}>
                    {'★'.repeat(stars) + '☆'.repeat(5 - stars)}
                  </p>
                  <p className="cr-text m-0">{review.text}</p>
                </>
              )
              // A review of a missing course has nowhere to link to.
              return course ? (
                <Link
                  className="cr-card"
                  key={review.id ?? index}
                  to={`/courses/${encodeURIComponent(course.id)}`}
                >
                  {content}
                </Link>
              ) : (
                <article className="cr-card" key={review.id ?? index}>
                  {content}
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
