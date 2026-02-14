<template>
  <section class="page-section" aria-labelledby="jobs-title">
    <header class="page-header">
      <div>
        <h2 id="jobs-title">Jobs</h2>
        <p class="subtle">Browse available postings from Jobharbor.</p>
      </div>
      <button type="button" class="button secondary" @click="onRetry">Retry</button>
    </header>

    <form class="filters-grid" @submit.prevent="onSearch">
      <label>
        Search
        <input v-model="q" type="search" placeholder="Title or company" />
      </label>

      <label>
        Location
        <input v-model="location" type="text" placeholder="Berlin, Remote..." />
      </label>

      <label>
        Source
        <input v-model="source" type="text" placeholder="LinkedIn, Indeed..." />
      </label>

      <label>
        Tag
        <input v-model="tag" type="text" placeholder="python, remote..." />
      </label>

      <button type="submit" class="button primary">Search</button>
    </form>

    <p v-if="store.isListLoading" role="status" class="state loading">Loading jobs...</p>

    <div v-else-if="store.listError" class="state error" role="alert">
      <p>{{ store.listError }}</p>
      <button type="button" class="button secondary" @click="onRetry">Try again</button>
    </div>

    <p v-else-if="!store.hasJobs" class="state empty">No jobs found for the current filters.</p>

    <ul v-else class="jobs-list">
      <li v-for="job in store.jobs" :key="job.id" class="job-card">
        <RouterLink :to="`/jobs/${job.id}`" class="job-link">
          <h3>{{ job.title }}</h3>
          <p>{{ job.company }} · {{ job.location || 'Unknown location' }}</p>
          <p class="subtle">Source: {{ job.source }}</p>
          <div class="tag-row">
            <span v-for="jobTag in job.tags" :key="jobTag" class="pill">{{ jobTag }}</span>
          </div>
        </RouterLink>
      </li>
    </ul>

    <div v-if="store.totalPages > 1" class="pagination">
      <button
        type="button"
        class="button secondary"
        :disabled="!store.hasPrevPage || store.isListLoading"
        @click="onPrevPage"
      >
        Previous
      </button>
      <p class="pagination-meta">
        Page {{ store.currentPage }} of {{ store.totalPages }} · {{ store.totalItems }} total
      </p>
      <button
        type="button"
        class="button secondary"
        :disabled="!store.hasNextPage || store.isListLoading"
        @click="onNextPage"
      >
        Next
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useJobsStore } from '@/stores/jobs';

const store = useJobsStore();

const q = ref(store.query.q || '');
const location = ref(store.query.location || '');
const source = ref(store.query.source || '');
const tag = ref(store.query.tag || '');

async function onSearch() {
  await store.loadJobs({
    q: q.value,
    location: location.value,
    source: source.value,
    tag: tag.value,
    offset: 0,
  });
}

async function onRetry() {
  await store.loadJobs();
}

async function onNextPage() {
  await store.goNextPage();
}

async function onPrevPage() {
  await store.goPrevPage();
}

onMounted(async () => {
  if (!store.hasJobs && !store.isListLoading && !store.listError) {
    await store.loadJobs();
  }
});
</script>
