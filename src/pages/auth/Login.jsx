import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useToast } from '../../components/common/Toast.jsx'
import { useAuth } from '../../context/AuthContext.jsx'

const FIELDS = [
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
]

export default function Login() {
  const { login } = useAuth()
  const { showToast } = useToast()
  const location = useLocation()
  const [values, setValues] = useState({ email: '', password: '' })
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

    const email = values.email.trim().toLowerCase()
    const nextErrors = {}
    if (!email) {
      nextErrors.email = 'Email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (!values.password) {
      nextErrors.password = 'Password is required.'
    } else if (values.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    // Let the disabled button render before doing the work.
    await new Promise((resolve) => setTimeout(resolve))

    // On success, GuestRoute redirects to the requested page or Home.
    const result = login(email, values.password)
    if (result.success) {
      showToast(`Welcome back, ${result.user.firstName}.`, 'success')
    } else {
      setFormError(result.error)
      showToast(result.error, 'error')
      setIsSubmitting(false)
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-5">
          <h1 className="h3 mb-4">Login</h1>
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
              Login
            </button>
          </form>
          <p className="mt-3 text-center">
            New to CourseHub?{' '}
            <Link to="/signup" state={location.state}>
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
