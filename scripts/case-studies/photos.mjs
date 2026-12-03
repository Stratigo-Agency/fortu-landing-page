const PHOTO = /^Papan Karya(\d+)\.png$/

/** True only for the project photos ("Papan Karya<number>.png"); logos and .DS_Store are not photos. */
export const isPhoto = (filename) => PHOTO.test(filename)

/** Photos only, in numeric order (Papan Karya2 before Papan Karya10). */
export const sortPhotos = (filenames) =>
  filenames
    .filter(isPhoto)
    .sort((a, b) => Number(a.match(PHOTO)[1]) - Number(b.match(PHOTO)[1]))

/**
 * Puts the chosen hero photo first. The first photo is the card cover and the header photo on the
 * case-study page, so it must show the product installed at the client, not the technicians.
 * Throws if the chosen photo is missing, so a wrong number cannot pass silently.
 */
export const heroFirst = (photos, hero) => {
  if (!photos.includes(hero)) throw new Error(`Hero photo ${hero} is not among the client's photos`)
  return [hero, ...photos.filter((p) => p !== hero)]
}
