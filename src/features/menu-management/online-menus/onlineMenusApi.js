import { apiSlice } from '../../../services/apiSlice';

export const onlineMenusApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getOnlineMenus: builder.query({
      query: (params = {}) => ({ url: '/online-menus', params }),
      providesTags: ['OnlineMenu'],
    }),

    createOnlineMenu: builder.mutation({
      query: (body) => ({
        url:    '/online-menus',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['OnlineMenu'],
    }),

    updateOnlineMenu: builder.mutation({
      query: ({ id, ...body }) => ({
        url:    `/online-menus/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['OnlineMenu'],
    }),

    deleteOnlineMenu: builder.mutation({
      query: (id) => ({
        url:    `/online-menus/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['OnlineMenu'],
    }),

    regenerateQR: builder.mutation({
      query: (id) => ({
        url:    `/online-menus/${id}/qr`,
        method: 'PATCH',
      }),
      invalidatesTags: ['OnlineMenu'],
    }),
  }),
});

export const {
  useGetOnlineMenusQuery,
  useCreateOnlineMenuMutation,
  useUpdateOnlineMenuMutation,
  useDeleteOnlineMenuMutation,
  useRegenerateQRMutation,
} = onlineMenusApi;