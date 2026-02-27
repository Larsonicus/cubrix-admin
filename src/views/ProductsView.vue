<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { toast } from "vue-sonner";
import {
  Plus,
  Pencil,
  Trash2,
  ImageOff,
  PackageOpen,
  RefreshCw,
} from "lucide-vue-next";
import { useProductsStore } from "@/stores/products";
import type { Product, ProductInput } from "@/api/mock";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";

const store = useProductsStore();
onMounted(() => store.fetchProducts());

// ── Search ────────────────────────────────────────────────
const search = ref("");
const filtered = computed(() => {
  const q = search.value.trim().toLowerCase();
  return q
    ? store.products.filter((p) => p.name.toLowerCase().includes(q))
    : store.products;
});

// ── Form dialog ───────────────────────────────────────────
interface FormData {
  name: string;
  price: string;
  image: string;
}

const dialogOpen = ref(false);
const editingProduct = ref<Product | null>(null);
const form = ref<FormData>({ name: "", price: "", image: "" });
const formErrors = ref<Partial<FormData>>({});
const formLoading = ref(false);
const previewError = ref(false);

function openCreate(): void {
  editingProduct.value = null;
  form.value = { name: "", price: "", image: "" };
  formErrors.value = {};
  previewError.value = false;
  dialogOpen.value = true;
}

function openEdit(product: Product): void {
  editingProduct.value = product;
  form.value = {
    name: product.name,
    price: String(product.price),
    image: product.image,
  };
  formErrors.value = {};
  previewError.value = false;
  dialogOpen.value = true;
}

function validate(): boolean {
  const errors: Partial<FormData> = {};
  if (!form.value.name.trim()) errors.name = "Name is required";
  if (form.value.price === "") {
    errors.price = "Price is required";
  } else if (isNaN(Number(form.value.price)) || Number(form.value.price) < 0) {
    errors.price = "Enter a valid price";
  }
  formErrors.value = errors;
  return Object.keys(errors).length === 0;
}

async function handleSave(): Promise<void> {
  if (!validate()) return;
  formLoading.value = true;
  const data: ProductInput = {
    name: form.value.name.trim(),
    price: Number(form.value.price),
    image: form.value.image.trim(),
  };
  try {
    if (editingProduct.value) {
      await store.updateProduct(editingProduct.value.id, data);
      toast.success("Product updated");
    } else {
      await store.createProduct(data);
      toast.success("Product created");
    }
    dialogOpen.value = false;
  } catch (e: unknown) {
    toast.error((e as { message?: string }).message ?? "Save failed");
  } finally {
    formLoading.value = false;
  }
}

// ── Delete ────────────────────────────────────────────────
async function handleDelete(id: number): Promise<void> {
  try {
    await store.deleteProduct(id);
    toast.success("Product deleted");
  } catch (e: unknown) {
    toast.error((e as { message?: string }).message ?? "Delete failed");
  }
}

// ── Utils ─────────────────────────────────────────────────
function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);
}
</script>

