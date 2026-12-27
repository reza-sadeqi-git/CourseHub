import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useToast } from '../../components/common/Toast.jsx'
import { useAuth } from '../../context/AuthContext.jsx'

const FIELDS = [
  { name: 'firstName', label: 'First Name', type: 'text', autoComplete: 'given-name' },
  { name: 'lastName', label: 'Last Name', type: 'text', autoComplete: 'family-name' },
  { name: 'phone', label: 'Phone Number', type: 'tel', autoComplete: 'tel', inputMode: 'numeric' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password' },
  {
    name: 'confirmPassword',
    label: 'Confirm Password',
    type: 'password',
    autoComplete: 'new-password',
  },
]

const EMPTY = Object.fromEntries(FIELDS.map(({ name }) => [name, '']))

function validate(values) {
  const errors = {}
  FIELDS.forEach(({ name, label }) => {
    const value = name.toLowerCase().includes('password') ? values[name] : values[name].trim()
    if (!value) errors[name] = `${label} is required.`
  })
  if (!errors.phone && !/^0\d{10}$/.test(values.phone)) {
    errors.phone = 'Enter exactly 11 digits, starting with 0.'
  }
  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.'
  }
  if (values.password.length < 6) errors.password = 'Password must be at least 6 characters.'
  if (values.confirmPassword !== values.password) errors.confirmPassword = 'Passwords do not match.'
  else if (!values.confirmPassword) errors.confirmPassword = 'Confirm your password.'
  return errors
}

export default function Signup() {
  const { signup } = useAuth()
  const { showToast } = useToast()
  const location = useLocation()
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = ({ target: { name, value } }) => {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setFormError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    // Let the disabled button render before doing the work.
    await new Promise((resolve) => setTimeout(resolve))

    // On success, GuestRoute redirects to the requested page or Home.
    const result = signup(values)
    if (result.success) {
      showToast('Your account has been created.', 'success')
    } else {
      if (result.field) setErrors({ [result.field]: result.error })
      else setFormError(result.error)
      showToast(result.error, 'error')
      setIsSubmitting(false)
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-5">
          <h1 className="h3 mb-4">Sign Up</h1>
          {formError && (
            <div className="alert alert-danger" role="alert">
              {formError}
            </div>
          )}
          <form noValidate onSubmit={handleSubmit}>
            {FIELDS.map(({ name, label, ...input }) => (
              <div className="mb-3" key={name}>
                <label className="form-label" htmlFor={name}>
                  {label}
                </label>
                <input
                  {...input}
                  id={name}
                  name={name}
                  className={`form-control${errors[name] ? ' is-invalid' : ''}`}
                  value={values[name]}
                  onChange={handleChange}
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
            <button type="submit" className="ch-btn-primary w-100" disabled={isSubmitting}>
              Sign Up
            </button>
          </form>
          <p className="mt-3 text-center">
            Already have an account?{' '}
            <Link to="/login" state={location.state}>
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
