export type CatalogProduct = {
  id: string
  name: string
  size: string
  category: string
  defaultQty: number
  unitPrice: number
}

export type ProductCategory = {
  name: string
  color: string
  icon: string
  products: CatalogProduct[]
}

export const PRODUCT_CATALOG: CatalogProduct[] = [
  // Linen - White
  { id: "lw-1", name: "Fitted Sheet TC 300 Plain White", size: "180x200x30", category: "Linen - White", defaultQty: 12, unitPrice: 385000 },
  { id: "lw-2", name: "Duvet Cover TC 300 Plain White", size: "240x230", category: "Linen - White", defaultQty: 12, unitPrice: 535000 },
  { id: "lw-3", name: "Pillow Case TC 300 Plain White", size: "50x75", category: "Linen - White", defaultQty: 72, unitPrice: 75000 },

  // Towel - Camel
  { id: "tc-1", name: "Bath Towel Plain Camel", size: "68x140", category: "Towel - Camel", defaultQty: 12, unitPrice: 127500 },
  { id: "tc-2", name: "Hand Towel Plain Camel", size: "40x70", category: "Towel - Camel", defaultQty: 12, unitPrice: 48000 },
  { id: "tc-3", name: "Face Towel Plain Camel", size: "30x30", category: "Towel - Camel", defaultQty: 12, unitPrice: 16000 },

  // Towel - Grey
  { id: "tg-1", name: "Bath Towel Plain Grey", size: "68x140", category: "Towel - Grey", defaultQty: 12, unitPrice: 125000 },
  { id: "tg-2", name: "Hand Towel Plain Grey", size: "40x70", category: "Towel - Grey", defaultQty: 12, unitPrice: 48000 },
  { id: "tg-3", name: "Face Towel Plain Grey", size: "30x30", category: "Towel - Grey", defaultQty: 12, unitPrice: 15000 },

  // Towel - White
  { id: "tw-1", name: "Hand Towel Plain White", size: "40x70", category: "Towel - White", defaultQty: 12, unitPrice: 38000 },
  { id: "tw-2", name: "Face Towel Plain White", size: "30x30", category: "Towel - White", defaultQty: 12, unitPrice: 15000 },
]

export const CATEGORIES = [
  { name: "Linen - White", color: "blue", icon: "bed" },
  { name: "Towel - Camel", color: "amber", icon: "shirt" },
  { name: "Towel - Grey", color: "slate", icon: "shirt" },
  { name: "Towel - White", color: "emerald", icon: "shirt" },
]

export function getProductsByCategory(category: string): CatalogProduct[] {
  return PRODUCT_CATALOG.filter((p) => p.category === category)
}

export function searchProducts(query: string): CatalogProduct[] {
  const q = query.toLowerCase()
  return PRODUCT_CATALOG.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.size.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q),
  )
}
