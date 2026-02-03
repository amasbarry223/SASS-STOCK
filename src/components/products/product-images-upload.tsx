"use client"

import { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { X, Upload, Image as ImageIcon } from "lucide-react"
import { Card } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"

interface ProductImagesUploadProps {
  images: string[]
  onChange: (images: string[]) => void
  maxImages?: number
}

export function ProductImagesUpload({
  images,
  onChange,
  maxImages = 10,
}: ProductImagesUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const { toast } = useToast()

  const handleFileSelect = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return

      const newFiles = Array.from(files).slice(0, maxImages - images.length)
      
      if (newFiles.length === 0) {
        toast({
          title: "Limite atteinte",
          description: `Vous ne pouvez pas ajouter plus de ${maxImages} images`,
          variant: "destructive",
        })
        return
      }

      // Simuler l'upload - dans un vrai système, on enverrait les fichiers au serveur
      const newImageUrls = newFiles.map((file) => {
        // Créer une URL locale pour preview
        return URL.createObjectURL(file)
      })

      onChange([...images, ...newImageUrls])
    },
    [images, maxImages, onChange, toast]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      setIsDragging(false)
      handleFileSelect(e.dataTransfer.files)
    },
    [handleFileSelect]
  )

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback(() => {
    setIsDragging(false)
  }, [])

  const removeImage = useCallback(
    (index: number) => {
      const newImages = images.filter((_, i) => i !== index)
      onChange(newImages)
    },
    [images, onChange]
  )

  const moveImage = useCallback(
    (fromIndex: number, toIndex: number) => {
      const newImages = [...images]
      const [removed] = newImages.splice(fromIndex, 1)
      newImages.splice(toIndex, 0, removed)
      onChange(newImages)
    },
    [images, onChange]
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">Images du produit</label>
        <span className="text-sm text-muted-foreground">
          {images.length} / {maxImages}
        </span>
      </div>

      {/* Zone de drop */}
      {images.length < maxImages && (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`
            border-2 border-dashed rounded-lg p-8 text-center transition-colors
            ${isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/25"}
            hover:border-primary/50 cursor-pointer
          `}
        >
          <input
            type="file"
            id="image-upload"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFileSelect(e.target.files)}
          />
          <label htmlFor="image-upload" className="cursor-pointer">
            <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Glissez-déposez des images ici ou cliquez pour sélectionner
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              PNG, JPG, WEBP jusqu'à 10MB
            </p>
          </label>
        </div>
      )}

      {/* Liste des images */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {images.map((image, index) => (
            <Card key={index} className="relative group">
              <div className="aspect-square relative overflow-hidden rounded-lg">
                <img
                  src={image}
                  alt={`Image produit ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors flex items-center justify-center">
                  <Button
                    variant="destructive"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => removeImage(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                {index === 0 && (
                  <div className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded">
                    Principal
                  </div>
                )}
              </div>
              <div className="p-2 flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  Image {index + 1}
                </span>
                {index > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => moveImage(index, 0)}
                    className="text-xs"
                  >
                    Définir principal
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {images.length === 0 && (
        <div className="border border-dashed rounded-lg p-12 text-center">
          <ImageIcon className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Aucune image ajoutée
          </p>
        </div>
      )}
    </div>
  )
}

