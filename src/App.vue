<template>
  <div class="app-shell">
    <header class="app-header">
      <div class="container header-content">
        <h1 class="brand">Jobharbor</h1>
        <nav aria-label="Main navigation" class="main-nav">
          <RouterLink to="/jobs" class="nav-link">Jobs</RouterLink>
        </nav>
      </div>
    </header>

    <main class="container app-main">
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts"></script>
