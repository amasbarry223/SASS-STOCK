"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Loading } from "@/components/ui/loading"
import { ErrorState } from "@/components/ui/error-state"
import { Package, TrendingUp, AlertTriangle, DollarSign, ArrowRightLeft, RefreshCw } from "lucide-react"
import { fetchMockDashboardStats, type MockDashboardStats } from "@/lib/mock-data"

type DashboardStats = MockDashboardStats

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchStats = async () => {
    try {
      setLoading(true)
      setError(null)
      // TODO: Remplacer par un appel API réel
      // const response = await fetch("/api/dashboard/stats")
      // if (!response.ok) {
      //   throw new Error(`Erreur ${response.status}: ${response.statusText}`)
      // }
      // const data = await response.json()
      
      // Utilisation de données mock
      const data = await fetchMockDashboardStats()
      setStats(data)
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Erreur lors du chargement des statistiques")
      setError(error)
      console.error("Error fetching stats:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  if (loading) {
    return <Loading text="Chargement des statistiques..." />
  }

  if (error || !stats) {
    return (
      <ErrorState
        title="Erreur de chargement"
        description="Impossible de charger les statistiques du tableau de bord."
        error={error}
        onRetry={fetchStats}
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Tableau de bord</h1>
          <p className="text-muted-foreground">Vue d'ensemble de votre stock</p>
        </div>
        <Button variant="outline" size="icon" onClick={fetchStats} aria-label="Actualiser les statistiques">
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Total Produits"
          value={stats.totalProducts}
          icon={<Package className="h-5 w-5" />}
          description="Articles en stock"
        />
        <KPICard
          title="Valeur Stock"
          value={formatCurrency(stats.totalStockValue)}
          icon={<DollarSign className="h-5 w-5" />}
          description="Valeur d'achat"
        />
        <KPICard
          title="Stock Bas"
          value={stats.lowStockProducts}
          icon={<AlertTriangle className="h-5 w-5 text-yellow-600" />}
          description="Articles sous le seuil"
          warning={stats.lowStockProducts > 0}
        />
        <KPICard
          title="Rupture de Stock"
          value={stats.outOfStockProducts}
          icon={<AlertTriangle className="h-5 w-5 text-destructive" />}
          description="Articles épuisés"
          warning={stats.outOfStockProducts > 0}
        />
      </div>

      {/* Charts and Tables Row */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Movements */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ArrowRightLeft className="h-5 w-5" />
              Mouvements Récents
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.recentMovements.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">Aucun mouvement récent</p>
            ) : (
              <div className="space-y-4">
                {stats.recentMovements.map((movement: any) => (
                  <div key={movement.id} className="flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium">{movement.product?.name || "N/A"}</p>
                      <p className="text-muted-foreground">{movement.product?.sku || ""}</p>
                    </div>
                    <div className="text-right">
                      <p className={`font-medium ${movement.type === "in" ? "text-green-600" : "text-red-600"}`}>
                        {movement.type === "in" ? "+" : "-"}{movement.quantity}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(movement.createdAt).toLocaleDateString("fr-FR")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stock Value Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Aperçu Financier
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Valeur totale du stock (achat)</p>
              <p className="text-2xl font-bold">{formatCurrency(stats.totalStockValue)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Revenus potentiels (vente)</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(stats.totalPotentialRevenue)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Marge potentielle</p>
              <p className="text-xl font-semibold">
                {formatCurrency(stats.totalPotentialRevenue - stats.totalStockValue)}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alerts Section */}
      {(stats.lowStockProducts > 0 || stats.outOfStockProducts > 0) && (
        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Alertes de Stock
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.outOfStockProducts > 0 && (
                <div className="flex items-center gap-2 text-destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <span>
                    <strong>{stats.outOfStockProducts}</strong> article(s) en rupture de stock
                  </span>
                </div>
              )}
              {stats.lowStockProducts > 0 && (
                <div className="flex items-center gap-2 text-yellow-600">
                  <AlertTriangle className="h-4 w-4" />
                  <span>
                    <strong>{stats.lowStockProducts}</strong> article(s) sous le seuil minimum
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function KPICard({
  title,
  value,
  icon,
  description,
  warning = false,
}: {
  title: string
  value: string | number
  icon: React.ReactNode
  description: string
  warning?: boolean
}) {
  return (
    <Card className={warning ? "border-destructive/50" : ""}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className={warning ? "text-destructive" : ""}>{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      </CardContent>
    </Card>
  )
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value)
}
