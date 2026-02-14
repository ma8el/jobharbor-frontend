import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { getJobById, getJobs } from '@/api/jobharbor';
import type { JobPosting, JobQueryParams, PaginatedJobsResponse } from '@/types/job';

const defaultQuery: JobQueryParams = {
  q: '',
  location: '',
  source: '',
  tag: '',
  limit: 20,
  offset: 0,
};

const defaultPagination: PaginatedJobsResponse = {
  items: [],
  total: 0,
  limit: 20,
  offset: 0,
  page: 1,
  pages: 1,
  has_next: false,
  has_prev: false,
};

export const useJobsStore = defineStore('jobs', () => {
  const jobs = ref<JobPosting[]>([]);
  const selectedJob = ref<JobPosting | null>(null);
  const pagination = ref<PaginatedJobsResponse>({ ...defaultPagination });
  let activeListRequestId = 0;

  const isListLoading = ref(false);
  const isDetailLoading = ref(false);

  const listError = ref<string | null>(null);
  const detailError = ref<string | null>(null);

  const query = ref<JobQueryParams>({ ...defaultQuery });

  const hasJobs = computed(() => jobs.value.length > 0);
  const currentPage = computed(() => pagination.value.page);
  const totalPages = computed(() => pagination.value.pages);
  const totalItems = computed(() => pagination.value.total);
  const hasNextPage = computed(() => pagination.value.has_next);
  const hasPrevPage = computed(() => pagination.value.has_prev);

  async function loadJobs(overrides: Partial<JobQueryParams> = {}): Promise<void> {
    const requestId = ++activeListRequestId;
    isListLoading.value = true;
    listError.value = null;

    const nextQuery = {
      ...query.value,
      ...overrides,
    };
    query.value = nextQuery;

    try {
      const response = await getJobs(nextQuery);
      if (requestId !== activeListRequestId) {
        return;
      }

      jobs.value = response.items;
      pagination.value = response;
    } catch (error) {
      if (requestId !== activeListRequestId) {
        return;
      }

      listError.value = error instanceof Error ? error.message : 'Failed to load jobs.';
      jobs.value = [];
      pagination.value = { ...defaultPagination };
    } finally {
      if (requestId === activeListRequestId) {
        isListLoading.value = false;
      }
    }
  }

  async function goToPage(page: number): Promise<void> {
    const limit = query.value.limit || defaultQuery.limit || 20;
    const nextPage = Math.max(1, page);
    const offset = (nextPage - 1) * limit;

    await loadJobs({ offset, limit });
  }

  async function goNextPage(): Promise<void> {
    if (!hasNextPage.value) {
      return;
    }
    await goToPage(currentPage.value + 1);
  }

  async function goPrevPage(): Promise<void> {
    if (!hasPrevPage.value) {
      return;
    }
    await goToPage(currentPage.value - 1);
  }

  async function loadJobById(id: string): Promise<void> {
    isDetailLoading.value = true;
    detailError.value = null;
    selectedJob.value = null;

    try {
      selectedJob.value = await getJobById(id);
    } catch (error) {
      detailError.value = error instanceof Error ? error.message : 'Failed to load job.';
    } finally {
      isDetailLoading.value = false;
    }
  }

  function resetListState(): void {
    jobs.value = [];
    listError.value = null;
    isListLoading.value = false;
    query.value = { ...defaultQuery };
    pagination.value = { ...defaultPagination };
  }

  return {
    jobs,
    pagination,
    selectedJob,
    isListLoading,
    isDetailLoading,
    listError,
    detailError,
    query,
    hasJobs,
    currentPage,
    totalPages,
    totalItems,
    hasNextPage,
    hasPrevPage,
    loadJobs,
    goToPage,
    goNextPage,
    goPrevPage,
    loadJobById,
    resetListState,
  };
});
