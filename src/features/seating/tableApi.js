import { apiSlice } from '../../services/apiSlice';

export const tablesApi = apiSlice.injectEndpoints({
  endpoints: (b) => ({
    getTables: b.query({
      query: (params = {}) => ({ url: '/tables', params }),
      providesTags: ['Table'],
    }),
    getTableById: b.query({
      query: (id) => `/tables/${id}`,
      providesTags: (r, e, id) => [{ type: 'Table', id }],
    }),
    getTableOrder: b.query({
      query: (id) => `/tables/${id}/order`,
      providesTags: ['Order'],
    }),
    createTable: b.mutation({
      query: (body) => ({ url: '/tables', method: 'POST', body }),
      invalidatesTags: ['Table'],
    }),
    updateTable: b.mutation({
      query: ({ id, ...body }) => ({ url: `/tables/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Table'],
    }),
    updateTableStatus: b.mutation({
      query: ({ id, status }) => ({
        url: `/tables/${id}/status`, method: 'PATCH', body: { status },
      }),
      invalidatesTags: ['Table'],
    }),
    saveLayout: b.mutation({
      query: (positions) => ({
        url: '/tables/save-layout', method: 'POST', body: { positions },
      }),
      invalidatesTags: ['Table'],
    }),
    deleteTable: b.mutation({
      query: (id) => ({ url: `/tables/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Table'],
    }),
  }),
});

export const {
  useGetTablesQuery,
  useGetTableByIdQuery,
  useGetTableOrderQuery,
  useCreateTableMutation,
  useUpdateTableMutation,
  useUpdateTableStatusMutation,
  useSaveLayoutMutation,
  useDeleteTableMutation,
} = tablesApi;