import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useToast } from '../components/common/Toast.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import {
  getCourses,
  getReservations,
  getTransactions,
  getUsers,
  saveUsers,
} from '../data/dataService.js'
import { getCurrentUserId } from '../data/storage.js'
import './UserProfile.css'

const NO_RESERVATIONS = 'هنوز دوره‌ای رزرو نکرده‌اید'
const FIELDS = [
  { name: 'firstName', label: 'First Name', autoComplete: 'given-name' },
  { name: 'lastName', label: 'Last Name', autoComplete: 'family-name' },
  { name: 'phone', label: 'Phone Number', autoComplete: 'tel', inputMode: 'numeric' },
]
const STATUS = {
  success: ['Successful', 'text-bg-success'],
  failed: ['Failed', 'text-bg-danger'],
  pending: ['Pending', 'text-bg-warning'],
}
const METHODS = { simulated: 'Simulated payment' }

const coursePath = (id) => `/courses/${encodeURIComponent(id)}`
const formatAmount = (value) =>
  Number.isFinite(value) ? value.toLocaleString('en-US') : 'Unavailable'
const time = (value) => Date.parse(value) || 0
const formatDate = (value) =>
  time(value)
    ? new Date(value).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })
    : 'Date unavailable'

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
  reservations: load(getReservations),
  transactions: load(getTransactions),
})

function StatusBadge({ status }) {
  const [label, style] = STATUS[status] ?? ['Unknown', 'text-bg-secondary']
  return <span className={`badge ${style}`}>{label}</span>
}

function CourseImage({ src, title }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) return <div className="up-image up-image-fallback">No image</div>
  return <img className="up-image" src={src} alt={title} onError={() => setFailed(true)} />
}

function PersonalInformation() {
  const { currentUser, login } = useAuth()
  const { showToast } = useToast()
  const [values, setValues] = useState(null) // null means not editing
  const [errors, setErrors] = useState({})

  const startEditing = () => {
    setValues(Object.fromEntries(FIELDS.map(({ name }) => [name, currentUser[name] ?? ''])))
    setErrors({})
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    FIELDS.forEach(({ name, label }) => {
      if (!values[name].trim()) nextErrors[name] = `${label} is required.`
    })
    if (!nextErrors.phone && !/^0\d{10}$/.test(values.phone)) {
      nextErrors.phone = 'Enter exactly 11 digits, starting with 0.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    try {
      const users = getUsers()
      const stored = users.find((user) => user?.id === currentUser.id)
      if (getCurrentUserId() !== currentUser.id || !stored) {
        showToast('Your session has changed. Please refresh the page.', 'error')
        return
      }
      const updated = {
        ...stored,
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        phone: values.phone,
      }
      saveUsers(users.map((user) => (user?.id === updated.id ? updated : user)))
      // Signing in again with the stored credentials refreshes the shared user (and Header).
      const result = login(updated.email, updated.password)
      if (!result.success) {
        showToast('Saved. Refresh the page to see the change everywhere.', 'warning')
      } else {
        showToast('Your profile has been updated.', 'success')
      }
      setValues(null)
    } catch (error) {
      console.error(error)
      showToast('Your changes could not be saved. Please try again.', 'error')
    }
  }

  const email = (
    <div className="col-12 col-md-6">
      <span className="up-label">Email</span>
      <span>{currentUser.email || 'Not available'}</span>
      {values && <small className="d-block up-muted">Email cannot be changed.</small>}
    </div>
  )

  if (!values) {
    return (
      <>
        <div className="row g-3 mb-3">
          {FIELDS.map(({ name, label }) => (
            <div className="col-12 col-md-6" key={name}>
              <span className="up-label">{label}</span>
              <span>{currentUser[name] || 'Not available'}</span>
            </div>
          ))}
          {email}
        </div>
        <button type="button" className="ch-btn-primary" onClick={startEditing}>
          Edit
        </button>
      </>
    )
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <div className="row g-3 mb-3">
        {FIELDS.map(({ name, label, ...input }) => (
          <div className="col-12 col-md-6" key={name}>
            <label className="up-label" htmlFor={name}>
              {label}
            </label>
            <input
              {...input}
              id={name}
              className={`form-control${errors[name] ? ' is-invalid' : ''}`}
              value={values[name]}
              onChange={(e) => {
                setValues({ ...values, [name]: e.target.value })
                setErrors({ ...errors, [name]: undefined })
              }}
              aria-invalid={Boolean(errors[name])}
              aria-describedby={errors[name] ? `${name}-error` : undefined}
            />
            {errors[name] && (
              <div className="invalid-feedback" id={`${name}-error`}>
                {errors[name]}
              </div>
            )}
          </div>
        ))}
        {email}
      </div>
      <div className="d-flex gap-2">
        <button type="submit" className="ch-btn-primary">
          Save
        </button>
        <button type="button" className="btn btn-outline-secondary" onClick={() => setValues(null)}>
          Cancel
        </button>
      </div>
    </form>
  )
}

