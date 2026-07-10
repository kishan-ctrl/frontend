import { apiSlice } from '../../../services/apiSlice';
import { cacheMenuCategories } from '../../../offline/db';

export const categoriesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCategoryTree: builder.query({
      query: (params = {}) => ({ url: '/menu-categories/tree', params }),
      providesTags: ['Category'],
    }),

    getCategories: builder.query({
      query: (params = {}) => ({ url: '/menu-categories', params }),
      providesTags: ['Category'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.data?.categories) await cacheMenuCategories(data.data.categories);
        } catch {}
      },
    }),

    getCategoryById: builder.query({
      query: (id) => `/menu-categories/${id}`,
      providesTags: (result, error, id) => [{ type: 'Category', id }],
    }),

    createCategory: builder.mutation({
      query: (body) => ({
        url:    '/menu-categories',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Category'],
    }),

    updateCategory: builder.mutation({
      query: ({ id, ...body }) => ({
        url:    `/menu-categories/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Category'],
    }),

    deleteCategory: builder.mutation({
      query: (id) => ({
        url:    `/menu-categories/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Category'],
    }),

    reorderCategories: builder.mutation({
      query: (items) => ({
        url:    '/menu-categories/reorder',
        method: 'PATCH',
        body:   { items },
      }),
      invalidatesTags: ['Category'],
    }),
  }),
});

export const {
  useGetCategoryTreeQuery,
  useGetCategoriesQuery,
  useGetCategoryByIdQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useReorderCategoriesMutation,
} = categoriesApi;
