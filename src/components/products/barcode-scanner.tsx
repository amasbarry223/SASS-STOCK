"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Scan, X, Camera, Keyboard } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface BarcodeScannerProps {
  onScan: (code: string) => void
  onClose?: () => void
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function BarcodeScanner({
  onScan,
  onClose,
  open = false,
  onOpenChange,
}: BarcodeScannerProps) {
  const [manualInput, setManualInput] = useState("")
  const [isScanning, setIsScanning] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const { toast } = useToast()

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }, // Caméra arrière pour mobile
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setIsScanning(true)
      }
    } catch (error) {
      console.error("Erreur accès caméra:", error)
      toast({
        title: "Erreur",
        description: "Impossible d'accéder à la caméra. Utilisez la saisie manuelle.",
        variant: "destructive",
      })
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setIsScanning(false)
  }

  useEffect(() => {
    if (open) {
      // Optionnel: démarrer automatiquement la caméra
      // startCamera()
    } else {
      stopCamera()
    }

    return () => {
      stopCamera()
    }
  }, [open])

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (manualInput.trim()) {
      onScan(manualInput.trim())
      setManualInput("")
      if (onOpenChange) {
        onOpenChange(false)
      }
    }
  }

  const handleScan = (code: string) => {
    // Simulation: dans un vrai système, on utiliserait une bibliothèque comme html5-qrcode
    // Pour l'instant, on simule avec un input manuel
    onScan(code)
    if (onOpenChange) {
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Scanner code-barres / QR code</DialogTitle>
          <DialogDescription>
            Scannez un code-barres ou QR code, ou saisissez-le manuellement
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Zone caméra */}
          <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
            {isScanning && videoRef.current ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <Camera className="h-12 w-12 mx-auto mb-2" />
                  <p className="text-sm">Caméra non activée</p>
                </div>
              </div>
            )}

            {/* Overlay de scan */}
            {isScanning && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="border-2 border-primary rounded-lg w-64 h-32" />
              </div>
            )}
          </div>

          {/* Contrôles caméra */}
          <div className="flex gap-2">
            {!isScanning ? (
              <Button
                type="button"
                onClick={startCamera}
                className="flex-1"
                variant="outline"
              >
                <Camera className="h-4 w-4 mr-2" />
                Activer la caméra
              </Button>
            ) : (
              <Button
                type="button"
                onClick={stopCamera}
                className="flex-1"
                variant="outline"
              >
                <X className="h-4 w-4 mr-2" />
                Arrêter la caméra
              </Button>
            )}
          </div>

          {/* Saisie manuelle */}
          <div className="space-y-2">
            <Label htmlFor="manual-barcode">Ou saisissez le code manuellement</Label>
            <form onSubmit={handleManualSubmit} className="flex gap-2">
              <Input
                id="manual-barcode"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="Code-barres ou QR code"
                className="flex-1"
              />
              <Button type="submit" disabled={!manualInput.trim()}>
                <Keyboard className="h-4 w-4 mr-2" />
                Valider
              </Button>
            </form>
          </div>

          {/* Note */}
          <p className="text-xs text-muted-foreground text-center">
            Note: Le scanner automatique nécessite une bibliothèque dédiée.
            Pour l'instant, utilisez la saisie manuelle.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Composant bouton pour ouvrir le scanner
interface BarcodeScannerButtonProps {
  onScan: (code: string) => void
  variant?: "default" | "outline" | "ghost"
  size?: "default" | "sm" | "lg" | "icon"
}

export function BarcodeScannerButton({
  onScan,
  variant = "outline",
  size = "default",
}: BarcodeScannerButtonProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        onClick={() => setOpen(true)}
      >
        <Scan className="h-4 w-4 mr-2" />
        Scanner
      </Button>
      <BarcodeScanner
        open={open}
        onOpenChange={setOpen}
        onScan={(code) => {
          onScan(code)
          setOpen(false)
        }}
      />
    </>
  )
}

