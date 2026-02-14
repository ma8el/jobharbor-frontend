import { createRouter, createWebHistory } from 'vue-router';
import JobsListView from '@/views/JobsListView.vue';
import JobDetailView from '@/views/JobDetailView.vue';
import NotFoundView from '@/views/NotFoundView.vue';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/jobs' },
    { path: '/jobs', name: 'jobs-list', component: JobsListView },
    { path: '/jobs/:id', name: 'jobs-detail', component: JobDetailView, props: true },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView },
  ],
});
