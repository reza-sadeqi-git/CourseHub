import { useState } from 'react'
import { Link } from 'react-router-dom'
import { fullName } from '../../utils/courseSearch.js'
import { effectivePrice, format, hasDiscount } from '../../utils/pricing.js'

export default function CourseCard({ course, data }) {
  const [imageFailed, setImageFailed] = useState(false)
  const instructor = data.instructors.find((i) => i.id === course.instructorId)
  const category = data.categories.find((c) => c.id === course.categoryId)
  const rating = data.ratings.get(course.id)
  const price = effectivePrice(course)
  const discounted = hasDiscount(course)

  return (
    <Link className="cs-card" to={`/courses/${encodeURIComponent(course.id)}`}>
      {course.image && !imageFailed ? (
        <img
          className="cs-image"
          src={course.image}
          alt={course.title}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="cs-image cs-image-fallback">No image available</div>
      )}
      <div className="cs-card-body">
        <h2 className="h6 mb-1">{course.title ?? 'Untitled course'}</h2>
        <p className="cs-muted mb-2">{fullName(instructor) || 'Instructor unavailable'}</p>
        <p className="d-flex flex-wrap gap-1 mb-2">
          {[category?.name ?? 'Category unavailable', course.level, course.language]
            .filter(Boolean)
            .map((tag) => (
              <span className="cs-tag" key={tag}>
                {tag}
              </span>
            ))}
        </p>
        <p className="small mb-2">
          {rating ? (
            <>
              <span className="cs-star" aria-hidden="true">
                ★{' '}
              </span>
              {(rating.total / rating.count).toFixed(1)} out of 5 ({rating.count})
            </>
          ) : (
            <span className="cs-muted">
              {data.reviewsFailed ? 'Rating unavailable' : 'No ratings yet'}
            </span>
          )}
        </p>
        <div className="d-flex flex-wrap align-items-center gap-2 mt-auto">
          {discounted && (
            <del className="cs-muted">
              <span className="visually-hidden">Original price: </span>
              {format(course.price)}
            </del>
          )}
          <strong>{price === null ? 'Price unavailable' : format(price)}</strong>
          {discounted && (
            <span className="badge text-bg-danger">
              {Math.round((1 - course.discountPrice / course.price) * 100)}% off
            </span>
          )}
        </div>
        <span className="cs-open">View details</span>
      </div>
    </Link>
  )
}
