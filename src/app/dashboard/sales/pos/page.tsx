"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Search, Plus, Minus, Trash2, Scan, ShoppingCart, CreditCard } from "lucide-react"
import { fetchMockProducts, createMockSale, type MockProduct, type SaleItem } from "@/lib/mock-data"
import { BarcodeScannerButton } from "@/components/products/barcode-scanner"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { InvoiceReceipt } from "@/components/sales/invoice-receipt"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value)
}

export default function POSPage() {
  const [products, setProducts] = useState<MockProduct[]>([])
  const [cart, setCart] = useState<Array<SaleItem & { product: MockProduct }>>([])
  const [search, setSearch] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'mobile_money' | 'transfer'>('cash')
  const [discount, setDiscount] = useState(0)
  const [discountType, setDiscountType] = useState<'percent' | 'amount'>('percent')
  const [lastSale, setLastSale] = useState<any>(null)
  const [showReceipt, setShowReceipt] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    const loadProducts = async () => {
      const data = await fetchMockProducts()
      setProducts(data)
    }
    loadProducts()
  }, [])

  const addToCart = (product: MockProduct) => {
    const existingItem = cart.find(item => item.productId === product.id && !item.variantId)
    
    if (existingItem) {
      setCart(cart.map(item =>
        item.id === existingItem.id
          ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.unitPrice }
          : item
      ))
    } else {
      const newItem: SaleItem & { product: MockProduct } = {
        id: `item-${Date.now()}`,
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        quantity: 1,
        unitPrice: product.sellingPrice,
        total: product.sellingPrice,
        product,
      }
      setCart([...cart, newItem])
    }
  }

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId)
      return
    }
    setCart(cart.map(item =>
      item.id === itemId
        ? { ...item, quantity, total: quantity * item.unitPrice }
        : item
    ))
  }

  const removeFromCart = (itemId: string) => {
    setCart(cart.filter(item => item.id !== itemId))
  }

  const subtotal = cart.reduce((sum, item) => sum + item.total, 0)
  const discountAmount = discountType === 'percent'
    ? (subtotal * discount) / 100
    : discount
  const tax = (subtotal - discountAmount) * 0.2 // TVA 20%
  const total = subtotal - discountAmount + tax

  const handleBarcodeScan = (code: string) => {
    const product = products.find(p => p.barcode === code || p.qrCode === code)
    if (product) {
      addToCart(product)
      toast({
        title: "Produit ajouté",
        description: `${product.name} ajouté au panier`,
      })
    } else {
      toast({
        title: "Produit non trouvé",
        description: `Aucun produit trouvé avec le code ${code}`,
        variant: "destructive",
      })
    }
  }

  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast({
        title: "Panier vide",
        description: "Ajoutez des produits au panier",
        variant: "destructive",
      })
      return
    }

    try {
      const newSale = await createMockSale({
        saleNumber: `SALE-${Date.now()}`,
        items: cart.map(item => ({
          id: item.id,
          productId: item.productId,
          productName: item.productName,
          productSku: item.productSku,
          variantId: item.variantId,
          variantName: item.variantName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          discount: item.discount,
          total: item.total,
        })),
        subtotal,
        discount: discountAmount,
        tax,
        total,
        paymentMethod,
        organizationId: "org-1",
      })

      setLastSale(newSale)
      setShowReceipt(true)

      toast({
        title: "Vente enregistrée",
        description: `Vente de ${formatCurrency(total)} enregistrée avec succès`,
      })

      // Vider le panier
      setCart([])
      setDiscount(0)
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible d'enregistrer la vente",
        variant: "destructive",
      })
    }
  }

  const filteredProducts = search
    ? products.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase()) ||
        (p.barcode && p.barcode.includes(search))
      )
    : products

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-8rem)]">
      {/* Liste produits */}
      <div className="lg:col-span-2 space-y-4 overflow-y-auto">
        <Card>
          <CardHeader>
            <CardTitle>Produits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 mb-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher un produit..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              <BarcodeScannerButton onScan={handleBarcodeScan} />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {filteredProducts.map(product => (
                <Card
                  key={product.id}
                  className="cursor-pointer hover:border-primary transition-colors"
                  onClick={() => addToCart(product)}
                >
                  <CardContent className="p-4">
                    <h3 className="font-medium">{product.name}</h3>
                    <p className="text-sm text-muted-foreground">{product.sku}</p>
                    <p className="text-lg font-bold mt-2">{formatCurrency(product.sellingPrice)}</p>
                    <p className="text-xs text-muted-foreground">
                      Stock: {product.currentStock} {product.unit}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Panier */}
      <div className="space-y-4">
        <Card className="sticky top-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Panier
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Items du panier */}
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {cart.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Panier vide
                </p>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="flex items-center justify-between border rounded p-2">
                    <div className="flex-1">
                      <p className="text-sm font-medium">{item.productName}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatCurrency(item.unitPrice)} × {item.quantity}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFromCart(item.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Remise */}
            <div className="space-y-2 border-t pt-4">
              <Label>Remise</Label>
              <div className="flex gap-2">
                <Select value={discountType} onValueChange={(v: any) => setDiscountType(v)}>
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percent">%</SelectItem>
                    <SelectItem value="amount">€</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  value={discount}
                  onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                  placeholder="0"
                />
              </div>
            </div>

            {/* Totaux */}
            <div className="space-y-2 border-t pt-4">
              <div className="flex justify-between text-sm">
                <span>Sous-total</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Remise</span>
                  <span>-{formatCurrency(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span>TVA (20%)</span>
                <span>{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>

            {/* Mode de paiement */}
            <div className="space-y-2 border-t pt-4">
              <Label>Mode de paiement</Label>
              <Select value={paymentMethod} onValueChange={(v: any) => setPaymentMethod(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Espèces</SelectItem>
                  <SelectItem value="card">Carte</SelectItem>
                  <SelectItem value="mobile_money">Mobile Money</SelectItem>
                  <SelectItem value="transfer">Virement</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Bouton paiement */}
            <Button
              className="w-full"
              size="lg"
              onClick={handleCheckout}
              disabled={cart.length === 0}
            >
              <CreditCard className="h-4 w-4 mr-2" />
              Enregistrer la vente
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Dialog reçu après vente */}
      {lastSale && (
        <Dialog open={showReceipt} onOpenChange={setShowReceipt}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Vente enregistrée</DialogTitle>
            </DialogHeader>
            <InvoiceReceipt sale={lastSale} type="receipt" />
            <div className="flex gap-2 justify-end mt-4">
              <Button variant="outline" onClick={() => setShowReceipt(false)}>
                Fermer
              </Button>
              <Button onClick={() => {
                setShowReceipt(false)
                router.push('/dashboard/sales')
              }}>
                Voir l'historique
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

