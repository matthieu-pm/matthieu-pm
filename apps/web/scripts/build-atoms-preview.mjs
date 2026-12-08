import process from "node:process"
import { buildCarbonPreview } from "./carbon-preview.mjs"

const carbonPath = process.argv[2]
if (!carbonPath) throw new Error("Pass the local Carbon repository path")

await buildCarbonPreview({
  carbonPath,
  revision: "903ae8e8361b63e1cb806c5fc31636a0b735d42e",
  entry: new URL("./atoms-preview/", import.meta.url),
  output: new URL("../public/writing/atoms-workspace/", import.meta.url),
})
