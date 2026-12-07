import { AwsClient } from "aws4fetch"

export function getActivityStorage(env = process.env) {
  const {
    ACTIVITY_R2_ENDPOINT: endpoint,
    ACTIVITY_R2_BUCKET: bucket,
    ACTIVITY_R2_ACCESS_KEY_ID: accessKeyId,
    ACTIVITY_R2_SECRET_ACCESS_KEY: secretAccessKey,
  } = env
  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey) return null

  const url = new URL(
    `/${encodeURIComponent(bucket)}/activity/details.json`,
    endpoint
  )
  const client = new AwsClient({
    accessKeyId,
    secretAccessKey,
    service: "s3",
    region: "auto",
  })

  return { url, client }
}
