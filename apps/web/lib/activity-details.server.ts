import { workerEnv } from "./cloudflare"
import {
  activityDetailsSchema,
  type ActivityDetailsSnapshot,
} from "./activity-details"
import { getActivityStorage } from "./activity-r2"

export async function getActivityDetails(): Promise<ActivityDetailsSnapshot | null> {
  try {
    const bucket = workerEnv()?.ACTIVITY
    if (bucket) {
      const object = await bucket.get("activity/details.json")
      return object ? activityDetailsSchema.parse(await object.json()) : null
    }

    const storage = getActivityStorage()
    if (!storage) return null

    const request = await storage.client.sign(storage.url)
    const response = await fetch(request, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) return null
    return activityDetailsSchema.parse(await response.json())
  } catch {
    return null
  }
}
