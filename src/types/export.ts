/**
 * Types pour les exports de données
 */

export type ExportType = "products" | "movements" | "inventories" | "suppliers"
export type ExportFormat = "pdf" | "excel" | "json"

export interface ExportProduct {
  SKU: string
  Nom: string
  Description: string
  Catégorie: string
  Fournisseur: string
  Stock_actuel: number
  Stock_min: number
  Stock_max: number
  Prix_achat: number
  Prix_vente: number
  Unité: string
}

export interface ExportMovement {
  Date: string
  Type: string
  Produit: string
  SKU: string
  Quantité: number
  De: string
  Vers: string
  Raison: string
  Par: string
}

export interface ExportInventory {
  Nom: string
  Statut: string
  Date: string
  Articles: number
  Créé_par: string
  Créé_le: string
}

export interface ExportSupplier {
  Nom: string
  Contact: string
  Email: string
  Téléphone: string
  Adresse: string
  Ville: string
  Code_postal: string
  Pays: string
  Notes: string
}

export type ExportData = ExportProduct | ExportMovement | ExportInventory | ExportSupplier

export interface ExportRow {
  [key: string]: string | number
}

