<template>
  <section class="page-section" aria-labelledby="job-detail-title">
    <RouterLink to="/jobs" class="back-link">Back to jobs</RouterLink>

    <p v-if="store.isDetailLoading" class="state loading" role="status">Loading job details...</p>

    <div v-else-if="store.detailError" class="state error" role="alert">
      <p>{{ store.detailError }}</p>
      <button type="button" class="button secondary" @click="onRetry">Try again</button>
    </div>

    <article v-else-if="store.selectedJob" class="detail-card">
      <header>
        <h2 id="job-detail-title">{{ store.selectedJob.title }}</h2>
        <p class="subtle">{{ store.selectedJob.company }}</p>
      </header>

      <dl class="detail-grid">
        <div>
          <dt>Location</dt>
          <dd>{{ store.selectedJob.location || 'Unknown' }}</dd>
        </div>
        <div>
          <dt>Source</dt>
          <dd>{{ store.selectedJob.source }}</dd>
        </div>
        <div>
          <dt>Posted</dt>
          <dd>{{ formatDate(store.selectedJob.posted_at) }}</dd>
        </div>
        <div>
          <dt>Ingested</dt>
          <dd>{{ formatDate(store.selectedJob.ingested_at) }}</dd>
        </div>
      </dl>

      <div class="tag-row">
        <span v-for="jobTag in store.selectedJob.tags" :key="jobTag" class="pill">
          {{ jobTag }}
        </span>
      </div>

      <a :href="store.selectedJob.url" target="_blank" rel="noreferrer" class="button primary">
        Open original listing
      </a>
    </article>

    <p v-else class="state empty">No job selected.</p>
  </section>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useJobsStore } from '@/stores/jobs';

const route = useRoute();
const store = useJobsStore();

const jobId = computed(() => String(route.params.id || ''));

function formatDate(value: string | null): string {
  if (!value) {
    return 'N/A';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

async function onRetry() {
  if (jobId.value) {
    await store.loadJobById(jobId.value);
  }
}

watch(
  jobId,
  async (nextJobId) => {
    if (nextJobId) {
      await store.loadJobById(nextJobId);
    }
  },
  { immediate: true },
);
</script>
