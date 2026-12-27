export const format = (value) => value.toLocaleString('en-US')

export const hasDiscount = ({ price, discountPrice }) =>
  Number.isFinite(discountPrice) && discountPrice > 0 && discountPrice < price

export const effectivePrice = (course) => {
  if (hasDiscount(course)) return course.discountPrice
  return Number.isFinite(course.price) && course.price >= 0 ? course.price : null
}