export default function UserProfile() {
  const { currentUser } = useAuth()
  const [{ courses, reservations, transactions }] = useState(loadData)
  if (!currentUser) return null

  const findCourse = (id) => courses?.find((course) => course.id === id)
  const own = (items) => (items ?? []).filter((item) => item.userId === currentUser.id)
  const myReservations = own(reservations)
  const myTransactions = own(transactions).sort((a, b) => time(b.date) - time(a.date))
  const loadError = (
    <p className="up-muted" role="alert">
      This information could not be loaded.
    </p>
  )

  return (
    <div className="container up-page">
      <h1 className="h3 mb-4">My Profile</h1>

      <section className="up-section" aria-labelledby="info-title">
        <h2 className="h5 mb-3" id="info-title">
          Personal Information
        </h2>
        <PersonalInformation key={currentUser.id} />
      </section>

      <section className="up-section" aria-labelledby="reservations-title">
        <h2 className="h5 mb-3" id="reservations-title">
          My Reservations
        </h2>
        {reservations === null ? (
          loadError
        ) : myReservations.length === 0 ? (
          <>
            <p className="up-muted" lang="fa" dir="rtl">
              {NO_RESERVATIONS}
            </p>
            <Link to="/courses">Browse courses</Link>
          </>
        ) : (
          <ul className="up-list">
            {myReservations.map((reservation, index) => {
              const course = findCourse(reservation.courseId)
              const title = course?.title ?? 'Course unavailable'
              // The date comes only from this reservation's own successful transaction.
              const payment = myTransactions.find(
                (t) => t.reservationId === reservation.id && t.status === 'success',
              )
              return (
                <li className="up-item up-reservation" key={reservation.id ?? index}>
                  <CourseImage src={course?.image} title={title} />
                  <div className="flex-grow-1">
                    <h3 className="h6 mb-1">{title}</h3>
                    <p className="mb-1">Reserved: {formatDate(payment?.date)}</p>
                    <p className="mb-1">Amount paid: {formatAmount(reservation.amountPaid)}</p>
                    <p className="mb-1">
                      Payment status: <StatusBadge status={reservation.paymentStatus} />
                    </p>
                    {course && <Link to={coursePath(course.id)}>View course details</Link>}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section className="up-section" aria-labelledby="transactions-title">
        <h2 className="h5 mb-3" id="transactions-title">
          Transaction History
        </h2>
        {transactions === null ? (
          loadError
        ) : myTransactions.length === 0 ? (
          <p className="up-muted">You have no transactions yet.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-striped align-middle">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Payment method</th>
                  <th>Date and time</th>
                  <th>Transaction ID</th>
                </tr>
              </thead>
              <tbody>
                {myTransactions.map((t) => (
                  <tr key={t.id}>
                    <td>{findCourse(t.courseId)?.title ?? 'Course unavailable'}</td>
                    <td>{formatAmount(t.amount)}</td>
                    <td>
                      <StatusBadge status={t.status} />
                    </td>
                    <td>{METHODS[t.paymentMethod] ?? 'Unknown'}</td>
                    <td>{formatDate(t.date)}</td>
                    <td>
                      <small>{t.id}</small>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
