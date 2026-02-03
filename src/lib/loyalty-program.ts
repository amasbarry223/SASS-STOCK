import { MockCustomer } from "./mock-data"

/**
 * Calcule les points de fidélité basés sur le montant dépensé
 * @param totalSpent Montant total dépensé
 * @param pointsPerEuro Points gagnés par euro dépensé (défaut: 0.1 = 1 point pour 10€)
 * @returns Nombre de points
 */
export function calculateLoyaltyPoints(
  totalSpent: number,
  pointsPerEuro: number = 0.1
): number {
  return Math.floor(totalSpent * pointsPerEuro)
}

/**
 * Met à jour les points de fidélité d'un client après un achat
 */
export function updateCustomerLoyaltyPoints(
  customer: MockCustomer,
  purchaseAmount: number,
  pointsPerEuro: number = 0.1
): MockCustomer {
  const newPoints = calculateLoyaltyPoints(purchaseAmount, pointsPerEuro)
  return {
    ...customer,
    loyaltyPoints: customer.loyaltyPoints + newPoints,
    totalSpent: customer.totalSpent + purchaseAmount,
  }
}

/**
 * Échange des points contre une réduction
 * @param points Points à échanger
 * @param pointsPerEuro Points nécessaires pour 1€ de réduction (défaut: 10 points = 1€)
 * @returns Montant de la réduction en euros
 */
export function exchangePointsForDiscount(
  points: number,
  pointsPerEuro: number = 10
): number {
  return Math.floor(points / pointsPerEuro)
}

/**
 * Calcule la réduction maximale possible avec les points disponibles
 */
export function getMaxDiscountFromPoints(
  customer: MockCustomer,
  pointsPerEuro: number = 10
): number {
  return exchangePointsForDiscount(customer.loyaltyPoints, pointsPerEuro)
}

