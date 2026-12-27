import { Link } from 'react-router-dom'
import { fullName, stars } from '../../utils/people.js'

const NO_REVIEWS = 'There are no reviews for this course yet!'

export default function ReviewsPreview({ courseId, failed, reviews, users }) {
  const average = reviews.reduce((sum, r) => sum + r.rating, 0) / (reviews.length || 1)
  const topReviews = [...reviews].sort((a, b) => b.rating - a.rating).slice(0, 3)

  return (
    <section className="cd-section">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <h2 className="h4 m-0">Reviews</h2>
        <Link to={`/reviews?${new URLSearchParams({ courseId })}`}>View All Reviews</Link>
      </div>
      {failed ? (
        <p className="cd-muted" role="alert">
          Reviews could not be loaded.
        </p>
      ) : reviews.length === 0 ? (
        <p className="cd-muted" lang="fa" dir="rtl">
          {NO_REVIEWS}
        </p>
      ) : (
        <>
          <p>
            <span className="cd-stars" aria-hidden="true">
              {stars(average)}{' '}
            </span>
            {average.toFixed(1)} average from {reviews.length}{' '}
            {reviews.length === 1 ? 'review' : 'reviews'}
          </p>
          <div className="cd-reviews">
            {topReviews.map((review, index) => (
              <div className="cd-box" key={review.id ?? index}>
                <p className="fw-semibold mb-1">
                  {fullName(
                    users?.find((u) => u.id === review.userId),
                    'Unknown user',
                  )}
                </p>
                <p
                  className="cd-stars mb-1"
                  role="img"
                  aria-label={`Rating: ${review.rating} out of 5`}
                >
                  {stars(review.rating)}
                </p>
                <p className="cd-text m-0">{review.text}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
