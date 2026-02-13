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
    vi.spyOn(api, 'getJobs').mockResolvedValue([sampleJob]);

    const store = useJobsStore();
    await store.loadJobs({ q: 'frontend' });

    expect(store.jobs).toHaveLength(1);
    expect(store.query.q).toBe('frontend');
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
});
