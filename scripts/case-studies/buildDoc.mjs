const image = (ref, alt) => ({ _type: 'image', asset: { _type: 'reference', _ref: ref }, alt })

const seoTitle = (name) => {
  const full = `Digital Signage ${name} | Fortu`
  return full.length <= 60 ? full : `${name} | Fortu`
}

/**
 * Builds the Sanity document for one client. Only facts the photos and the folder name support
 * are written; the story fields (background, challenge, solution, result) stay out on purpose.
 * coverRef / galleryRefs are Sanity image asset ids ("image-...").
 */
export function buildCaseStudyDoc(client, coverRef, galleryRefs) {
  const alt = client.alt ?? `Tim Fortu Digital saat instalasi di ${client.name}`
  return {
    _id: `caseStudy-${client.slug}`,
    _type: 'caseStudy',
    status: 'published',
    featured: client.featured ?? false,
    order: client.order,
    clientName: client.name,
    slug: { _type: 'slug', current: client.slug },
    ...(client.industry ? { industry: client.industry } : {}),
    ...(client.location ? { location: client.location } : {}),
    ...(client.productsUsed ? { productsUsed: client.productsUsed } : {}),
    projectType: client.projectType ?? 'Instalasi digital signage',
    headline: client.headline ?? `Instalasi digital signage di ${client.name}`,
    summary: client.summary ?? `Fortu Digital memasang digital signage di ${client.name}.`,
    coverImage: image(coverRef, alt),
    gallery: galleryRefs.map((ref, i) => ({ ...image(ref, alt), _key: `g${i + 1}` })),
    seoTitle: seoTitle(client.name),
    seoDescription: `Studi kasus instalasi digital signage di ${client.name}. Lihat solusi Fortu Digital.`,
  }
}
