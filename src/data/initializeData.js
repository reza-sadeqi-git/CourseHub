import { categories, instructors, courses } from './seedData.js'
import { readCollection, writeCollection } from './storage.js'
import * as keys from './storageKeys.js'

export function initializeData() {
  const defaults = [
    [keys.CATEGORIES_KEY, categories],
    [keys.INSTRUCTORS_KEY, instructors],
    [keys.COURSES_KEY, courses],
    [keys.USERS_KEY, []],
    [keys.RESERVATIONS_KEY, []],
    [keys.TRANSACTIONS_KEY, []],
    [keys.REVIEWS_KEY, []],
  ]

  // Check every key before writing, so malformed data causes no partial setup.
  const missing = defaults.filter(([key]) => readCollection(key) === null)
  missing.forEach(([key, items]) => writeCollection(key, items))

  // Add the duration to courses that were saved before this field existed.
  const savedCourses = readCollection(keys.COURSES_KEY).map((course) => ({
    ...course,
    duration: course.duration || courses.find((c) => c.id === course.id)?.duration,
    // Use the local cover picture when there is one for this course.
    image: courses
      .find((c) => c.id === course.id)
      ?.image?.startsWith(`${import.meta.env.BASE_URL}images/`)
      ? courses.find((c) => c.id === course.id).image
      : course.image,
  }))
  writeCollection(keys.COURSES_KEY, savedCourses)

  // Use the local instructor photos.
  const savedInstructors = readCollection(keys.INSTRUCTORS_KEY).map((instructor) => ({
    ...instructor,
    image: instructors.find((i) => i.id === instructor.id)?.image ?? instructor.image,
  }))
  writeCollection(keys.INSTRUCTORS_KEY, savedInstructors)

  // Fill only empty images in already stored catalog records; nothing else changes.
  for (const [key, seed] of defaults.slice(1, 3)) {
    const stored = readCollection(key)
    const filled = stored.map((item) => {
      const image = seed.find((s) => s.id === item?.id)?.image
      return item && !item.image && image ? { ...item, image } : item
    })
    if (filled.some((item, i) => item !== stored[i])) writeCollection(key, filled)
  }
}
