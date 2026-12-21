import fs from 'node:fs'
import path from 'node:path'
import sanityCli from 'sanity/cli'

const { getCliClient } = sanityCli

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp'])
const CONCURRENCY = 3

function parseArgs(argv) {
  const options = {
    dir: process.env.PAINTINGS_SOURCE_DIR || '',
    dryRun: false,
    confirmDestructive: false,
    pruneAssets: false,
  }

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--dir' && argv[i + 1]) {
      options.dir = argv[++i]
    } else if (arg === '--dry-run') {
      options.dryRun = true
    } else if (arg === '--confirm-destructive') {
      options.confirmDestructive = true
    } else if (arg === '--prune-assets') {
      options.pruneAssets = true
    } else {
      throw new Error(`Unknown argument: ${arg}`)
    }
  }

  return options
}

function printUsage() {
  console.error(
    [
      'Usage: npx sanity exec scripts/replace-paintings.mjs --with-user-token -- --dir <folder> [--dry-run | --confirm-destructive] [--prune-assets]',
      '',
      'WARNING: This replaces ALL painting documents in Sanity and resets metadata (title, technique, dimensions, price, sold).',
      'Pass --dry-run to preview, or --confirm-destructive to execute.',
      'Pass --prune-assets only if you also verify src/template.html og:image is not deleted.',
    ].join('\n')
  )
}

const client = getCliClient({ apiVersion: '2025-01-01' })

async function uploadOne(sourceDir, filename, index, total, batchId) {
  const order = index + 1
  const filePath = path.join(sourceDir, filename)
  console.log(`[${order}/${total}] Uploading ${filename}...`)

  const imageAsset = await client.assets.upload(
    'image',
    fs.createReadStream(filePath),
    { filename }
  )

  const docId = `painting-${batchId}-${order}`
  await client.createOrReplace({
    _id: docId,
    _type: 'painting',
    title: `Obra ${order}`,
    order,
    showOnHome: true,
    image: {
      _type: 'image',
      asset: {
        _type: 'reference',
        _ref: imageAsset._id,
      },
    },
  })
  console.log(`[${order}/${total}] Done: ${filename} (${docId})`)
  return docId
}

async function run() {
  const options = parseArgs(process.argv.slice(2))

  if (!options.dir) {
    printUsage()
    throw new Error('Missing required --dir <folder> (or PAINTINGS_SOURCE_DIR env var).')
  }

  const sourceDir = path.resolve(options.dir)
  if (!fs.existsSync(sourceDir)) {
    throw new Error(`Folder not found: ${sourceDir}`)
  }

  const files = fs
    .readdirSync(sourceDir)
    .filter((f) => IMAGE_EXTS.has(path.extname(f).toLowerCase()))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))

  if (files.length === 0) {
    throw new Error(`No supported images found in "${sourceDir}".`)
  }

  const existingIds = await client.fetch(`*[_type == "painting"]._id`)

  console.log(`Source folder: "${sourceDir}" (${files.length} images)`)
  console.log(`Existing painting documents in Sanity: ${existingIds.length}`)

  if (options.dryRun) {
    console.log('[DRY RUN] Would upload the following files and then delete existing painting docs:')
    files.forEach((f, i) => console.log(`  ${i + 1}. ${f}`))
    return
  }

  if (!options.confirmDestructive) {
    printUsage()
    throw new Error('Refusing to replace production paintings without --confirm-destructive.')
  }

  const batchId = Date.now()

  // Upload all replacement paintings first so a partial failure never leaves the live site empty
  let nextIndex = 0
  async function worker() {
    while (nextIndex < files.length) {
      const idx = nextIndex++
      await uploadOne(sourceDir, files[idx], idx, files.length, batchId)
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()))

  if (existingIds.length > 0) {
    console.log(`Deleting ${existingIds.length} previous painting documents...`)
    const tx = client.transaction()
    for (const id of existingIds) {
      tx.delete(id)
    }
    await tx.commit()
  }

  if (options.pruneAssets) {
    const unusedAssets = await client.fetch(
      `*[_type == "sanity.imageAsset" && count(*[references(^._id)]) == 0]._id`
    )
    if (unusedAssets.length > 0) {
      console.log(`Deleting ${unusedAssets.length} unused image assets...`)
      const tx = client.transaction()
      for (const id of unusedAssets) {
        tx.delete(id)
      }
      await tx.commit()
    }
  } else {
    console.log('Skipped pruning unused image assets (pass --prune-assets to delete them).')
  }

  console.log(`All ${files.length} paintings uploaded and published in Sanity!`)
}

run().catch((err) => {
  console.error('Replace failed:', err.message || err)
  process.exit(1)
})
