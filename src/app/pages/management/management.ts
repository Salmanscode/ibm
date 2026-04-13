import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InventoryService, Supplier } from '../../services/inventory.service';

@Component({
  selector: 'app-management',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Page heading -->
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-gray-900">Management</h2>
      <p class="text-sm text-gray-400 mt-1">Add new inventory items and view supplier information</p>
    </div>

    <!-- Two-card layout -->
    <div class="grid grid-cols-1 lg:grid-cols-5 gap-6">

      <!-- ═══ Left Card: Add New Inventory Item ═══ -->
      <div class="lg:col-span-2">
        <div class="border border-gray-200 rounded-xl bg-white shadow-sm overflow-hidden">
          <!-- Card header -->
          <div class="px-6 py-4 border-b border-gray-100 bg-gray-50">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
              </div>
              <div>
                <h3 class="text-sm font-bold text-gray-900">Add New Item</h3>
                <p class="text-xs text-gray-400">Add a new item to the inventory</p>
              </div>
            </div>
          </div>

          <!-- Form -->
          <div class="px-6 py-5 space-y-4">
            <!-- Supplier -->
            <div>
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Supplier</label>
              <select
                class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white
                       focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
                [ngModel]="formSupplier()" (ngModelChange)="onSupplierChange($event)">
                <option value="">Select a supplier</option>
                @for (sup of activeSuppliers(); track sup.id) {
                  <option [value]="sup.id">{{ sup.name }} — {{ sup.category }}</option>
                }
              </select>
            </div>

            <!-- Category (auto-filled from supplier, editable) -->
            <div>
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Category</label>
              <select
                class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white
                       focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
                [ngModel]="formCategory()" (ngModelChange)="formCategory.set($event)">
                <option value="">Select category</option>
                @for (cat of allCategories(); track cat) {
                  <option [value]="cat">{{ cat }}</option>
                }
              </select>
              @if (formSupplier() && selectedSupplier()) {
                <p class="text-[10px] text-blue-500 mt-1">Auto-filled from {{ selectedSupplier()!.name }}</p>
              }
            </div>

            <!-- Item name -->
            <div>
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Item Name</label>
              <input type="text" placeholder="e.g. Wireless Headphones"
                class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white
                       focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                       placeholder:text-gray-400"
                [ngModel]="formItemName()" (ngModelChange)="formItemName.set($event)" />
            </div>

            <!-- Quantity & Min Quantity row -->
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Quantity</label>
                <input type="number" placeholder="0" min="0"
                  class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white
                         focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                         placeholder:text-gray-400
                         [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  [ngModel]="formQuantity()" (ngModelChange)="formQuantity.set($event)" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Min Qty (Reorder Level)</label>
                <input type="number" placeholder="0" min="0"
                  class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white
                         focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                         placeholder:text-gray-400
                         [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  [ngModel]="formReorderLevel()" (ngModelChange)="formReorderLevel.set($event)" />
              </div>
            </div>

            <!-- Unit Price & Bin Location -->
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Unit Price ($)</label>
                <input type="number" placeholder="0.00" min="0" step="0.01"
                  class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white
                         focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                         placeholder:text-gray-400
                         [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  [ngModel]="formUnitPrice()" (ngModelChange)="formUnitPrice.set($event)" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Bin Location</label>
                <input type="text" placeholder="e.g. A1-S3"
                  class="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-white
                         focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                         placeholder:text-gray-400 font-mono"
                  [ngModel]="formBinLocation()" (ngModelChange)="formBinLocation.set($event)" />
              </div>
            </div>

            <!-- Preview card -->
            @if (formItemName() && formCategory()) {
              <div class="bg-gray-50 rounded-xl border border-gray-200 p-3 space-y-1.5">
                <p class="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Preview</p>
                <div class="flex items-center justify-between text-sm">
                  <span class="text-gray-500">Item</span>
                  <span class="font-medium text-gray-900">{{ formItemName() }}</span>
                </div>
                <div class="flex items-center justify-between text-sm">
                  <span class="text-gray-500">Category</span>
                  <span class="px-2 py-0.5 rounded-md text-xs font-medium bg-gray-100 text-gray-600">{{ formCategory() }}</span>
                </div>
                <div class="flex items-center justify-between text-sm">
                  <span class="text-gray-500">Qty / Min</span>
                  <span class="font-medium text-gray-900">{{ formQuantity() || 0 }} / {{ formReorderLevel() || 0 }}</span>
                </div>
                <div class="flex items-center justify-between text-sm">
                  <span class="text-gray-500">Total Value</span>
                  <span class="font-bold text-emerald-600">\${{ previewTotal() }}</span>
                </div>
                <div class="flex items-center justify-between text-sm">
                  <span class="text-gray-500">Status</span>
                  <span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium"
                    [class.bg-emerald-100]="previewStatus() === 'In Stock'"
                    [class.text-emerald-700]="previewStatus() === 'In Stock'"
                    [class.bg-amber-100]="previewStatus() === 'Low Stock'"
                    [class.text-amber-700]="previewStatus() === 'Low Stock'"
                    [class.bg-red-100]="previewStatus() === 'Out of Stock'"
                    [class.text-red-700]="previewStatus() === 'Out of Stock'"
                  >{{ previewStatus() }}</span>
                </div>
              </div>
            }

            <!-- Buttons -->
            <div class="flex items-center gap-3 pt-2">
              <button (click)="addItem()"
                [disabled]="!isFormValid()"
                class="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg
                       hover:bg-blue-700 transition-colors shadow-sm
                       disabled:opacity-40 disabled:cursor-not-allowed">
                Add to Inventory
              </button>
              <button (click)="resetForm()"
                class="px-4 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg
                       hover:bg-gray-200 transition-colors">
                Clear
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- ═══ Right Card: Supplier Directory (read-only) ═══ -->
      <div class="lg:col-span-3">
        <div class="border border-gray-200 rounded-xl bg-white shadow-sm overflow-hidden">
          <!-- Card header -->
          <div class="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-lg bg-violet-100 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-violet-600" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                </svg>
              </div>
              <div>
                <h3 class="text-sm font-bold text-gray-900">Supplier Directory</h3>
                <p class="text-xs text-gray-400">{{ inventoryService.suppliers().length }} suppliers registered</p>
              </div>
            </div>
            <!-- Search -->
            <div class="relative">
              <svg xmlns="http://www.w3.org/2000/svg" class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
              <input type="text" placeholder="Search suppliers..."
                class="pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg w-48
                       focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent
                       placeholder:text-gray-400"
                [ngModel]="searchQuery()" (ngModelChange)="searchQuery.set($event)" />
            </div>
          </div>

          <!-- Supplier list -->
          <div class="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
            @for (supplier of filteredSuppliers(); track supplier.id) {
              <div class="px-6 py-4 hover:bg-gray-50/50 transition-colors">
                <div class="flex items-start justify-between">
                  <div class="flex items-start gap-3">
                    <!-- Avatar -->
                    <div class="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                         [class.bg-blue-500]="supplier.category === 'Electronics'"
                         [class.bg-amber-500]="supplier.category === 'Furniture'"
                         [class.bg-emerald-500]="supplier.category === 'Tools'"
                         [class.bg-violet-500]="supplier.category === 'Stationery'"
                         [class.bg-red-500]="supplier.category === 'Food'"
                         [class.bg-pink-500]="supplier.category === 'Clothing'"
                         [class.bg-gray-500]="supplier.category === 'Other'">
                      {{ supplier.name.charAt(0) }}
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-gray-900">{{ supplier.name }}</p>
                      <p class="text-xs text-gray-500">{{ supplier.contactPerson }} · {{ supplier.email }}</p>
                      <div class="flex items-center gap-2 mt-1.5">
                        <span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-medium bg-gray-100 text-gray-600">
                          {{ supplier.category }}
                        </span>
                        <!-- Star rating -->
                        <div class="flex items-center gap-0.5">
                          @for (star of [1,2,3,4,5]; track star) {
                            <svg xmlns="http://www.w3.org/2000/svg" class="w-3 h-3"
                                 [class.text-amber-400]="star <= supplier.rating"
                                 [class.text-gray-200]="star > supplier.rating"
                                 viewBox="0 0 20 20" fill="currentColor">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          }
                        </div>
                      </div>
                      <!-- Items supplied tags -->
                      <div class="flex flex-wrap gap-1 mt-2">
                        @for (item of supplier.itemsSupplied; track item) {
                          <span class="px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-50 text-blue-600">
                            {{ item }}
                          </span>
                        }
                      </div>
                    </div>
                  </div>
                  <!-- Right side: status + phone -->
                  <div class="text-right flex-shrink-0">
                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium"
                      [class.bg-emerald-100]="supplier.status === 'Active'"
                      [class.text-emerald-700]="supplier.status === 'Active'"
                      [class.animate-blink]="supplier.status === 'Active'"
                      [class.bg-gray-100]="supplier.status === 'Inactive'"
                      [class.text-gray-500]="supplier.status === 'Inactive'">
                      @if (supplier.status === 'Active') {
                        <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      }
                      {{ supplier.status }}
                    </span>
                    <p class="text-xs text-gray-400 mt-1">{{ supplier.phone }}</p>
                    <p class="text-[10px] text-gray-300 mt-0.5">Added {{ supplier.addedDate }}</p>
                  </div>
                </div>
              </div>
            } @empty {
              <div class="px-6 py-10 text-center text-gray-400 text-sm">
                No suppliers found.
              </div>
            }
          </div>
        </div>
      </div>

    </div>

    <!-- Toast notification -->
    @if (toastVisible()) {
      <div class="fixed top-6 left-1/2 -translate-x-1/2 z-[9999] animate-slide-down">
        <div class="flex items-start gap-3 px-6 py-4 bg-white rounded-2xl shadow-2xl border border-emerald-200 min-w-[380px] max-w-lg">
          <div class="flex-shrink-0 w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-bold text-gray-900">{{ toastTitle() }}</p>
            <p class="text-xs text-gray-500 mt-1">{{ toastMessage() }}</p>
          </div>
          <button (click)="dismissToast()" class="flex-shrink-0 p-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    }
  `,
  styles: [`
    @keyframes slide-down {
      from { opacity: 0; transform: translate(-50%, -30px); }
      to   { opacity: 1; transform: translate(-50%, 0); }
    }
    .animate-slide-down {
      animation: slide-down 0.35s ease-out;
    }
    @keyframes blink {
      0%, 100% { opacity: 1; }
      50%      { opacity: 0.3; }
    }
    .animate-blink {
      animation: blink 1.5s ease-in-out infinite;
    }
  `],
})
export class Management {
  readonly inventoryService = inject(InventoryService);

  // ── All categories (from existing items + standard list) ──
  readonly allCategories = computed(() => {
    const fromItems = this.inventoryService.categories();
    const standard = ['Electronics', 'Furniture', 'Tools', 'Stationery', 'Food', 'Clothing', 'Other'];
    return [...new Set([...fromItems, ...standard])].sort();
  });

  // ── Active suppliers only (for the dropdown) ──
  readonly activeSuppliers = computed(() =>
    this.inventoryService.suppliers().filter(s => s.status === 'Active')
  );

  // ── Search for supplier directory ──
  readonly searchQuery = signal('');
  readonly filteredSuppliers = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    const all = this.inventoryService.suppliers();
    if (!q) return all;
    return all.filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.contactPerson.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q) ||
      s.itemsSupplied.some(i => i.toLowerCase().includes(q))
    );
  });

  // ── Form fields ──
  readonly formSupplier = signal('');
  readonly formCategory = signal('');
  readonly formItemName = signal('');
  readonly formQuantity = signal<number | null>(null);
  readonly formReorderLevel = signal<number | null>(null);
  readonly formUnitPrice = signal<number | null>(null);
  readonly formBinLocation = signal('');

  // ── Selected supplier object ──
  readonly selectedSupplier = computed<Supplier | null>(() => {
    const id = this.formSupplier();
    if (!id) return null;
    return this.inventoryService.suppliers().find(s => s.id === id) ?? null;
  });

  // ── Preview computeds ──
  readonly previewTotal = computed(() => {
    const qty = this.formQuantity() ?? 0;
    const price = this.formUnitPrice() ?? 0;
    return (qty * price).toFixed(2);
  });

  readonly previewStatus = computed(() => {
    const qty = this.formQuantity() ?? 0;
    const min = this.formReorderLevel() ?? 0;
    if (qty === 0) return 'Out of Stock';
    if (qty <= min) return 'Low Stock';
    return 'In Stock';
  });

  readonly isFormValid = computed(() =>
    this.formItemName().trim().length > 0 &&
    this.formCategory().length > 0 &&
    (this.formQuantity() ?? 0) >= 0 &&
    (this.formReorderLevel() ?? -1) >= 0 &&
    (this.formUnitPrice() ?? 0) > 0 &&
    this.formBinLocation().trim().length > 0
  );

  // ── Toast ──
  readonly toastVisible = signal(false);
  readonly toastTitle = signal('');
  readonly toastMessage = signal('');
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  // ── When supplier changes, auto-fill category ──
  onSupplierChange(supplierId: string) {
    this.formSupplier.set(supplierId);
    if (supplierId) {
      const sup = this.inventoryService.suppliers().find(s => s.id === supplierId);
      if (sup) {
        this.formCategory.set(sup.category);
      }
    }
  }

  // ── Add item to inventory ──
  addItem() {
    if (!this.isFormValid()) return;

    const newItem = this.inventoryService.addItem({
      name: this.formItemName().trim(),
      category: this.formCategory(),
      quantity: Math.max(0, Math.round(this.formQuantity() ?? 0)),
      reorderLevel: Math.max(0, Math.round(this.formReorderLevel() ?? 0)),
      unitPrice: +(this.formUnitPrice() ?? 0),
      binLocation: this.formBinLocation().trim().toUpperCase(),
    });

    this.showToast(
      'Item Added to Inventory!',
      `${newItem.name} (${newItem.id}) — ${newItem.quantity} units at $${newItem.unitPrice.toFixed(2)} in bin ${newItem.binLocation}`
    );
    this.resetForm();
  }

  resetForm() {
    this.formSupplier.set('');
    this.formCategory.set('');
    this.formItemName.set('');
    this.formQuantity.set(null);
    this.formReorderLevel.set(null);
    this.formUnitPrice.set(null);
    this.formBinLocation.set('');
  }

  showToast(title: string, message: string) {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTitle.set(title);
    this.toastMessage.set(message);
    this.toastVisible.set(true);
    this.toastTimer = setTimeout(() => this.dismissToast(), 4000);
  }

  dismissToast() {
    this.toastVisible.set(false);
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }
  }
}
