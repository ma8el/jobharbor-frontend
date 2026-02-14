import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getJobById, getJobs } from '@/api/jobharbor';

const { getMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
}));

vi.mock('axios', async () => {
  const actual = await vi.importActual<typeof import('axios')>('axios');
  return {
    ...actual,
    default: {
      ...actual.default,
      create: vi.fn(() => ({ get: getMock })),
      isAxiosError: (error: unknown) =>
        Boolean(
          error &&
          typeof error === 'object' &&
          'isAxiosError' in error &&
          (error as { isAxiosError?: boolean }).isAxiosError,
        ),
    },
    create: vi.fn(() => ({ get: getMock })),
    isAxiosError: (error: unknown) =>
      Boolean(
        error &&
        typeof error === 'object' &&
        'isAxiosError' in error &&
        (error as { isAxiosError?: boolean }).isAxiosError,
      ),
  };
});

describe('jobharbor api client', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns jobs list', async () => {
    getMock.mockResolvedValueOnce({
      data: {
        items: [{ id: '1' }],
        total: 1,
        limit: 20,
        offset: 0,
        page: 1,
        pages: 1,
        has_next: false,
        has_prev: false,
      },
    });
    const data = await getJobs({ q: 'test', limit: 20, offset: 0 });

    expect(data.items).toHaveLength(1);
    expect(data.total).toBe(1);
    expect(getMock).toHaveBeenCalledWith('/jobs', {
      params: {
        q: 'test',
        location: undefined,
        source: undefined,
        tag: undefined,
        limit: 20,
        offset: 0,
      },
    });
  });

  it('returns job detail', async () => {
    getMock.mockResolvedValueOnce({ data: { id: '1' } });
    const data = await getJobById('1');

    expect(data.id).toBe('1');
  });

  it('encodes job id in detail request path', async () => {
    getMock.mockResolvedValueOnce({ data: { id: 'abc/123?x=y' } });
    await getJobById('abc/123?x=y');

    expect(getMock).toHaveBeenCalledWith('/jobs/abc%2F123%3Fx%3Dy');
  });

  it('maps axios errors', async () => {
    const err = {
      isAxiosError: true,
      response: {
        status: 404,
        data: { detail: 'Not found' },
      },
    };

    getMock.mockRejectedValue(err);
    await expect(getJobById('missing')).rejects.toMatchObject({
      message: 'Not found',
    });
  });
});
