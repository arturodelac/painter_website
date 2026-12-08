import fs from 'node:fs'
import path from 'node:path'
import sanityCli from 'sanity/cli'

const { getCliClient } = sanityCli

const SOURCE_DIR = '/mnt/c/Users/artur/Documents/Cuadros Mama/Untitled Export'
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp'])
const CONCURRENCY = 3

const client = getCliClient({ apiVersion: '2025-01-01' })

async function clearExistingPaintings() {
  const existingIds = await client.fetch(`*[_type == "painting"]._id`)
  if (existingIds.length > 0) {
    console.log(`Deleting ${existingIds.length} existing painting documents...`)
    const tx = client.transaction()
    for (const id of existingIds) {
      tx.delete(id)
    }
    await tx.commit()
  }

  // Clean up unreferenced old image assets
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
}

async function uploadOne(filename, index, total) {
  const order = index + 1
  const filePath = path.join(SOURCE_DIR, filename)
  console.log(`[${order}/${total}] Uploading ${filename}...`)

  const imageAsset = await client.assets.upload(
    'image',
    fs.createReadStream(filePath),
    { filename }
  )

  await client.createOrReplace({
    _id: `painting-${order}`,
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
  console.log(`[${order}/${total}] Done: ${filename}`)
}

async function run() {
  if (!fs.existsSync(SOURCE_DIR)) {
    throw new Error(`Folder not found: ${SOURCE_DIR}`)
  }

  const files = fs
    .readdirSync(SOURCE_DIR)
    .filter((f) => IMAGE_EXTS.has(path.extname(f).toLowerCase()))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))

  console.log(`Found ${files.length} images in "${SOURCE_DIR}".`)

  await clearExistingPaintings()

  let nextIndex = 0
  async function worker() {
    while (nextIndex < files.length) {
      const idx = nextIndex++
      await uploadOne(files[idx], idx, files.length)
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()))

  console.log(`All ${files.length} paintings uploaded and published in Sanity!`)
}

run().catch((err) => {
  console.error('Replace failed:', err)
  process.exit(1)
})
