import { Injectable, computed, signal } from '@angular/core';

// ──────────────────────────────────────────────
// Interfaces
// ──────────────────────────────────────────────

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  reorderLevel: number;
  unitPrice: number;
  totalValue: number;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
  binLocation: string;
  lastUpdated: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  category: string;
  itemsSupplied: string[];
  rating: number;
  status: 'Active' | 'Inactive';
  addedDate: string;
}

// ──────────────────────────────────────────────
// Service  (signal-based shared store)
// TODO: Replace static data with HTTP calls to
//       Spring Boot REST endpoints
//       GET  /api/inventory       POST /api/inventory
//       PUT  /api/inventory/:id   DELETE /api/inventory/:id
//       GET  /api/suppliers
// ──────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class InventoryService {

  // ── Inventory items (shared signal store) ──
  readonly items = signal<InventoryItem[]>([
    { id: 'ITM-001', name: 'Wireless Mouse',        category: 'Electronics', quantity: 150,  reorderLevel: 30, unitPrice: 25.99,  totalValue: 3898.50, status: 'In Stock',     binLocation: 'A1-S1', lastUpdated: '2026-04-08' },
    { id: 'ITM-002', name: 'USB-C Hub',             category: 'Electronics', quantity: 8,    reorderLevel: 20, unitPrice: 45.00,  totalValue: 360.00,  status: 'Low Stock',    binLocation: 'A1-S2', lastUpdated: '2026-04-07' },
    { id: 'ITM-003', name: 'Ergonomic Chair',       category: 'Furniture',   quantity: 42,   reorderLevel: 10, unitPrice: 299.99, totalValue: 12599.58,status: 'In Stock',     binLocation: 'B1-S1', lastUpdated: '2026-04-09' },
    { id: 'ITM-004', name: 'Standing Desk',         category: 'Furniture',   quantity: 0,    reorderLevel: 5,  unitPrice: 449.99, totalValue: 0,       status: 'Out of Stock', binLocation: 'B2-S1', lastUpdated: '2026-04-05' },
    { id: 'ITM-005', name: 'Safety Goggles',        category: 'Tools',       quantity: 200,  reorderLevel: 50, unitPrice: 12.50,  totalValue: 2500.00, status: 'In Stock',     binLocation: 'C1-S1', lastUpdated: '2026-04-10' },
    { id: 'ITM-006', name: 'Work Gloves (L)',       category: 'Clothing',    quantity: 15,   reorderLevel: 25, unitPrice: 8.99,   totalValue: 134.85,  status: 'Low Stock',    binLocation: 'C1-S2', lastUpdated: '2026-04-06' },
    { id: 'ITM-007', name: 'Printer Paper A4',      category: 'Stationery',  quantity: 500,  reorderLevel: 100,unitPrice: 5.49,   totalValue: 2745.00, status: 'In Stock',     binLocation: 'D1-S1', lastUpdated: '2026-04-10' },
    { id: 'ITM-008', name: 'Ballpoint Pens (50pk)', category: 'Stationery',  quantity: 0,    reorderLevel: 20, unitPrice: 14.99,  totalValue: 0,       status: 'Out of Stock', binLocation: 'D1-S2', lastUpdated: '2026-04-03' },
    { id: 'ITM-009', name: 'LED Monitor 27"',       category: 'Electronics', quantity: 35,   reorderLevel: 10, unitPrice: 329.00, totalValue: 11515.00,status: 'In Stock',     binLocation: 'A2-S1', lastUpdated: '2026-04-09' },
    { id: 'ITM-010', name: 'Mechanical Keyboard',   category: 'Electronics', quantity: 5,    reorderLevel: 15, unitPrice: 89.99,  totalValue: 449.95,  status: 'Low Stock',    binLocation: 'A2-S2', lastUpdated: '2026-04-08' },
    { id: 'ITM-011', name: 'Power Drill',           category: 'Tools',       quantity: 28,   reorderLevel: 10, unitPrice: 79.99,  totalValue: 2239.72, status: 'In Stock',     binLocation: 'C2-S1', lastUpdated: '2026-04-07' },
    { id: 'ITM-012', name: 'First Aid Kit',         category: 'Tools',       quantity: 12,   reorderLevel: 15, unitPrice: 34.99,  totalValue: 419.88,  status: 'Low Stock',    binLocation: 'C2-S2', lastUpdated: '2026-04-04' },
    { id: 'ITM-013', name: 'Office Desk Lamp',      category: 'Furniture',   quantity: 60,   reorderLevel: 15, unitPrice: 42.00,  totalValue: 2520.00, status: 'In Stock',     binLocation: 'B1-S2', lastUpdated: '2026-04-10' },
    { id: 'ITM-014', name: 'Canned Food (case)',    category: 'Food',        quantity: 0,    reorderLevel: 40, unitPrice: 18.50,  totalValue: 0,       status: 'Out of Stock', binLocation: 'E1-S1', lastUpdated: '2026-04-01' },
    { id: 'ITM-015', name: 'Bottled Water (24pk)',  category: 'Food',        quantity: 90,   reorderLevel: 30, unitPrice: 6.99,   totalValue: 629.10,  status: 'In Stock',     binLocation: 'E1-S2', lastUpdated: '2026-04-09' },
    { id: 'ITM-016', name: 'Webcam HD 1080p',       category: 'Electronics', quantity: 22,   reorderLevel: 10, unitPrice: 59.99,  totalValue: 1319.78, status: 'In Stock',     binLocation: 'A3-S1', lastUpdated: '2026-04-08' },
  ]);

  private itemCounter = 16;

  // ── Supplier data (static, read-only for now) ──
  // TODO: Replace with GET /api/suppliers
  readonly suppliers = signal<Supplier[]>([
    {
      id: 'SUP-001', name: 'TechVision Inc.', contactPerson: 'Sarah Chen', email: 'sarah@techvision.com',
      phone: '+1 555-0101', category: 'Electronics', itemsSupplied: ['Monitors', 'Keyboards', 'Mice', 'Webcams'],
      rating: 5, status: 'Active', addedDate: '2026-01-15',
    },
    {
      id: 'SUP-002', name: 'OfficeWorld Ltd.', contactPerson: 'Mike Johnson', email: 'mike@officeworld.com',
      phone: '+1 555-0202', category: 'Furniture', itemsSupplied: ['Desks', 'Chairs', 'Lamps'],
      rating: 4, status: 'Active', addedDate: '2026-02-08',
    },
    {
      id: 'SUP-003', name: 'SafetyFirst Co.', contactPerson: 'Lisa Park', email: 'lisa@safetyfirst.com',
      phone: '+1 555-0303', category: 'Tools', itemsSupplied: ['Goggles', 'Gloves', 'Drills', 'First Aid'],
      rating: 4, status: 'Active', addedDate: '2026-02-20',
    },
    {
      id: 'SUP-004', name: 'PaperTrail Supplies', contactPerson: 'David Kim', email: 'david@papertrail.com',
      phone: '+1 555-0404', category: 'Stationery', itemsSupplied: ['Paper A4', 'Pens', 'Binders'],
      rating: 3, status: 'Active', addedDate: '2026-03-01',
    },
    {
      id: 'SUP-005', name: 'FreshStock Foods', contactPerson: 'Anna Rivera', email: 'anna@freshstock.com',
      phone: '+1 555-0505', category: 'Food', itemsSupplied: ['Canned Food', 'Bottled Water', 'Snacks'],
      rating: 4, status: 'Inactive', addedDate: '2026-01-28',
    },
    {
      id: 'SUP-006', name: 'WorkWear Pro', contactPerson: 'Tom Hayes', email: 'tom@workwearpro.com',
      phone: '+1 555-0606', category: 'Clothing', itemsSupplied: ['Gloves', 'Vests', 'Boots'],
      rating: 5, status: 'Active', addedDate: '2026-03-12',
    },
  ]);

  /** Computed: unique categories from current items */
  readonly categories = computed(() =>
    [...new Set(this.items().map(i => i.category))].sort()
  );

  /** Add a new inventory item to the store */
  addItem(data: {
    name: string;
    category: string;
    quantity: number;
    reorderLevel: number;
    unitPrice: number;
    binLocation: string;
  }): InventoryItem {
    this.itemCounter++;
    const totalValue = data.quantity * data.unitPrice;
    const status: InventoryItem['status'] =
      data.quantity === 0 ? 'Out of Stock'
        : data.quantity <= data.reorderLevel ? 'Low Stock'
        : 'In Stock';

    const newItem: InventoryItem = {
      id: `ITM-${String(this.itemCounter).padStart(3, '0')}`,
      name: data.name,
      category: data.category,
      quantity: data.quantity,
      reorderLevel: data.reorderLevel,
      unitPrice: data.unitPrice,
      totalValue,
      status,
      binLocation: data.binLocation,
      lastUpdated: new Date().toISOString().slice(0, 10),
    };

    // TODO: POST /api/inventory when backend is connected
    this.items.update(list => [...list, newItem]);
    return newItem;
  }

  /** @deprecated Use items() signal directly. Kept for backward compat. */
  getItems(): InventoryItem[] {
    return this.items();
  }

  /** @deprecated Use categories computed signal. Kept for backward compat. */
  getCategories(): string[] {
    return this.categories();
  }
}
