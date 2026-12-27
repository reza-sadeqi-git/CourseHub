const ACTIONS = ['reserve', 'write-review']

// Internal paths only: one leading slash, no backslashes or control characters.
// Login and Signup are excluded to avoid redirect loops.
function isValidReturnTo(path) {
  return (
    typeof path === 'string' &&
    // eslint-disable-next-line no-control-regex
    /^\/(?!\/)[^\\\u0000-\u001f]*$/.test(path) &&
    !/^\/(login|signup)([/?#]|$)/i.test(path)
  )
}

// Builds navigation state only; it does not navigate.
export function createAuthRedirectState(returnTo, action, courseId) {
  const state = { returnTo }
  if (action && courseId) state.pendingAction = { type: action, courseId }
  return state
}

// Turns stored state into a safe destination after authentication.
export function getAuthDestination(state) {
  if (!isValidReturnTo(state?.returnTo)) return { to: '/', state: null }

  const { type, courseId } = state.pendingAction ?? {}
  const isValidAction = ACTIONS.includes(type) && typeof courseId === 'string'
  return {
    to: state.returnTo,
    state: isValidAction ? { pendingAction: { type, courseId } } : null,
  }
}
