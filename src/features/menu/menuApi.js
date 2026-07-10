import { apiSlice }   from '../../services/apiSlice';
import { cacheMenuItems, cacheCategories } from '../../offline/db';

export const menuApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({

    getMenuItems: builder.query({
      query: (params = {}) => ({ url: '/menu', params }),
      providesTags: ['MenuItem'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.data) await cacheMenuItems(data.data);
        } catch {}
      },
    }),

    // ← This is what ProductGrid uses
    getCategories: builder.query({
      query: (params = {}) => ({ url: '/categories', params }),
      providesTags: ['Category'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.data?.categories) await cacheCategories(data.data.categories);
        } catch {}
      },
    }),

    createMenuItem: builder.mutation({
      query: (body) => ({ url: '/menu', method: 'POST', body }),
      invalidatesTags: ['MenuItem'],
    }),
    updateMenuItem: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/menu/${id}`, method: 'PUT', body }),
      invalidatesTags: ['MenuItem'],
    }),
    deleteMenuItem: builder.mutation({
      query: (id) => ({ url: `/menu/${id}`, method: 'DELETE' }),
      invalidatesTags: ['MenuItem'],
    }),
  }),
});

export const {
  useGetMenuItemsQuery,
  useGetCategoriesQuery,    
  useCreateMenuItemMutation,
  useUpdateMenuItemMutation,
  useDeleteMenuItemMutation,
} = menuApi;