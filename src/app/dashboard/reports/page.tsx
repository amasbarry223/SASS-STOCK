"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  FileText,
  TrendingUp,
  Package,
  ArrowUpCircle,
  ArrowDownCircle,
  Download,
  Calendar,
  AlertTriangle,
  DollarSign,
  Warehouse,
  RefreshCw,
  BarChart3,
  PieChart,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { exportToPDF, exportToExcel } from "@/lib/export-utils"
import { fetchMockReports, type MockReportData } from "@/lib/mock-data"

type ReportData = MockReportData

export default function ReportsPage() {
  const [data, setData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)
  const [reportType, setReportType] = useState("overview")
  const [dateRange, setDateRange] = useState("7d")

  const fetchReports = async () => {
    try {
      setLoading(true)
      // TODO: Remplacer par un appel API réel
      // const response = await fetch(`/api/reports?type=${reportType}`)
      // const reportData = await response.json()
      
      // Utilisation de données mock
      const reportData = await fetchMockReports()
      setData(reportData)
    } catch (error) {
      console.error("Error fetching reports:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReports()
  }, [reportType])

  const exportCSV = () => {
    if (!data) return

    // Create CSV for movements
    const headers = "Date,Type,Produit,SKU,Quantité,Prix unitaire,Total,Raison"
    const rows = data.movements.map(m => 
      `${new Date(m.createdAt).toLocaleDateString('fr-FR')},${m.type},${m.product.name},${m.product.sku},${m.quantity},${m.unitPrice},${m.totalPrice},${m.reason || ''}`
    )
    const csv = [headers, ...rows].join('\n')
    
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `rapport-mouvements-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const exportPDF = () => {
    if (!data) return

    // Format data for PDF export
    const exportData = data.movements.map(m => ({
      Date: new Date(m.createdAt).toLocaleDateString('fr-FR'),
      Type: m.type,
      Produit: m.product.name,
      SKU: m.product.sku,
      Quantité: m.quantity,
      "Prix unitaire": formatCurrency(m.unitPrice),
      Total: formatCurrency(m.totalPrice),
      Raison: m.reason || '',
    }))

    exportToPDF(exportData, `rapport-mouvements-${new Date().toISOString().split('T')[0]}`, "Rapport des Mouvements de Stock")
  }

  const exportExcel = () => {
    if (!data) return

    // Format data for Excel export
    const exportData = data.movements.map(m => ({
      Date: new Date(m.createdAt).toLocaleDateString('fr-FR'),
      Type: m.type,
      Produit: m.product.name,
      SKU: m.product.sku,
      Quantité: m.quantity,
      "Prix unitaire": m.unitPrice,
      Total: m.totalPrice,
      Raison: m.reason || '',
    }))

    exportToExcel(exportData, `rapport-mouvements-${new Date().toISOString().split('T')[0]}`)
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(value)
  }

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat("fr-FR").format(value)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!data) {
    return (
      <div className="text-center text-muted-foreground py-12">
        <p>Impossible de charger les rapports</p>
        <Button onClick={fetchReports} className="mt-4">
          <RefreshCw className="h-4 w-4 mr-2" />
          Réessayer
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Rapports</h1>
          <p className="text-muted-foreground">Analysez vos stocks et performances</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchReports}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualiser
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button>
                <Download className="h-4 w-4 mr-2" />
                Exporter
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={exportCSV}>
                <FileText className="h-4 w-4 mr-2" />
                Exporter en CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={exportPDF}>
                <FileText className="h-4 w-4 mr-2" />
                Exporter en PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={exportExcel}>
                <FileText className="h-4 w-4 mr-2" />
                Exporter en Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Valeur Stock"
          value={formatCurrency(data.totalStockValue)}
          icon={<DollarSign className="h-5 w-5" />}
          description="Valeur d'achat totale"
        />
        <KPICard
          title="Revenus Potentiels"
          value={formatCurrency(data.totalPotentialRevenue)}
          icon={<TrendingUp className="h-5 w-5 text-green-600" />}
          description="Vente théorique"
        />
        <KPICard
          title="Marge Brute"
          value={formatCurrency(data.grossMargin)}
          icon={<BarChart3 className="h-5 w-5 text-blue-600" />}
          description={data.totalStockValue > 0 ? `Marge: ${((data.grossMargin / data.totalStockValue) * 100).toFixed(1)}%` : "N/A"}
        />
        <KPICard
          title="Alertes Stock"
          value={data.lowStockCount + data.outOfStockCount}
          icon={<AlertTriangle className="h-5 w-5 text-yellow-600" />}
          description={`${data.outOfStockCount} rupture(s), ${data.lowStockCount} bas`}
        />
      </div>

      {/* Stock Overview */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Package className="h-4 w-4" />
              Aperçu Stock
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Total produits</p>
              <p className="text-2xl font-bold">{formatNumber(data.totalProducts)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">En stock</p>
              <p className="text-2xl font-bold text-green-600">
                {formatNumber(data.totalProducts - data.outOfStockCount)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Rupture de stock</p>
              <p className="text-2xl font-bold text-destructive">
                {formatNumber(data.outOfStockCount)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Stock bas</p>
              <p className="text-2xl font-bold text-yellow-600">
                {formatNumber(data.lowStockCount)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <ArrowUpCircle className="h-4 w-4 text-green-600" />
              Mouvements Entrée
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Total entrées</p>
              <p className="text-2xl font-bold">{formatNumber(data.movementStats.entries)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total mouvements</p>
              <p className="text-2xl font-bold">{formatNumber(data.movementStats.total)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Transferts</p>
              <p className="text-2xl font-bold">{formatNumber(data.movementStats.transfers)}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <ArrowDownCircle className="h-4 w-4 text-red-600" />
              Mouvements Sortie
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Total sorties</p>
              <p className="text-2xl font-bold">{formatNumber(data.movementStats.exits)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Taux de rotation</p>
              <p className="text-2xl font-bold">
                {data.movementStats.exits > 0 
                  ? `${((data.movementStats.exits / data.totalProducts) * 100).toFixed(1)}%`
                  : "N/A"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Moyenne par produit</p>
              <p className="text-2xl font-bold">
                {data.totalProducts > 0 
                  ? (data.movementStats.exits / data.totalProducts).toFixed(1)
                  : "0"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Reports */}
      <Tabs defaultValue="movements" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="movements">Mouvements</TabsTrigger>
          <TabsTrigger value="top-products">Top Produits</TabsTrigger>
          <TabsTrigger value="categories">Catégories</TabsTrigger>
          <TabsTrigger value="locations">Emplacements</TabsTrigger>
        </TabsList>

        <TabsContent value="movements" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Historique des Mouvements</CardTitle>
              <CardDescription>Derniers mouvements enregistrés</CardDescription>
            </CardHeader>
            <CardContent>
              {data.movements.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Aucun mouvement enregistré</p>
              ) : (
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Produit</TableHead>
                        <TableHead>Quantité</TableHead>
                        <TableHead>Prix unitaire</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        <TableHead>Raison</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.movements.slice(0, 20).map((movement) => (
                        <TableRow key={movement.id}>
                          <TableCell className="whitespace-nowrap">
                            {new Date(movement.createdAt).toLocaleDateString("fr-FR")}
                          </TableCell>
                          <TableCell>
                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                              movement.type === "in" ? "bg-green-100 text-green-700" :
                              movement.type === "out" ? "bg-red-100 text-red-700" :
                              "bg-blue-100 text-blue-700"
                            }`}>
                              {movement.type === "in" ? "Entrée" :
                               movement.type === "out" ? "Sortie" :
                               movement.type === "transfer" ? "Transfert" : "Ajustement"}
                            </span>
                          </TableCell>
                          <TableCell>
                            <p className="font-medium">{movement.product.name}</p>
                            <p className="text-xs text-muted-foreground">{movement.product.sku}</p>
                          </TableCell>
                          <TableCell className={movement.type === "out" ? "text-red-600" : "text-green-600"}>
                            {movement.type === "out" ? "-" : "+"}{movement.quantity}
                          </TableCell>
                          <TableCell>{formatCurrency(movement.unitPrice)}</TableCell>
                          <TableCell className="text-right font-medium">
                            {formatCurrency(movement.totalPrice)}
                          </TableCell>
                          <TableCell className="max-w-32 truncate">
                            {movement.reason || "-"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="top-products" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Top 10 par Valeur de Stock
                </CardTitle>
                <CardDescription>Produits avec la plus grande valeur en stock</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {data.topProducts.map((product, index) => (
                    <div key={product.id} className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-muted-foreground">#{index + 1}</span>
                          <p className="font-medium">{product.name}</p>
                        </div>
                        <p className="text-sm text-muted-foreground">{product.sku}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{formatCurrency(product.stockValue)}</p>
                        <p className="text-xs text-muted-foreground">{product.stock} unités</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Top 10 par Mouvements
                </CardTitle>
                <CardDescription>Produits les plus déplacés</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {data.mostMovedProducts.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-muted-foreground">#{index + 1}</span>
                          <p className="font-medium">{item.productName}</p>
                        </div>
                        <p className="text-sm text-muted-foreground">{item.productSku}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{item.movementCount} mouvements</p>
                        <p className="text-xs text-muted-foreground">
                          Entré: {item.totalIn} / Sorti: {item.totalOut}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="categories" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Répartition par Catégorie
              </CardTitle>
              <CardDescription>Stock et valeur par catégorie</CardDescription>
            </CardHeader>
            <CardContent>
              {data.categoryBreakdown.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Aucune catégorie</p>
              ) : (
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Catégorie</TableHead>
                        <TableHead className="text-right">Produits</TableHead>
                        <TableHead className="text-right">Stock total</TableHead>
                        <TableHead className="text-right">Valeur</TableHead>
                        <TableHead className="text-right">%</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.categoryBreakdown.map((cat) => (
                        <TableRow key={cat.category}>
                          <TableCell className="font-medium">{cat.category}</TableCell>
                          <TableCell className="text-right">{formatNumber(cat.productCount)}</TableCell>
                          <TableCell className="text-right">{formatNumber(cat.totalStock)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(cat.totalValue)}</TableCell>
                          <TableCell className="text-right">
                            {((cat.totalValue / data.totalStockValue) * 100).toFixed(1)}%
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="locations" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Warehouse className="h-5 w-5" />
                Répartition par Emplacement
              </CardTitle>
              <CardDescription>Stock et valeur par emplacement</CardDescription>
            </CardHeader>
            <CardContent>
              {data.stockByLocation.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Aucun emplacement</p>
              ) : (
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Emplacement</TableHead>
                        <TableHead>Code</TableHead>
                        <TableHead className="text-right">Produits</TableHead>
                        <TableHead className="text-right">Stock total</TableHead>
                        <TableHead className="text-right">Valeur</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.stockByLocation.map((loc) => (
                        <TableRow key={loc.code}>
                          <TableCell className="font-medium">{loc.location}</TableCell>
                          <TableCell className="text-muted-foreground">{loc.code}</TableCell>
                          <TableCell className="text-right">{formatNumber(loc.productCount)}</TableCell>
                          <TableCell className="text-right">{formatNumber(loc.totalStock)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(loc.totalValue)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function KPICard({
  title,
  value,
  icon,
  description,
}: {
  title: string
  value: string | number
  icon: React.ReactNode
  description: string
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div>{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      </CardContent>
    </Card>
  )
}
