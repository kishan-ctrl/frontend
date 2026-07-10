import { apiSlice } from '../../services/apiSlice';

export const reportsApi = apiSlice.injectEndpoints({
  endpoints: (b) => ({
    getDashboardSummary: b.query({
      query: (params = {}) => ({ url: '/reports/dashboard', params }),
      providesTags: ['Report'],
    }),
    getRevenueChart: b.query({
      query: (params = {}) => ({ url: '/reports/revenue', params }),
      providesTags: ['Report'],
    }),
    getOrdersBreakdown: b.query({
      query: (params = {}) => ({ url: '/reports/orders', params }),
      providesTags: ['Report'],
    }),
    getTopItems: b.query({
      query: (params = {}) => ({ url: '/reports/top-items', params }),
      providesTags: ['Report'],
    }),
    getPaymentBreakdown: b.query({
      query: (params = {}) => ({ url: '/reports/payments', params }),
      providesTags: ['Report'],
    }),
    getBranchComparison: b.query({
      query: (params = {}) => ({ url: '/reports/branches', params }),
      providesTags: ['Report'],
    }),
    getStaffPerformance: b.query({
      query: (params = {}) => ({ url: '/reports/staff', params }),
      providesTags: ['Report'],
    }),
    getInventoryAnalytics: b.query({
      query: (params = {}) => ({ url: '/reports/inventory', params }),
      providesTags: ['Report'],
    }),
  }),
});

export const {
  useGetDashboardSummaryQuery,
  useGetRevenueChartQuery,
  useGetOrdersBreakdownQuery,
  useGetTopItemsQuery,
  useGetPaymentBreakdownQuery,
  useGetBranchComparisonQuery,
  useGetStaffPerformanceQuery,
  useGetInventoryAnalyticsQuery,
} = reportsApi;