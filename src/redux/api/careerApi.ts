import { baseApi } from './baseApi';

export const careerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCareers: builder.query({
      query: () => '/careers',
      providesTags: ['Career'],
    }),
  }),
});

export const { useGetCareersQuery } = careerApi;
