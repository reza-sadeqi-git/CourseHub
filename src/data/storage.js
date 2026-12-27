import { CURRENT_USER_ID_KEY } from './storageKeys.js'

// Returns null if the key is missing. Throws if the stored value is malformed.
export function readCollection(key) {
  const raw = localStorage.getItem(key)
  if (raw === null) return null

  let value
  try {
    value = JSON.parse(raw)
  } catch (error) {
    throw new Error(`Invalid JSON in LocalStorage key "${key}".`, { cause: error })
  }

  if (!Array.isArray(value)) {
    throw new Error(`LocalStorage key "${key}" does not contain an array.`)
  }
  return value
}

export function writeCollection(key, items) {
  if (!Array.isArray(items)) {
    throw new Error(`Cannot save "${key}": the value must be an array.`)
  }
  // Throws on malformed stored data, so it is never silently replaced.
  readCollection(key)
  localStorage.setItem(key, JSON.stringify(items))
}

export function getCurrentUserId() {
  return localStorage.getItem(CURRENT_USER_ID_KEY)
}

export function setCurrentUserId(userId) {
  if (typeof userId !== 'string' || userId.trim() === '') {
    throw new Error('The current user ID must be a non-empty string.')
  }
  localStorage.setItem(CURRENT_USER_ID_KEY, userId)
}

export function clearCurrentUserId() {
  localStorage.removeItem(CURRENT_USER_ID_KEY)
}
