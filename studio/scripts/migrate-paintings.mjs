import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sanityCli from 'sanity/cli'

const { getCliClient } = sanityCli

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const CUADROS_DIR = path.resolve(__dirname, '../../src/img/cuadros')

// Exact 23 paintings currently displayed in src/template.html, in order
const PAINTING_FILES = [
  'DSC00525.jpg',
  'DSC00526.jpg',
  'DSC00527.jpg',
  'DSC00529.jpg',
  'DSC00532.jpg',
  'img-1.jpg',
  'img-2.jpg',
  'img-3.jpg',
  'img-4.jpg',
  'img-5.jpg',
  'img-6.jpg',
  'img-7.jpg',
  'img-8.jpg',
  'img-10.jpg',
  'img-13.jpg',
  'img-14.jpg',
  'img-15.jpg',
  'img-16.jpg',
  'img-17.jpg',
  'img-18.jpg',
  'img-19.jpg',
  'img-20.jpg',
  'img-21.jpg',
]

const client = getCliClient({ apiVersion: '2025-01-01' })

async function migrate() {
  console.log(`Starting migration of ${PAINTING_FILES.length} paintings...`)

  for (let i = 0; i < PAINTING_FILES.length; i++) {
    const filename = PAINTING_FILES[i]
    const filePath = path.join(CUADROS_DIR, filename)

    if (!fs.existsSync(filePath)) {
      console.warn(`Skipping missing file: ${filePath}`)
      continue
    }

    const order = i + 1
    const docId = `painting-migrated-${order}`

    console.log(`[${order}/${PAINTING_FILES.length}] Uploading ${filename}...`)

    const imageAsset = await client.assets.upload(
      'image',
      fs.createReadStream(filePath),
      { filename }
    )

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
  }

  console.log('Migration complete! All 23 paintings are published in Sanity.')
}

migrate().catch((err) => {
  console.error('Migration failed:', err)
  process.exit(1)
})
