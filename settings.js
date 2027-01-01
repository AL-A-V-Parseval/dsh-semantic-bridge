import {createRequire} from 'node:module'
import {join} from 'node:path'

// A linked Desktop bundle has no node_modules of its own; use the Host's schema runtime.
const require = createRequire(process.versions.electron
  ? join(process.resourcesPath, 'app.asar', 'package.json')
  : import.meta.url)
const z = require('@deepseek-ai/schemastery')
const route = z.string().pattern(/^[^/\s]+\/\S+$/)

export const Config = z.object({
  fullMode: z.boolean().default(false).volatile(),
  targets: z.array(route).default([]).volatile(),
  translator: route.default('local/unsloth/Qwen4-35B-A3B-GGUF').volatile(),
})
