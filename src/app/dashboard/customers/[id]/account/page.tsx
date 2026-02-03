"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, CreditCard, AlertTriangle } from "lucide-react"
import { fetchMockCustomers, type MockCustomer } from "@/lib/mock-data"
import { formatCurrency } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"

export default function CustomerAccountPage() {
  const params = useParams()
  const router = useRouter()
  const customerId = params.id as string
  const [customer, setCustomer] = useState<MockCustomer | null>(null)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    const loadCustomer = async () => {
      setLoading(true)
      try {
        const customers = await fetchMockCustomers()
        const found = customers.find(c => c.id === customerId)
        setCustomer(found || null)
      } catch (error) {
        console.error("Error loading customer:", error)
      } finally {
        setLoading(false)
      }
    }
    if (customerId) {
      loadCustomer()
    }
  }, [customerId])

  if (loading) {
    return <div className="flex items-center justify-center h-64">Chargement...</div>
  }

  if (!customer) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Client non trouvé</p>
        <Button onClick={() => router.back()} className="mt-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>
      </div>
    )
  }

  const creditLimitExceeded = customer.creditLimit && customer.currentDebt > customer.creditLimit

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Compte client</h1>
          <p className="text-muted-foreground">
            {customer.firstName} {customer.lastName}
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Limite de crédit
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {customer.creditLimit ? formatCurrency(customer.creditLimit) : "Illimitée"}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Dette actuelle
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${customer.currentDebt > 0 ? "text-destructive" : ""}`}>
              {formatCurrency(customer.currentDebt)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Disponible
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {customer.creditLimit
                ? formatCurrency(Math.max(0, customer.creditLimit - customer.currentDebt))
                : "Illimité"}
            </div>
          </CardContent>
        </Card>
      </div>

      {creditLimitExceeded && (
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              <p className="font-medium">
                Limite de crédit dépassée de {formatCurrency(customer.currentDebt - (customer.creditLimit || 0))}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Historique des transactions</CardTitle>
          <CardDescription>Historique des crédits et débits</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">
            Historique des transactions à implémenter
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

