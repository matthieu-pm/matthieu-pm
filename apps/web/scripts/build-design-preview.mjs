import process from "node:process"
import { buildCarbonPreview } from "./carbon-preview.mjs"

const carbonPath = process.argv[2]
if (!carbonPath) throw new Error("Pass the local Carbon repository path")

await buildCarbonPreview({
  carbonPath,
  revision: "50f2f7f7cbe2dbb0bc043bb6dcfd43cc040178bc",
  entry: new URL("./design-preview/", import.meta.url),
  output: new URL("../public/writing/design-workspace/", import.meta.url),
})
