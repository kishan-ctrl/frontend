import { apiSlice } from '../../../services/apiSlice';

export const optionsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMenuOptions: builder.query({
      query: (params = {}) => ({ url: '/menu-options', params }),
      providesTags: ['MenuOption'],
    }),

    getMenuOptionById: builder.query({
      query: (id) => `/menu-options/${id}`,
      providesTags: (result, error, id) => [{ type: 'MenuOption', id }],
    }),

    createMenuOption: builder.mutation({
      query: (body) => ({
        url:    '/menu-options',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['MenuOption'],
    }),

    updateMenuOption: builder.mutation({
      query: ({ id, ...body }) => ({
        url:    `/menu-options/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['MenuOption'],
    }),

    deleteMenuOption: builder.mutation({
      query: (id) => ({
        url:    `/menu-options/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['MenuOption'],
    }),
  }),
});

export const {
  useGetMenuOptionsQuery,
  useGetMenuOptionByIdQuery,
  useCreateMenuOptionMutation,
  useUpdateMenuOptionMutation,
  useDeleteMenuOptionMutation,
} = optionsApi;