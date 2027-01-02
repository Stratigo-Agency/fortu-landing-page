<template>
  <section v-if="studies.length" class="bg-fortu-off-white py-16 md:py-24" aria-labelledby="case-study-row-title">
    <div class="mx-auto max-w-7xl px-4 md:px-16">
      <div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 mb-10">
        <h2 id="case-study-row-title" class="text-2xl md:text-3xl font-medium text-fortu-dark tracking-tight">{{ title }}</h2>
        <RouterLink to="/studi-kasus" class="inline-flex items-center gap-2 text-lg font-medium text-fortu-dark underline underline-offset-4">
          {{ copy.portfolioAllLink }}
        </RouterLink>
      </div>
      <ul class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10 list-none">
        <li v-for="s in studies" :key="s._id"><CaseStudyCard :study="s" /></li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useSectionCopy } from '@/composables/useSectionCopy'
import type { CaseStudyListItem } from '@/sanity/queries'
import CaseStudyCard from '@/components/CaseStudyCard.vue'

defineProps<{ title: string; studies: CaseStudyListItem[] }>()
const copy = useSectionCopy()
</script>
