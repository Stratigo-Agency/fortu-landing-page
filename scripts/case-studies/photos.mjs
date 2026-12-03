const PHOTO = /^Papan Karya(\d+)\.png$/

/** True only for the project photos ("Papan Karya<number>.png"); logos and .DS_Store are not photos. */
export const isPhoto = (filename) => PHOTO.test(filename)

/** Photos only, in numeric order (Papan Karya2 before Papan Karya10). */
export const sortPhotos = (filenames) =>
  filenames
    .filter(isPhoto)
    .sort((a, b) => Number(a.match(PHOTO)[1]) - Number(b.match(PHOTO)[1]))
