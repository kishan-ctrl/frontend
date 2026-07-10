import { apiSlice } from '../../../services/apiSlice';
import { cacheMenus } from '../../../offline/db';

export const menusApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMenus: builder.query({
      query: (params = {}) => ({ url: '/menus', params }),
      providesTags: ['Menu'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.data) await cacheMenus(data.data);
        } catch {}
      },
    }),

    getMenuById: builder.query({
      query: (id) => `/menus/${id}`,
      providesTags: (result, error, id) => [{ type: 'Menu', id }],
    }),

    createMenu: builder.mutation({
      query: (body) => ({
        url:    '/menus',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Menu'],
    }),

    updateMenu: builder.mutation({
      query: ({ id, ...body }) => ({
        url:    `/menus/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Menu'],
    }),

    toggleMenu: builder.mutation({
      query: (id) => ({
        url:    `/menus/${id}/toggle`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Menu'],
    }),

    deleteMenu: builder.mutation({
      query: (id) => ({
        url:    `/menus/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Menu'],
    }),
  }),
});

export const {
  useGetMenusQuery,
  useGetMenuByIdQuery,
  useCreateMenuMutation,
  useUpdateMenuMutation,
  useToggleMenuMutation,
  useDeleteMenuMutation,
} = menusApi;