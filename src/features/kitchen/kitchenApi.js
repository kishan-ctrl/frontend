import { apiSlice } from '../../services/apiSlice';

export const kitchenApi = apiSlice.injectEndpoints({
  endpoints: (b) => ({
    getKitchenOrders: b.query({
      query: (params = {}) => ({ url: '/kitchen', params }),
      providesTags: ['Order'],
    }),
    startPreparing: b.mutation({
      query: (id) => ({ url: `/kitchen/${id}/start`, method: 'PATCH' }),
      invalidatesTags: ['Order'],
    }),
    markAllReady: b.mutation({
      query: (id) => ({ url: `/kitchen/${id}/ready`, method: 'PATCH' }),
      invalidatesTags: ['Order'],
    }),
    updateKitchenItemStatus: b.mutation({
      query: ({ orderId, itemId, status }) => ({
        url:    `/kitchen/${orderId}/items/${itemId}/status`,
        method: 'PATCH',
        body:   { status },
      }),
      invalidatesTags: ['Order'],
    }),
    updateKitchenOrderStatus: b.mutation({
      query: ({ id, status }) => ({
        url:    `/kitchen/${id}/status`,
        method: 'PATCH',
        body:   { status },
      }),
      invalidatesTags: ['Order'],
    }),
  }),
});

export const {
  useGetKitchenOrdersQuery,
  useStartPreparingMutation,
  useMarkAllReadyMutation,
  useUpdateKitchenItemStatusMutation,
  useUpdateKitchenOrderStatusMutation,
} = kitchenApi;