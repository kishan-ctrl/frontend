import { apiSlice } from '../../services/apiSlice';

export const branchesApi = apiSlice.injectEndpoints({
  endpoints: (b) => ({
    getBranches: b.query({
      query: (params = {}) => ({ url: '/branches', params }),
      providesTags: ['Branch'],
    }),
    createBranch: b.mutation({
      query: (body) => ({ url: '/branches', method: 'POST', body }),
      invalidatesTags: ['Branch'],
    }),
    updateBranch: b.mutation({
      query: ({ id, ...body }) => ({ url: `/branches/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Branch'],
    }),
    deleteBranch: b.mutation({
      query: (id) => ({ url: `/branches/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Branch'],
    }),
  }),
});

export const {
  useGetBranchesQuery,
  useCreateBranchMutation,
  useUpdateBranchMutation,
  useDeleteBranchMutation,
} = branchesApi;