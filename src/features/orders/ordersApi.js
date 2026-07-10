import { apiSlice } from '../../services/apiSlice';

export const ordersApi = apiSlice.injectEndpoints({
  endpoints: (b) => ({
    getOrders: b.query({
      query: (params = {}) => ({ url: '/orders', params }),
      providesTags: ['Order'],
    }),
    getOrderById: b.query({
      query: (id) => `/orders/${id}`,
      providesTags: (r, e, id) => [{ type: 'Order', id }],
    }),
    createOrder: b.mutation({
      query: (body) => ({ url: '/orders', method: 'POST', body }),
      invalidatesTags: ['Order'],
    }),
    updateOrderStatus: b.mutation({
      query: ({ id, ...body }) => ({ url: `/orders/${id}/status`, method: 'PATCH', body }),
      invalidatesTags: ['Order'],
    }),
    cancelOrder: b.mutation({
      query: ({ id, reason }) => ({ url: `/orders/${id}/cancel`, method: 'PATCH', body: { reason } }),
      invalidatesTags: ['Order'],
    }),
    holdOrder: b.mutation({
      query: ({ id, reason }) => ({ url: `/orders/${id}/hold`, method: 'PATCH', body: { reason } }),
      invalidatesTags: ['Order'],
    }),
    processPayment: b.mutation({
      query: (body) => ({ url: '/payments', method: 'POST', body }),
      invalidatesTags: ['Order','Payment'],
    }),
    syncOfflineOrders: b.mutation({
      query: (body) => ({ url: '/orders/sync-offline', method: 'POST', body }),
      invalidatesTags: ['Order'],
    }),
  }),
});

export const {
  useGetOrdersQuery, useGetOrderByIdQuery,
  useCreateOrderMutation, useUpdateOrderStatusMutation,
  useCancelOrderMutation, useHoldOrderMutation,
  useProcessPaymentMutation, useSyncOfflineOrdersMutation,
} = ordersApi;