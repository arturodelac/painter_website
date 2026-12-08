import { defineCliConfig } from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: 'kufu6mut',
    dataset: 'production',
  },
  studioHost: 'luz-rascon',
})
