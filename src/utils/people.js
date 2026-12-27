export const fullName = (person, fallback) =>
  [person?.firstName, person?.lastName].filter(Boolean).join(' ') || fallback

export const stars = (rating) => '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating))
