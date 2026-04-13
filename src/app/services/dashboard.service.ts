import { Injectable } from '@angular/core';

// ──────────────────────────────────────────────
// Interfaces — shared between frontend & backend
// ──────────────────────────────────────────────

/** Single stat card data (top row of dashboard) */
export interface DashboardStat {
  label: string;
  value: string;
  icon: string;          // icon identifier used in the template
  trend?: string;        // e.g. "+5%" or "-2 items"
  trendDirection?: 'up' | 'down' | 'neutral';
}

/** One bar in the "Stock by Category" chart */
export interface CategoryStock {
  category: string;
  quantity: number;
}

/** One data point in the "Reorder Frequency" chart */
export interface ReorderFrequency {
  month: string;
  count: number;
}

// ──────────────────────────────────────────────
// Service
// TODO: Replace static data with HTTP calls to
//       Spring Boot REST endpoints, e.g.
//       GET /api/dashboard/stats
//       GET /api/dashboard/stock-by-category
//       GET /api/dashboard/reorder-frequency
// ──────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class DashboardService {

  /** GET /api/dashboard/stats */
  getStats(): DashboardStat[] {
    return [
      { label: 'Low Stock',        value: '12',       icon: 'low-stock',    trend: '-3 from last week',  trendDirection: 'down' },
      { label: 'Pending Reorders', value: '8',        icon: 'reorders',     trend: '+2 new',             trendDirection: 'up' },
      { label: 'Total Stock Value', value: '$48,250',  icon: 'stock-value',  trend: '+4.5%',              trendDirection: 'up' },
      { label: 'Categories',       value: '6',        icon: 'categories',   trend: 'No change',          trendDirection: 'neutral' },
    ];
  }

  /** GET /api/dashboard/stock-by-category */
  getStockByCategory(): CategoryStock[] {
    return [
      { category: 'Electronics', quantity: 320 },
      { category: 'Furniture',   quantity: 180 },
      { category: 'Clothing',    quantity: 240 },
      { category: 'Food',        quantity: 150 },
      { category: 'Tools',       quantity: 200 },
      { category: 'Stationery',  quantity: 90 },
    ];
  }

  /** GET /api/dashboard/reorder-frequency */
  getReorderFrequency(): ReorderFrequency[] {
    return [
      { month: 'Jan', count: 5 },
      { month: 'Feb', count: 8 },
      { month: 'Mar', count: 3 },
      { month: 'Apr', count: 12 },
      { month: 'May', count: 7 },
      { month: 'Jun', count: 10 },
    ];
  }
}
