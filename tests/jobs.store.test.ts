import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useJobsStore } from '@/stores/jobs';
import * as api from '@/api/jobharbor';

const sampleJob = {
  id: '744f7870-6fbb-49cf-9be2-d6f8133590de',
  source: 'LinkedIn',
  title: 'Frontend Engineer',
  company: 'Acme Corp',
  location: 'Remote',
  url: 'https://example.com/jobs/1',
  tags: ['vue', 'typescript'],
  posted_at: '2026-01-01T10:00:00Z',
  ingested_at: '2026-01-01T12:00:00Z',
};

describe('useJobsStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.restoreAllMocks();
  });

  it('loads list data and applies query', async () => {
    vi.spyOn(api, 'getJobs').mockResolvedValue({
      items: [sampleJob],
      total: 47,
      limit: 20,
      offset: 0,
      page: 1,
      pages: 3,
      has_next: true,
      has_prev: false,
    });

    const store = useJobsStore();
    await store.loadJobs({ q: 'frontend' });

    expect(store.jobs).toHaveLength(1);
    expect(store.query.q).toBe('frontend');
    expect(store.totalItems).toBe(47);
    expect(store.totalPages).toBe(3);
    expect(store.currentPage).toBe(1);
    expect(store.listError).toBeNull();
  });

  it('handles list failures', async () => {
    vi.spyOn(api, 'getJobs').mockRejectedValue(new Error('API down'));

    const store = useJobsStore();
    await store.loadJobs();

    expect(store.jobs).toEqual([]);
    expect(store.listError).toBe('API down');
  });

  it('loads job detail', async () => {
    vi.spyOn(api, 'getJobById').mockResolvedValue(sampleJob);

    const store = useJobsStore();
    await store.loadJobById(sampleJob.id);

    expect(store.selectedJob?.id).toBe(sampleJob.id);
    expect(store.detailError).toBeNull();
  });

  it('moves to next page using limit/offset', async () => {
    const getJobsMock = vi.spyOn(api, 'getJobs');
    getJobsMock
      .mockResolvedValueOnce({
        items: [sampleJob],
        total: 47,
        limit: 20,
        offset: 0,
        page: 1,
        pages: 3,
        has_next: true,
        has_prev: false,
      })
      .mockResolvedValueOnce({
        items: [sampleJob],
        total: 47,
        limit: 20,
        offset: 20,
        page: 2,
        pages: 3,
        has_next: true,
        has_prev: true,
      });

    const store = useJobsStore();
    await store.loadJobs();
    await store.goNextPage();

    expect(getJobsMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        limit: 20,
        offset: 20,
      }),
    );
    expect(store.currentPage).toBe(2);
  });

  it('ignores stale list responses that resolve out of order', async () => {
    const getJobsMock = vi.spyOn(api, 'getJobs');

    let resolveFirst: ((value: Awaited<ReturnType<typeof api.getJobs>>) => void) | undefined;
    let resolveSecond: ((value: Awaited<ReturnType<typeof api.getJobs>>) => void) | undefined;

    const firstResponse = new Promise<Awaited<ReturnType<typeof api.getJobs>>>((resolve) => {
      resolveFirst = resolve;
    });
    const secondResponse = new Promise<Awaited<ReturnType<typeof api.getJobs>>>((resolve) => {
      resolveSecond = resolve;
    });

    getJobsMock.mockReturnValueOnce(firstResponse).mockReturnValueOnce(secondResponse);

    const store = useJobsStore();
    const firstRequest = store.loadJobs({ q: 'old' });
    const secondRequest = store.loadJobs({ q: 'new' });

    resolveSecond?.({
      items: [{ ...sampleJob, id: 'new-id', title: 'Newest' }],
      total: 1,
      limit: 20,
      offset: 0,
      page: 1,
      pages: 1,
      has_next: false,
      has_prev: false,
    });
    await secondRequest;

    resolveFirst?.({
      items: [{ ...sampleJob, id: 'old-id', title: 'Older' }],
      total: 1,
      limit: 20,
      offset: 0,
      page: 1,
      pages: 1,
      has_next: false,
      has_prev: false,
    });
    await firstRequest;

    expect(store.jobs[0]?.id).toBe('new-id');
    expect(store.jobs[0]?.title).toBe('Newest');
    expect(store.query.q).toBe('new');
    expect(store.listError).toBeNull();
    expect(store.isListLoading).toBe(false);
  });
});
