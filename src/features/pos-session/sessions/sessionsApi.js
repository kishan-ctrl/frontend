import { apiSlice } from '../../../services/apiSlice';

export const sessionsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCurrentSession: builder.query({
      query: () => '/pos-sessions/current',
      providesTags: ['Session'],
    }),

    getSessions: builder.query({
      query: (params = {}) => ({ url: '/pos-sessions', params }),
      providesTags: ['Session'],
    }),

    getSessionById: builder.query({
      query: (id) => `/pos-sessions/${id}`,
      providesTags: (r, e, id) => [{ type: 'Session', id }],
    }),

    openSession: builder.mutation({
      query: (body) => ({
        url:    '/pos-sessions/open',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Session'],
    }),

    closeSession: builder.mutation({
      query: ({ id, ...body }) => ({
        url:    `/pos-sessions/${id}/close`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Session'],
    }),

    addCashMovement: builder.mutation({
      query: ({ sessionId, ...body }) => ({
        url:    `/pos-sessions/${sessionId}/cash-movement`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Session', 'CashMovement'],
    }),

    getCashMovements: builder.query({
      query: (sessionId) => `/pos-sessions/${sessionId}/cash-movements`,
      providesTags: ['CashMovement'],
    }),
  }),
});

export const {
  useGetCurrentSessionQuery,
  useGetSessionsQuery,
  useGetSessionByIdQuery,
  useOpenSessionMutation,
  useCloseSessionMutation,
  useAddCashMovementMutation,
  useGetCashMovementsQuery,
} = sessionsApi;