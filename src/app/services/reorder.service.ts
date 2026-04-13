import { Injectable, signal, computed } from '@angular/core';

// ──────────────────────────────────────────────
// Interfaces
// ──────────────────────────────────────────────

export type ReorderStatus = 'Pending' | 'Approved' | 'Shipped' | 'Received';

export interface ReorderRequest {
  orderId: string;
  itemId: string;
  itemName: string;
  category: string;
  quantity: number;
  unitPrice: number;
  totalCost: number;
  binLocation: string;
  status: ReorderStatus;
  requestedDate: string;
  approvedDate: string | null;
  shippedDate: string | null;
  receivedDate: string | null;
  requestedBy: string;
}

// ──────────────────────────────────────────────
// Service
// TODO: Replace signal store with HTTP calls to
//       Spring Boot REST endpoints
//       GET    /api/reorders
//       POST   /api/reorders
//       PUT    /api/reorders/:id/approve
//       PUT    /api/reorders/:id/ship
//       PUT    /api/reorders/:id/receive
// ──────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class ReorderService {

  // ── Signal-based store (replaced by backend later) ──
  readonly orders = signal<ReorderRequest[]>([
    // Pre-populated sample data so the page isn't empty
    {
      orderId: 'RO-001',
      itemId: 'ITM-004',
      itemName: 'Standing Desk',
      category: 'Furniture',
      quantity: 10,
      unitPrice: 449.99,
      totalCost: 4499.90,
      binLocation: 'B2-S1',
      status: 'Approved',
      requestedDate: '2026-04-08',
      approvedDate: '2026-04-09',
      shippedDate: null,
      receivedDate: null,
      requestedBy: 'Admin',
    },
    {
      orderId: 'RO-002',
      itemId: 'ITM-008',
      itemName: 'Ballpoint Pens (50pk)',
      category: 'Stationery',
      quantity: 40,
      unitPrice: 14.99,
      totalCost: 599.60,
      binLocation: 'D1-S2',
      status: 'Shipped',
      requestedDate: '2026-04-06',
      approvedDate: '2026-04-07',
      shippedDate: '2026-04-09',
      receivedDate: null,
      requestedBy: 'Admin',
    },
    {
      orderId: 'RO-003',
      itemId: 'ITM-014',
      itemName: 'Canned Food (case)',
      category: 'Food',
      quantity: 80,
      unitPrice: 18.50,
      totalCost: 1480.00,
      binLocation: 'E1-S1',
      status: 'Received',
      requestedDate: '2026-04-02',
      approvedDate: '2026-04-03',
      shippedDate: '2026-04-05',
      receivedDate: '2026-04-08',
      requestedBy: 'Admin',
    },
  ]);

  private orderCounter = 3; // next order number

  // ── Computed summary stats ──
  readonly pendingCount = computed(() => this.orders().filter(o => o.status === 'Pending').length);
  readonly approvedCount = computed(() => this.orders().filter(o => o.status === 'Approved').length);
  readonly shippedCount = computed(() => this.orders().filter(o => o.status === 'Shipped').length);
  readonly receivedCount = computed(() => this.orders().filter(o => o.status === 'Received').length);
  readonly totalOrderValue = computed(() =>
    this.orders().reduce((sum, o) => sum + o.totalCost, 0)
  );

  /** POST /api/reorders — create a new reorder request */
  addOrder(itemId: string, itemName: string, category: string, quantity: number, unitPrice: number, binLocation: string): ReorderRequest {
    this.orderCounter++;
    const order: ReorderRequest = {
      orderId: `RO-${String(this.orderCounter).padStart(3, '0')}`,
      itemId,
      itemName,
      category,
      quantity,
      unitPrice,
      totalCost: quantity * unitPrice,
      binLocation,
      status: 'Pending',
      requestedDate: new Date().toISOString().slice(0, 10),
      approvedDate: null,
      shippedDate: null,
      receivedDate: null,
      requestedBy: 'Admin',
    };
    this.orders.update(list => [order, ...list]);
    return order;
  }

  /** PUT /api/reorders/:id/approve */
  approveOrder(orderId: string) {
    this.orders.update(list =>
      list.map(o => o.orderId === orderId
        ? { ...o, status: 'Approved' as ReorderStatus, approvedDate: new Date().toISOString().slice(0, 10) }
        : o
      )
    );
  }

  /** PUT /api/reorders/:id/ship */
  shipOrder(orderId: string) {
    this.orders.update(list =>
      list.map(o => o.orderId === orderId
        ? { ...o, status: 'Shipped' as ReorderStatus, shippedDate: new Date().toISOString().slice(0, 10) }
        : o
      )
    );
  }

  /** PUT /api/reorders/:id/receive */
  receiveOrder(orderId: string) {
    this.orders.update(list =>
      list.map(o => o.orderId === orderId
        ? { ...o, status: 'Received' as ReorderStatus, receivedDate: new Date().toISOString().slice(0, 10) }
        : o
      )
    );
  }
}
