import { apiSlice } from '../../../services/apiSlice';

export const registersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getRegisters: builder.query({
      query: (params = {}) => ({ url: '/registers', params }),
      providesTags: ['Register'],
    }),
    createRegister: builder.mutation({
      query: (body) => ({ url: '/registers', method: 'POST', body }),
      invalidatesTags: ['Register'],
    }),
    updateRegister: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/registers/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Register'],
    }),
    deleteRegister: builder.mutation({
      query: (id) => ({ url: `/registers/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Register'],
    }),
  }),
});

export const {
  useGetRegistersQuery,
  useCreateRegisterMutation,
  useUpdateRegisterMutation,
  useDeleteRegisterMutation,
} = registersApi;