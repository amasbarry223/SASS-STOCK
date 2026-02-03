import { MockCustomer } from "./mock-data"

export type CustomerSegment = 'vip' | 'regular' | 'new'

export interface SegmentationRule {
  segment: CustomerSegment
  condition: (customer: MockCustomer) => boolean
  label: string
}

/**
 * Règles de segmentation par défaut
 */
export const defaultSegmentationRules: SegmentationRule[] = [
  {
    segment: 'vip',
    condition: (customer) => customer.totalSpent > 10000,
    label: 'Client VIP',
  },
  {
    segment: 'regular',
    condition: (customer) => customer.totalSpent > 1000 && customer.totalSpent <= 10000,
    label: 'Client régulier',
  },
  {
    segment: 'new',
    condition: (customer) => customer.totalSpent <= 1000,
    label: 'Nouveau client',
  },
]

/**
 * Détermine le segment d'un client selon les règles
 */
export function segmentCustomer(
  customer: MockCustomer,
  rules: SegmentationRule[] = defaultSegmentationRules
): CustomerSegment {
  for (const rule of rules) {
    if (rule.condition(customer)) {
      return rule.segment
    }
  }
  return 'new' // Par défaut
}

/**
 * Met à jour le segment d'un client
 */
export function updateCustomerSegment(
  customer: MockCustomer,
  rules: SegmentationRule[] = defaultSegmentationRules
): MockCustomer {
  return {
    ...customer,
    segment: segmentCustomer(customer, rules),
  }
}

/**
 * Groupe les clients par segment
 */
export function groupCustomersBySegment(
  customers: MockCustomer[],
  rules: SegmentationRule[] = defaultSegmentationRules
): Record<CustomerSegment, MockCustomer[]> {
  const grouped: Record<CustomerSegment, MockCustomer[]> = {
    vip: [],
    regular: [],
    new: [],
  }

  customers.forEach(customer => {
    const segment = segmentCustomer(customer, rules)
    grouped[segment].push(customer)
  })

  return grouped
}

