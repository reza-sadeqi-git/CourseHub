import {
  getReservations,
  getTransactions,
  saveReservations,
  saveTransactions,
} from '../data/dataService.js'

export const hasReserved = (reservations, userId, courseId) =>
  reservations.some(
    (r) => r.userId === userId && r.courseId === courseId && r.paymentStatus === 'success',
  )

function createId(prefix, items) {
  let id
  do {
    id = `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
  } while (items.some((item) => item?.id === id))
  return id
}

export function saveReservation(userId, courseId, amount, seats) {
  const reservations = getReservations()
  const transactions = getTransactions()
  const reservation = {
    id: createId('reservation', reservations),
    userId,
    courseId,
    amountPaid: amount,
    seats,
    paymentStatus: 'success',
  }
  const transaction = {
    id: createId('transaction', transactions),
    userId,
    courseId,
    reservationId: reservation.id,
    amount,
    paymentMethod: 'simulated',
    status: 'success',
    date: new Date().toISOString(),
  }

  saveTransactions([...transactions, transaction])
  try {
    saveReservations([...reservations, reservation])
  } catch (error) {
    try {
      saveTransactions(transactions)
    } catch (rollbackError) {
      console.error('Could not remove the unfinished transaction.', rollbackError)
    }
    throw error
  }
  return [...reservations, reservation]
}
