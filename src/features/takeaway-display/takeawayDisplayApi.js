import { apiSlice } from '../../services/apiSlice';

export const takeawayDisplayApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({

    // Public — no auth (for display screen at /display/:branchId)
    getPublicDisplayOrders: builder.query({
      query: (branchId) => `/takeaway-display/public/${branchId}`,
      providesTags: ['TakeawayDisplay'],
    }),

    // Protected — uses JWT branch (for /takeaway-display route)
    getDisplayOrders: builder.query({
      query: (params = {}) => ({
        url:    '/takeaway-display',
        params,
      }),
      providesTags: ['TakeawayDisplay'],
    }),

    getDisplaySettings: builder.query({
      query: (branchId) => `/takeaway-display/public/${branchId}/settings`,
      providesTags: ['DisplaySettings'],
    }),

    updateDisplaySettings: builder.mutation({
      query: ({ branchId, ...body }) => ({
        url:    `/takeaway-display/${branchId}/settings`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['DisplaySettings'],
    }),

    startPreparing: builder.mutation({
      query: (orderId) => ({
        url:    `/takeaway-display/orders/${orderId}/start-preparing`,
        method: 'PATCH',
      }),
      invalidatesTags: ['TakeawayDisplay', 'Order'],
    }),

    markReady: builder.mutation({
      query: (orderId) => ({
        url:    `/takeaway-display/orders/${orderId}/ready`,
        method: 'PATCH',
      }),
      invalidatesTags: ['TakeawayDisplay', 'Order'],
    }),

    markCompleted: builder.mutation({
      query: (orderId) => ({
        url:    `/takeaway-display/orders/${orderId}/completed`,
        method: 'PATCH',
      }),
      invalidatesTags: ['TakeawayDisplay', 'Order'],
    }),
  }),
});

export const {
  useGetPublicDisplayOrdersQuery,
  useGetDisplayOrdersQuery,
  useGetDisplaySettingsQuery,
  useUpdateDisplaySettingsMutation,
  useStartPreparingMutation,
  useMarkReadyMutation,
  useMarkCompletedMutation,
} = takeawayDisplayApi;