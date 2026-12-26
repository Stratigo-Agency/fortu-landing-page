import { computed } from 'vue'
import { useSanityQuery } from '@/composables/useSanityQuery'
import { SECTION_COPY_QUERY } from '@/sanity/queries'
import { SECTION_COPY_DEFAULTS, type SectionCopy, type SectionCopyKey } from '@/config/sectionCopy'

/** Section headings from Sanity, with the defaults filling any empty field. The request is shared by every section. */
export function useSectionCopy() {
  const { data: raw } = useSanityQuery<Partial<Record<SectionCopyKey, string | null>>>(SECTION_COPY_QUERY, { label: 'section copy' })

  const copy = computed<SectionCopy>(() => {
    const out = { ...SECTION_COPY_DEFAULTS } as SectionCopy
    for (const key of Object.keys(SECTION_COPY_DEFAULTS) as SectionCopyKey[]) {
      const v = raw.value?.[key]
      if (typeof v === 'string' && v.trim()) out[key] = v.trim()
    }
    return out
  })

  return copy
}
