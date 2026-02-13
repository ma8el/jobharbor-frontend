export interface JobPosting {
  id: string;
  source: string;
  title: string;
  company: string;
  location: string | null;
  url: string;
  tags: string[];
  posted_at: string | null;
  ingested_at: string;
}

export interface JobQueryParams {
  q?: string;
  location?: string;
  source?: string;
  tag?: string;
  limit?: number;
  offset?: number;
}

export interface PaginatedJobsResponse {
  items: JobPosting[];
  total: number;
  limit: number;
  offset: number;
  page: number;
  pages: number;
  has_next: boolean;
  has_prev: boolean;
}
