import axios, { AxiosError } from 'axios';
import { API_BASE_URL } from '@/config';
import type { JobPosting, JobQueryParams, PaginatedJobsResponse } from '@/types/job';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10_000,
});

export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

function toApiError(error: unknown): ApiClientError {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ detail?: string }>;
    const status = axiosError.response?.status;
    const detail = axiosError.response?.data?.detail;

    if (detail) {
      return new ApiClientError(detail, status);
    }

    if (axiosError.code === 'ECONNABORTED') {
      return new ApiClientError('Request timed out. Please try again.', status);
    }

    if (!axiosError.response) {
      return new ApiClientError('Unable to reach Jobharbor API. Check your connection.', status);
    }

    return new ApiClientError(`Request failed with status ${status}.`, status);
  }

  return new ApiClientError('Unexpected API error.');
}

export async function getJobs(params: JobQueryParams = {}): Promise<PaginatedJobsResponse> {
  try {
    const response = await apiClient.get<PaginatedJobsResponse>('/jobs', {
      params: {
        q: params.q || undefined,
        location: params.location || undefined,
        source: params.source || undefined,
        tag: params.tag || undefined,
        limit: params.limit,
        offset: params.offset,
      },
    });
    return response.data;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function getJobById(id: string): Promise<JobPosting> {
  try {
    const response = await apiClient.get<JobPosting>(`/jobs/${encodeURIComponent(id)}`);
    return response.data;
  } catch (error) {
    throw toApiError(error);
  }
}
