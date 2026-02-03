"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Bell, Mail, MessageSquare, Smartphone } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function NotificationSettingsPage() {
  const [preferences, setPreferences] = useState({
    emailEnabled: true,
    smsEnabled: false,
    pushEnabled: true,
    emailFrequency: "daily",
    lowStockThreshold: 1.0,
    expirationAlertDays: 30,
    enableStockAlerts: true,
    enableExpirationAlerts: true,
    enableOrderAlerts: true,
    enableInvoiceAlerts: true,
  })
  const { toast } = useToast()

  const handleSave = () => {
    // Sauvegarder dans localStorage
    localStorage.setItem('notificationPreferences', JSON.stringify(preferences))
    toast({
      title: "Succès",
      description: "Préférences de notifications enregistrées",
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Paramètres de notifications</h1>
        <p className="text-muted-foreground">
          Configurez vos préférences de notifications
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Canaux de notification
          </CardTitle>
          <CardDescription>
            Choisissez comment vous souhaitez recevoir les notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              <Label htmlFor="email">Notifications par email</Label>
            </div>
            <Switch
              id="email"
              checked={preferences.emailEnabled}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, emailEnabled: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              <Label htmlFor="sms">Notifications par SMS</Label>
            </div>
            <Switch
              id="sms"
              checked={preferences.smsEnabled}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, smsEnabled: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4" />
              <Label htmlFor="push">Notifications push</Label>
            </div>
            <Switch
              id="push"
              checked={preferences.pushEnabled}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, pushEnabled: checked })
              }
            />
          </div>

          {preferences.emailEnabled && (
            <div className="space-y-2">
              <Label>Fréquence des emails</Label>
              <Select
                value={preferences.emailFrequency}
                onValueChange={(value) =>
                  setPreferences({ ...preferences, emailFrequency: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="realtime">En temps réel</SelectItem>
                  <SelectItem value="hourly">Toutes les heures</SelectItem>
                  <SelectItem value="daily">Quotidien</SelectItem>
                  <SelectItem value="weekly">Hebdomadaire</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Types de notifications</CardTitle>
          <CardDescription>
            Activez ou désactivez les types de notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>Alertes de stock bas</Label>
            <Switch
              checked={preferences.enableStockAlerts}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, enableStockAlerts: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <Label>Alertes d'expiration</Label>
            <Switch
              checked={preferences.enableExpirationAlerts}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, enableExpirationAlerts: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <Label>Alertes de commandes</Label>
            <Switch
              checked={preferences.enableOrderAlerts}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, enableOrderAlerts: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <Label>Alertes de factures</Label>
            <Switch
              checked={preferences.enableInvoiceAlerts}
              onCheckedChange={(checked) =>
                setPreferences({ ...preferences, enableInvoiceAlerts: checked })
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Seuils personnalisés</CardTitle>
          <CardDescription>
            Configurez les seuils pour les alertes automatiques
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="lowStockThreshold">
              Seuil stock bas (multiplicateur du stock minimum)
            </Label>
            <Input
              id="lowStockThreshold"
              type="number"
              step="0.1"
              min="0"
              max="2"
              value={preferences.lowStockThreshold}
              onChange={(e) =>
                setPreferences({
                  ...preferences,
                  lowStockThreshold: parseFloat(e.target.value) || 1.0,
                })
              }
            />
            <p className="text-xs text-muted-foreground">
              Ex: 1.0 = alerte quand stock = stock minimum, 1.5 = alerte quand stock = 150% du minimum
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="expirationAlertDays">
              Jours avant expiration pour alerter
            </Label>
            <Input
              id="expirationAlertDays"
              type="number"
              min="0"
              value={preferences.expirationAlertDays}
              onChange={(e) =>
                setPreferences({
                  ...preferences,
                  expirationAlertDays: parseInt(e.target.value) || 30,
                })
              }
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave}>Enregistrer les préférences</Button>
      </div>
    </div>
  )
}

