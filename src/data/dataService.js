import { readCollection, writeCollection } from './storage.js'
import * as keys from './storageKeys.js'

const getAll = (key) => readCollection(key) ?? []
const findById = (items, id) => items.find((item) => item.id === id) ?? null

export const getUsers = () => getAll(keys.USERS_KEY)
export const saveUsers = (users) => writeCollection(keys.USERS_KEY, users)

export const getCourses = () => getAll(keys.COURSES_KEY)
export const saveCourses = (courses) => writeCollection(keys.COURSES_KEY, courses)

export const getInstructors = () => getAll(keys.INSTRUCTORS_KEY)
export const saveInstructors = (instructors) => writeCollection(keys.INSTRUCTORS_KEY, instructors)

export const getCategories = () => getAll(keys.CATEGORIES_KEY)
export const saveCategories = (categories) => writeCollection(keys.CATEGORIES_KEY, categories)

export const getReservations = () => getAll(keys.RESERVATIONS_KEY)
export const saveReservations = (reservations) =>
  writeCollection(keys.RESERVATIONS_KEY, reservations)

export const getTransactions = () => getAll(keys.TRANSACTIONS_KEY)
export const saveTransactions = (transactions) =>
  writeCollection(keys.TRANSACTIONS_KEY, transactions)

export const getReviews = () => getAll(keys.REVIEWS_KEY)
export const saveReviews = (reviews) => writeCollection(keys.REVIEWS_KEY, reviews)

export const findUserById = (id) => findById(getUsers(), id)
export const findCourseById = (id) => findById(getCourses(), id)
export const findInstructorById = (id) => findById(getInstructors(), id)
export const findCategoryById = (id) => findById(getCategories(), id)

export function findUserByEmail(email) {
  const normalize = (value) =>
    String(value ?? '')
      .trim()
      .toLowerCase()
  const target = normalize(email)
  if (!target) return null
  return getUsers().find((user) => normalize(user.email) === target) ?? null
}
