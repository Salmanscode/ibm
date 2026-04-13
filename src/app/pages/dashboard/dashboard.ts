import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import {
  DashboardService,
  DashboardStat,
  CategoryStock,
  ReorderFrequency,
} from '../../services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Page heading -->
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-gray-900">Dashboard</h2>
      <p class="text-sm text-gray-400 mt-1">Overview of your inventory bin management system</p>
    </div>

    <!-- ───── Stat Cards Row ───── -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
      @for (stat of stats; track stat.label; let i = $index) {
        <div class="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
          <div class="flex items-center justify-between mb-3">
            <span class="text-sm font-medium text-gray-500">{{ stat.label }}</span>
            <div class="w-9 h-9 rounded-lg flex items-center justify-center"
              [class.bg-red-50]="i === 0"
              [class.bg-amber-50]="i === 1"
              [class.bg-emerald-50]="i === 2"
              [class.bg-violet-50]="i === 3"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"
                [class.text-red-500]="i === 0"
                [class.text-amber-500]="i === 1"
                [class.text-emerald-500]="i === 2"
                [class.text-violet-500]="i === 3"
              >
                @switch (stat.icon) {
                  @case ('low-stock') {
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                  }
                  @case ('reorders') {
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182M20.016 4.656v4.992" />
                  }
                  @case ('stock-value') {
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  }
                  @case ('categories') {
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 6h.008v.008H6V6z" />
                  }
                }
              </svg>
            </div>
          </div>
          <p class="text-3xl font-bold"
            [class.text-red-600]="i === 0"
            [class.text-amber-600]="i === 1"
            [class.text-emerald-600]="i === 2"
            [class.text-violet-600]="i === 3"
          >{{ stat.value }}</p>
          <p class="text-xs mt-2"
            [class.text-red-400]="stat.trendDirection === 'down'"
            [class.text-emerald-500]="stat.trendDirection === 'up'"
            [class.text-gray-400]="stat.trendDirection === 'neutral'"
          >{{ stat.trend }}</p>
        </div>
      }
    </div>

    <!-- ───── Charts Row ───── -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">

      <!-- Stock by Category Chart -->
      <!-- TODO: Replace with chart library (Chart.js / ngx-charts) when integrating
           Spring Boot backend — data from GET /api/dashboard/stock-by-category -->
      <div class="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
        <div class="mb-5">
          <h3 class="text-base font-semibold text-gray-900">Stock by Category</h3>
          <p class="text-xs text-gray-400 mt-0.5">Inventory distribution across categories</p>
        </div>
        <!-- Chart with Y-axis -->
        <div class="flex gap-2 h-64">
          <!-- Y axis labels -->
          <div class="flex flex-col justify-between text-right pr-2 py-1">
            @for (label of categoryYLabels(); track label) {
              <span class="text-[11px] text-gray-400">{{ label }}</span>
            }
          </div>
          <!-- Bars area -->
          <div class="flex-1 flex flex-col">
            <!-- Grid + bars container -->
            <div class="flex-1 relative border-l border-b border-gray-200">
              <!-- Horizontal grid lines -->
              <div class="absolute inset-0 flex flex-col justify-between pointer-events-none">
                @for (label of categoryYLabels(); track label) {
                  <div class="border-t border-gray-100 w-full"></div>
                }
              </div>
              <!-- Bars -->
              <div class="absolute inset-0 flex items-end gap-4 px-4 pb-0">
                @for (bar of categoryData; track bar.category; let i = $index) {
                  <div class="flex-1 flex justify-center">
                    <div
                      class="w-full max-w-10 rounded-t"
                      [class.bg-blue-500]="i === 0"
                      [class.bg-indigo-500]="i === 1"
                      [class.bg-cyan-500]="i === 2"
                      [class.bg-teal-500]="i === 3"
                      [class.bg-violet-500]="i === 4"
                      [class.bg-sky-400]="i === 5"
                      [style.height.%]="bar.quantity / maxCategoryQty() * 100"
                    ></div>
                  </div>
                }
              </div>
            </div>
            <!-- X axis labels -->
            <div class="flex gap-4 px-4 pt-2">
              @for (bar of categoryData; track bar.category) {
                <div class="flex-1 text-center">
                  <span class="text-[11px] text-gray-500">{{ bar.category }}</span>
                </div>
              }
            </div>
          </div>
        </div>
      </div>

      <!-- Reorder Frequency Chart -->
      <!-- TODO: Replace with chart library when integrating
           Spring Boot backend — data from GET /api/dashboard/reorder-frequency -->
      <div class="border border-gray-200 rounded-xl p-5 bg-white shadow-sm">
        <div class="mb-5">
          <h3 class="text-base font-semibold text-gray-900">Reorder Frequency</h3>
          <p class="text-xs text-gray-400 mt-0.5">Number of reorders placed each month</p>
        </div>
        <!-- Chart with Y-axis -->
        <div class="flex gap-2 h-64">
          <!-- Y axis labels -->
          <div class="flex flex-col justify-between text-right pr-2 py-1">
            @for (label of reorderYLabels(); track label) {
              <span class="text-[11px] text-gray-400">{{ label }}</span>
            }
          </div>
          <!-- Bars area -->
          <div class="flex-1 flex flex-col">
            <!-- Grid + bars container -->
            <div class="flex-1 relative border-l border-b border-gray-200">
              <!-- Horizontal grid lines -->
              <div class="absolute inset-0 flex flex-col justify-between pointer-events-none">
                @for (label of reorderYLabels(); track label) {
                  <div class="border-t border-gray-100 w-full"></div>
                }
              </div>
              <!-- Bars -->
              <div class="absolute inset-0 flex items-end gap-4 px-4 pb-0">
                @for (bar of reorderData; track bar.month; let i = $index) {
                  <div class="flex-1 flex justify-center">
                    <div
                      class="w-full max-w-10 rounded-t"
                      [class.bg-amber-400]="i % 3 === 0"
                      [class.bg-orange-400]="i % 3 === 1"
                      [class.bg-yellow-400]="i % 3 === 2"
                      [style.height.%]="bar.count / maxReorderCount() * 100"
                    ></div>
                  </div>
                }
              </div>
            </div>
            <!-- X axis labels -->
            <div class="flex gap-4 px-4 pt-2">
              @for (bar of reorderData; track bar.month) {
                <div class="flex-1 text-center">
                  <span class="text-[11px] text-gray-500">{{ bar.month }}</span>
                </div>
              }
            </div>
          </div>
        </div>
      </div>

    </div>
  `,
})
export class Dashboard {
  private readonly dashboardService = inject(DashboardService);

  // ── Data (static for now) ──
  // TODO: Convert to Observable / Signal once DashboardService uses HttpClient
  readonly stats: DashboardStat[] = this.dashboardService.getStats();
  readonly categoryData: CategoryStock[] = this.dashboardService.getStockByCategory();
  readonly reorderData: ReorderFrequency[] = this.dashboardService.getReorderFrequency();

  // ── Computed max values for bar height scaling ──
  readonly maxCategoryQty = computed(() =>
    Math.max(...this.categoryData.map((c) => c.quantity))
  );
  readonly maxReorderCount = computed(() =>
    Math.max(...this.reorderData.map((r) => r.count))
  );

  // ── Y-axis labels (5 evenly spaced values, top to bottom) ──
  readonly categoryYLabels = computed(() => {
    const max = this.maxCategoryQty();
    const step = Math.ceil(max / 4);
    return [step * 4, step * 3, step * 2, step, 0];
  });

  readonly reorderYLabels = computed(() => {
    const max = this.maxReorderCount();
    const step = Math.ceil(max / 4);
    return [step * 4, step * 3, step * 2, step, 0];
  });
}
