import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useNavigationType, useParams } from 'react-router-dom'
import ImageWithFallback from '../components/course/ImageWithFallback.jsx'
import ReviewsPreview from '../components/course/ReviewsPreview.jsx'
import Syllabus from '../components/course/Syllabus.jsx'
import Modal from '../components/common/Modal.jsx'
import { useToast } from '../components/common/Toast.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import {
  findUserById,
  getCategories,
  getCourses,
  getInstructors,
  getReservations,
  getReviews,
  getUsers,
} from '../data/dataService.js'
import { getCurrentUserId } from '../data/storage.js'
import { createAuthRedirectState } from '../utils/authRedirect.js'
import { fullName } from '../utils/people.js'
import { effectivePrice, format, hasDiscount } from '../utils/pricing.js'
import { hasReserved, saveReservation } from '../utils/reservations.js'
import './CourseDetails.css'

const RESERVED = 'You have reserved this course.'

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
  instructors: load(getInstructors),
  categories: load(getCategories),
  reviews: load(getReviews),
  users: load(getUsers),
})

function Details({ courseId }) {
  const { currentUser, isAuthenticated, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const navigationType = useNavigationType()
  const [data] = useState(loadData)
  const [reservations, setReservations] = useState(() => load(getReservations))
  const [isModalOpen, setModalOpen] = useState(false)
  const [isProcessing, setProcessing] = useState(false)
  const processingRef = useRef(false)
  const [form, setForm] = useState({ name: '', card: '', seats: '1' })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0)
  }, [navigationType])

  const course = data.courses?.find((item) => item.id === courseId)

  if (!course) {
    return (
      <div className="container cd-page text-center py-5">
        <h1 className="h4" role="alert">
          {data.courses ? 'Course not found.' : 'Course information could not be loaded.'}
        </h1>
        <Link to="/courses">Back to Course Search</Link>
      </div>
    )
  }

  const instructor = data.instructors?.find((i) => i.id === course.instructorId)
  const category = data.categories?.find((c) => c.id === course.categoryId)
  const instructorName = fullName(instructor, 'Instructor unavailable')
  const price = effectivePrice(course)
  const discounted = hasDiscount(course)

  const reviews = (data.reviews ?? []).filter(
    (r) => r.courseId === courseId && Number.isFinite(r.rating) && r.rating >= 1 && r.rating <= 5,
  )
  const average = reviews.reduce((sum, r) => sum + r.rating, 0) / (reviews.length || 1)

  const isReserved = isAuthenticated && hasReserved(reservations ?? [], currentUser.id, courseId)

  const seats = Number(form.seats)
  const total = price === null ? null : price * (seats > 0 ? seats : 1)

  const changeForm = (event) => {
    const { name, value } = event.target
    setForm({ ...form, [name]: value })
    setErrors({ ...errors, [name]: '' })
  }

  const reserve = (event) => {
    event.preventDefault()
    if (!isAuthenticated) {
      const path = `/courses/${encodeURIComponent(courseId)}`
      navigate('/signup', { state: createAuthRedirectState(path, 'reserve', courseId) })
      return
    }

    const newErrors = {}
    const card = form.card.replace(/[\s-]/g, '')
    if (!form.name.trim()) newErrors.name = 'Name is required.'
    if (!/^\d{16}$/.test(card)) newErrors.card = 'Card number must be 16 digits.'
    if (!Number.isInteger(seats) || seats < 1 || seats > 10) {
      newErrors.seats = 'Enter a number from 1 to 10.'
    }
    setErrors(newErrors)
    if (Object.keys(newErrors).length === 0) setModalOpen(true)
  }

  const confirm = async () => {
    if (processingRef.current) return
    processingRef.current = true
    setProcessing(true)
    await new Promise((resolve) => setTimeout(resolve))

    try {
      const userId = getCurrentUserId()
      if (!currentUser || userId !== currentUser.id || !findUserById(userId)) {
        if (userId === null) logout()
        showToast('Your session has changed. Please log in again.', 'error')
      } else {
        const stored = getReservations()
        if (hasReserved(stored, userId, courseId)) {
          setReservations(stored)
          showToast('You have already reserved this course.', 'warning')
        } else {
          setReservations(saveReservation(userId, courseId, total, seats))
          showToast('Your course has been reserved.', 'success')
        }
      }
    } catch (error) {
      console.error(error)
      showToast('The reservation could not be saved. Please try again.', 'error')
    }

    setModalOpen(false)
    setProcessing(false)
    processingRef.current = false
  }

  const priceBlock = (
    <div className="d-flex flex-wrap align-items-center gap-2">
      {discounted && (
        <del className="cd-muted">
          <span className="visually-hidden">Original price: </span>
          {format(course.price)}
        </del>
      )}
      <strong className="fs-4">{price === null ? 'Price unavailable' : format(price)}</strong>
      {discounted && (
        <span className="badge text-bg-danger">
          {Math.round((1 - course.discountPrice / course.price) * 100)}% off
        </span>
      )}
    </div>
  )

  return (
    <article className="container cd-page">
      <div className="cd-cover">
        {course.image ? (
          <img
            src={course.image}
            alt={course.title}
            onError={(event) => event.currentTarget.remove()}
          />
        ) : null}
      </div>

      <header className="cd-section">
        <h1 className="h2">{course.title ?? 'Untitled course'}</h1>
        <p className="d-flex flex-wrap gap-2 mb-2">
          {[category?.name ?? 'Category unavailable', course.level, course.language]
            .filter(Boolean)
            .map((tag) => (
              <span className="cd-tag" key={tag}>
                {tag}
              </span>
            ))}
        </p>
        <p className="mb-1">Instructor: {instructorName}</p>
        <p className="mb-1">Duration: {course.duration || 'Not specified'}</p>
        <p className="cd-muted m-0">
          {data.reviews === null
            ? 'Rating unavailable'
            : reviews.length
              ? `${average.toFixed(1)} out of 5 (${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'})`
              : 'No ratings yet (0 reviews)'}
        </p>
      </header>

      <section className="cd-section">
        <h2 className="h4">About this course</h2>
        <p className="cd-text">{course.description || 'No description is available.'}</p>
      </section>

      <section className="cd-section">
        <h2 className="h4">Instructor</h2>
        <div className="cd-instructor">
          <ImageWithFallback src={instructor?.image} alt={instructorName} />
          <div>
            <h3 className="h6 mb-1">{instructorName}</h3>
            <p className="cd-muted mb-1">{instructor?.specialty}</p>
            <p className="m-0">{instructor?.bio || 'No biography is available.'}</p>
          </div>
        </div>
      </section>

      <section className="cd-section">
        <h2 className="h4">Syllabus</h2>
        <Syllabus syllabus={course.syllabus} />
      </section>

      <ReviewsPreview
        courseId={courseId}
        failed={data.reviews === null}
        reviews={reviews}
        users={data.users}
      />

      <section className="cd-section cd-box">
        <h2 className="h4">Price and reservation</h2>
        {priceBlock}
        <div className="mt-3">
          {reservations === null ? (
            <p className="m-0" role="alert">
              Reservations could not be loaded, so reserving is unavailable.
            </p>
          ) : isReserved ? (
            <p className="alert alert-success m-0" role="status">
              {RESERVED}
            </p>
          ) : !isAuthenticated ? (
            <button type="button" className="ch-btn-primary cd-reserve" onClick={reserve}>
              Reserve course
            </button>
          ) : (
            <form noValidate onSubmit={reserve}>
              {[
                { name: 'name', label: 'Full name', type: 'text' },
                { name: 'card', label: 'Test card number', type: 'text' },
                { name: 'seats', label: 'Number of seats', type: 'number' },
              ].map((field) => (
                <div className="mb-3" key={field.name}>
                  <label className="form-label" htmlFor={field.name}>
                    {field.label}
                  </label>
                  <input
                    id={field.name}
                    name={field.name}
                    type={field.type}
                    className={`form-control${errors[field.name] ? ' is-invalid' : ''}`}
                    value={form[field.name]}
                    onChange={changeForm}
                  />
                  <div className="invalid-feedback">{errors[field.name]}</div>
                </div>
              ))}
              <button type="submit" className="ch-btn-primary cd-reserve" disabled={price === null}>
                Reserve course
              </button>
            </form>
          )}
        </div>
      </section>

      <Modal
        isOpen={isModalOpen}
        onClose={() => !processingRef.current && setModalOpen(false)}
        title="Confirm reservation"
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={isProcessing}
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="ch-btn-primary"
              disabled={isProcessing}
              onClick={confirm}
            >
              Confirm
            </button>
          </>
        }
      >
        <p className="fw-semibold">{course.title}</p>
        {discounted && (
          <p className="mb-1">
            Original price: <del>{format(course.price)}</del>
          </p>
        )}
        <p className="m-0">
          Total for {seats} seat(s):{' '}
          <strong>{total === null ? 'Unavailable' : format(total)}</strong>
        </p>
      </Modal>
    </article>
  )
}

export default function CourseDetails() {
  const { courseId } = useParams()

  return <Details key={courseId} courseId={courseId} />
}
