import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { getJobById, getJobs } from '@/api/jobharbor';
import type { JobPosting, JobQueryParams } from '@/types/job';

const defaultQuery: JobQueryParams = {
  q: '',
  location: '',
  source: '',
  tag: '',
  page: 1,
  limit: 20,
};

export const useJobsStore = defineStore('jobs', () => {
  const jobs = ref<JobPosting[]>([]);
  const selectedJob = ref<JobPosting | null>(null);

  const isListLoading = ref(false);
  const isDetailLoading = ref(false);

  const listError = ref<string | null>(null);
  const detailError = ref<string | null>(null);

  const query = ref<JobQueryParams>({ ...defaultQuery });

  const hasJobs = computed(() => jobs.value.length > 0);

  async function loadJobs(overrides: Partial<JobQueryParams> = {}): Promise<void> {
    isListLoading.value = true;
    listError.value = null;

    query.value = {
      ...query.value,
      ...overrides,
    };

    try {
      jobs.value = await getJobs(query.value);
    } catch (error) {
      listError.value = error instanceof Error ? error.message : 'Failed to load jobs.';
      jobs.value = [];
    } finally {
      isListLoading.value = false;
    }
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
  }

  return {
    jobs,
    selectedJob,
    isListLoading,
    isDetailLoading,
    listError,
    detailError,
    query,
    hasJobs,
    loadJobs,
    loadJobById,
    resetListState,
  };
});
