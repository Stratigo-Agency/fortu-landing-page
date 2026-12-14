/**
 * One-off: create the 7 client case studies (photos + document) in Sanity.
 *
 *   cd studio-fortu
 *   npx sanity exec scripts/addCaseStudies.mjs --with-user-token -- --dataset staging --dry-run
 *   npx sanity exec scripts/addCaseStudies.mjs --with-user-token -- --dataset staging
 *   npx sanity exec scripts/addCaseStudies.mjs --with-user-token -- --dataset production
 *
 * Safe to re-run: documents use fixed ids (createOrReplace) and Sanity de-duplicates identical image files.
 * Photos are read from $PHOTOS_DIR (default ~/Downloads/FOTO TESTIMONI) and converted with macOS `sips`.
 */
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {getCliClient} from 'sanity/cli'
import {CLIENTS, NEW_CLIENTS} from '../../scripts/case-studies/clients.mjs'
import {heroFirst, sortPhotos} from '../../scripts/case-studies/photos.mjs'
import {buildCaseStudyDoc} from '../../scripts/case-studies/buildDoc.mjs'

const args = process.argv.slice(2)
const dataset = args[args.indexOf('--dataset') + 1]
const dryRun = args.includes('--dry-run')
// `--batch new` adds the six clients of 14 Dec 2026 (edited photos in JADI/); default is the first seven.
const batchNew = args.includes('--batch') && args[args.indexOf('--batch') + 1] === 'new'
if (!['staging', 'production'].includes(dataset)) {
  console.error('Pass --dataset staging or --dataset production')
  process.exit(1)
}

const photosDir = process.env.PHOTOS_DIR || path.join(os.homedir(), 'Downloads', 'FOTO TESTIMONI')
// getCliClient ignores a `dataset` option and uses the one in sanity.cli.ts (production), so set it explicitly
// and refuse to continue if the client still points somewhere else.
const client = getCliClient({apiVersion: '2024-01-01'}).withConfig({dataset})
if (client.config().dataset !== dataset) {
  console.error(`Client points at "${client.config().dataset}", expected "${dataset}". Nothing written.`)
  process.exit(1)
}

// Read check first: proves the token can reach this dataset before anything is written.
const existing = await client.fetch('count(*[_type == "caseStudy"])')
console.log(`[${dataset}] connected, ${existing} case studies today${dryRun ? ' (dry run)' : ''}`)

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'case-studies-'))
try {
  for (const c of batchNew ? NEW_CLIENTS : CLIENTS) {
    const dir = batchNew ? path.join(os.homedir(), 'Downloads', c.folder, 'JADI') : path.join(photosDir, c.folder)
    // The hero (installed product, not technicians) goes first: it is the cover and the header photo.
    const photos = heroFirst(c.files ?? sortPhotos(fs.readdirSync(dir)), c.hero)
    if (!photos.length) throw new Error(`No photos in ${dir}`)
    console.log(`${c.name}: ${photos.length} photos, cover ${photos[0]}`)
    if (dryRun) continue

    const refs = []
    for (const [i, file] of photos.entries()) {
      const out = path.join(tmp, `${c.slug}-${i + 1}.jpg`)
      execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '85', '-Z', '2000', path.join(dir, file), '--out', out], {stdio: 'ignore'})
      const asset = await client.assets.upload('image', fs.createReadStream(out), {filename: `${c.slug}-${i + 1}.jpg`})
      refs.push(asset._id)
    }
    // The gallery starts with the hero too: the case-study page takes its header photo from gallery[0].
    const doc = buildCaseStudyDoc(c, refs[0], refs)
    await client.createOrReplace(doc)
    console.log(`  wrote ${doc._id}`)
  }
} finally {
  fs.rmSync(tmp, {recursive: true, force: true})
}
