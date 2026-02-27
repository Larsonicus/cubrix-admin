import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  apiGetProducts,
  apiCreateProduct,
  apiUpdateProduct,
  apiDeleteProduct,
  type Product,
  type ProductInput,
} from '@/api/mock'
import { useAuthStore } from './auth'

export const useProductsStore = defineStore('products', () => {
  const products = ref<Product[]>([])
  const loading  = ref(false)
  const error    = ref<string | null>(null)

  const token = () => useAuthStore().accessToken

  async function fetchProducts(): Promise<void> {
    loading.value = true
    error.value   = null
    try {
      products.value = await apiGetProducts(token())
    } catch (e: unknown) {
      error.value = (e as { message?: string }).message ?? 'Failed to load products'
    } finally {
      loading.value = false
    }
  }

  async function createProduct(data: ProductInput): Promise<Product> {
    const product = await apiCreateProduct(token(), data)
    products.value.unshift(product)
    return product
  }

  async function updateProduct(id: number, data: Partial<ProductInput>): Promise<Product> {
    const updated = await apiUpdateProduct(token(), id, data)
    const idx = products.value.findIndex((p) => p.id === id)
    if (idx !== -1) products.value[idx] = updated
    return updated
  }

  async function deleteProduct(id: number): Promise<void> {
    await apiDeleteProduct(token(), id)
    products.value = products.value.filter((p) => p.id !== id)
  }

  return { products, loading, error, fetchProducts, createProduct, updateProduct, deleteProduct }
})
