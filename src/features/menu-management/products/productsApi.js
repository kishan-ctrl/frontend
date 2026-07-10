import { apiSlice } from '../../../services/apiSlice';
import { cacheProducts } from '../../../offline/db';

export const productsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query({
      query: (params = {}) => ({ url: '/products', params }),
      providesTags: ['MenuItem'],
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.data) await cacheProducts(data.data);
        } catch {}
      },
    }),

    getProductById: builder.query({
      query: (id) => `/products/${id}`,
      providesTags: (result, error, id) => [{ type: 'MenuItem', id }],
    }),

    createProduct: builder.mutation({
      query: (formData) => ({
        url:    '/products',
        method: 'POST',
        body:   formData,
      }),
      invalidatesTags: ['MenuItem'],
    }),

    updateProduct: builder.mutation({
      query: ({ id, ...body }) => ({
        url:    `/products/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['MenuItem'],
    }),

    toggleProduct: builder.mutation({
      query: (id) => ({
        url:    `/products/${id}/toggle`,
        method: 'PATCH',
      }),
      invalidatesTags: ['MenuItem'],
    }),

    deleteProduct: builder.mutation({
      query: (id) => ({
        url:    `/products/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['MenuItem'],
    }),

    deleteProductImage: builder.mutation({
      query: ({ id, imageId }) => ({
        url:    `/products/${id}/images/${imageId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['MenuItem'],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetProductByIdQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useToggleProductMutation,
  useDeleteProductMutation,
  useDeleteProductImageMutation,
} = productsApi;