<template>
  <div class="flex flex-1 flex-col overflow-hidden">
    <!-- Header -->
    <header
      class="flex h-14 shrink-0 items-center justify-between border-b px-6"
    >
      <div class="flex items-center gap-3">
        <h1 class="font-semibold">Products</h1>
        <Badge variant="secondary">{{ store.products.length }}</Badge>
      </div>
      <Button size="sm" @click="openCreate">
        <Plus class="mr-1.5 h-4 w-4" />
        Add product
      </Button>
    </header>

    <!-- Search bar -->
    <div class="shrink-0 border-b px-6 py-3">
      <Input
        v-model="search"
        placeholder="Search by name..."
        class="max-w-xs"
      />
    </div>

    <!-- Content -->
    <div class="flex-1 overflow-y-auto p-6">
      <!-- Skeleton loading -->
      <div
        v-if="store.loading"
        class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
      >
        <div v-for="i in 8" :key="i" class="overflow-hidden rounded-lg border">
          <Skeleton class="aspect-video w-full rounded-none" />
          <div class="space-y-2 p-3">
            <Skeleton class="h-4 w-3/4" />
            <Skeleton class="h-4 w-1/3" />
          </div>
        </div>
      </div>

      <!-- Error -->
      <div
        v-else-if="store.error"
        class="flex flex-col items-center justify-center gap-4 py-24"
      >
        <div
          class="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10"
        >
          <RefreshCw class="h-5 w-5 text-destructive" />
        </div>
        <p class="text-sm text-muted-foreground">{{ store.error }}</p>
        <Button variant="outline" size="sm" @click="store.fetchProducts"
          >Retry</Button
        >
      </div>

      <!-- Empty -->
      <div
        v-else-if="filtered.length === 0"
        class="flex flex-col items-center justify-center gap-3 py-24"
      >
        <div
          class="flex h-12 w-12 items-center justify-center rounded-full bg-muted"
        >
          <PackageOpen class="h-5 w-5 text-muted-foreground" />
        </div>
        <p class="text-sm font-medium">
          {{ search ? "No results found" : "No products yet" }}
        </p>
        <p class="text-xs text-muted-foreground">
          {{
            search
              ? "Try a different search term"
              : "Add your first product to get started"
          }}
        </p>
        <Button v-if="!search" size="sm" @click="openCreate"
          >Add product</Button
        >
      </div>

      <!-- Grid -->
      <TransitionGroup
        v-else
        tag="div"
        name="grid"
        class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
      >
        <div
          v-for="product in filtered"
          :key="product.id"
          class="group overflow-hidden rounded-lg border bg-card transition-shadow hover:shadow-md"
        >
          <!-- Image -->
          <div class="relative aspect-video overflow-hidden bg-muted">
            <img
              v-if="product.image"
              :src="product.image"
              :alt="product.name"
              class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              @error="
                (e) => ((e.target as HTMLImageElement).style.display = 'none')
              "
            />
            <div v-else class="flex h-full w-full items-center justify-center">
              <ImageOff class="h-8 w-8 text-muted-foreground/40" />
            </div>

            <!-- Hover actions overlay -->
            <div
              class="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100"
            >
              <Button
                size="icon"
                variant="secondary"
                class="h-8 w-8"
                @click="openEdit(product)"
              >
                <Pencil class="h-3.5 w-3.5" />
              </Button>

              <AlertDialog>
                <AlertDialogTrigger as-child>
                  <Button size="icon" variant="destructive" class="h-8 w-8">
                    <Trash2 class="h-3.5 w-3.5" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete product?</AlertDialogTitle>
                    <AlertDialogDescription>
                      You are about to delete
                      <strong class="text-foreground">{{ product.name }}</strong
                      >. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      class="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      @click="handleDelete(product.id)"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>

          <!-- Info -->
          <div class="p-3">
            <p class="truncate text-sm font-medium" :title="product.name">
              {{ product.name }}
            </p>
            <p class="mt-1 text-sm font-semibold">
              {{ formatPrice(product.price) }}
            </p>
          </div>
        </div>
      </TransitionGroup>
    </div>
  </div>

  <!-- Create / Edit Dialog -->
  <Dialog v-model:open="dialogOpen">
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>{{
          editingProduct ? "Edit product" : "New product"
        }}</DialogTitle>
        <DialogDescription>
          {{
            editingProduct
              ? "Update the product details below"
              : "Fill in the details for the new product"
          }}
        </DialogDescription>
      </DialogHeader>

      <!-- Image preview -->
      <div
        v-if="form.image && !previewError"
        class="overflow-hidden rounded-md border"
      >
        <img
          :src="form.image"
          alt="Preview"
          class="aspect-video w-full object-cover"
          @error="previewError = true"
        />
      </div>

      <div class="grid gap-4">
        <div class="grid gap-1.5">
          <Label for="f-name"
            >Name <span class="text-destructive">*</span></Label
          >
          <Input
            id="f-name"
            v-model="form.name"
            placeholder="Product name"
            :class="formErrors.name ? 'border-destructive' : ''"
          />
          <p v-if="formErrors.name" class="text-xs text-destructive">
            {{ formErrors.name }}
          </p>
        </div>

        <div class="grid gap-1.5">
          <Label for="f-price"
            >Price ($) <span class="text-destructive">*</span></Label
          >
          <Input
            id="f-price"
            v-model="form.price"
            type="number"
            placeholder="0"
            min="0"
            :class="formErrors.price ? 'border-destructive' : ''"
          />
          <p v-if="formErrors.price" class="text-xs text-destructive">
            {{ formErrors.price }}
          </p>
        </div>

        <div class="grid gap-1.5">
          <Label for="f-image">Image URL</Label>
          <Input
            id="f-image"
            v-model="form.image"
            placeholder="https://..."
            @input="previewError = false"
          />
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" @click="dialogOpen = false">Cancel</Button>
        <Button :loading="formLoading" @click="handleSave">
          {{ editingProduct ? "Save changes" : "Add product" }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<style scoped>
.grid-enter-active {
  transition: all 0.25s ease;
}
.grid-leave-active {
  transition: all 0.2s ease;
}
.grid-enter-from {
  opacity: 0;
  transform: scale(0.96);
}
.grid-leave-to {
  opacity: 0;
  transform: scale(0.96);
}
.grid-move {
  transition: transform 0.25s ease;
}
</style>
