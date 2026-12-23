export const needs = [
  { id: "remember", label: "Remember what people do" },
  { id: "accounts", label: "Let people sign in" },
  { id: "files", label: "Store photos or files" },
  { id: "payments", label: "Take payments" },
  { id: "email", label: "Send emails" },
  { id: "ai", label: "Use an AI model" },
  { id: "learn", label: "Show me how it’s used" },
] as const

export type NeedId = (typeof needs)[number]["id"]

type Piece = {
  name: string
  summary: string
  neededFor: "always" | readonly NeedId[]
  options: readonly { name: string; href: string; detail: string }[]
  carbon?: string
  prompt: string
}

export const pieces: readonly Piece[] = [
  {
    name: "Front end",
    summary: "The screens people see and use",
    neededFor: "always",
    options: [
      {
        name: "Next.js",
        href: "https://nextjs.org/",
        detail: "Pages and server code in one React project.",
      },
      {
        name: "TanStack Start",
        href: "https://tanstack.com/start",
        detail: "Also React, a good fit for apps with a lot of interaction.",
      },
      {
        name: "Astro",
        href: "https://astro.build/",
        detail: "Made for sites that are mostly content, like a blog or docs.",
      },
    ],
    carbon: "React and Vite for the app, Next.js for the website.",
    prompt:
      "Compare Next.js, TanStack Start and Astro for this project. Recommend one in plain words and tell me what would make you change your mind.",
  },
  {
    name: "Hosting",
    summary: "The computers that put your app online",
    neededFor: "always",
    options: [
      {
        name: "Vercel",
        href: "https://vercel.com/",
        detail: "Made by the team behind Next.js.",
      },
      {
        name: "Cloudflare Workers",
        href: "https://workers.cloudflare.com/",
        detail: "Runs your code close to visitors, in cities around the world.",
      },
      {
        name: "Netlify",
        href: "https://www.netlify.com/",
        detail: "Deploys sites and small server functions from a repository.",
      },
    ],
    carbon: "The website runs on Cloudflare, with Vercel as a fallback.",
    prompt:
      "Put this project online on a preview address first. List every account and setting I need to create myself, then wait for my OK before you publish the real one.",
  },
  {
    name: "Database",
    summary: "Where your app keeps what it knows",
    neededFor: ["remember", "accounts", "payments"],
    options: [
      {
        name: "Neon",
        href: "https://neon.com/",
        detail:
          "Postgres, a widely used database, with branches for trying changes safely.",
      },
      {
        name: "Supabase",
        href: "https://supabase.com/",
        detail: "Postgres with login, file storage and live updates around it.",
      },
      {
        name: "Convex",
        href: "https://www.convex.dev/",
        detail:
          "A database and server code in TypeScript. Screens update when data changes.",
      },
    ],
    carbon: "Postgres, in the cloud service I’m still building.",
    prompt:
      "List what this app has to remember, as a table I can read. Tell me who can see and change each thing. Don’t create the database until I’ve agreed to the list.",
  },
  {
    name: "Login",
    summary: "How your app knows who someone is",
    neededFor: ["accounts", "payments"],
    options: [
      {
        name: "Better Auth",
        href: "https://www.better-auth.com/",
        detail: "Open source. Accounts live in your own database.",
      },
      {
        name: "Clerk",
        href: "https://clerk.com/",
        detail: "A hosted service with ready-made sign-in screens.",
      },
      {
        name: "Supabase Auth",
        href: "https://supabase.com/auth",
        detail: "The simple choice if your database is already on Supabase.",
      },
    ],
    carbon: "Better Auth, in the same cloud service.",
    prompt:
      "Add sign-in with an existing library, never your own. Then create two test accounts and prove that one can’t read or change the other’s data.",
  },
  {
    name: "File storage",
    summary: "A place for photos, videos and documents",
    neededFor: ["files"],
    options: [
      {
        name: "Cloudflare R2",
        href: "https://www.cloudflare.com/products/r2/",
        detail: "File storage that works well next to Workers.",
      },
      {
        name: "Supabase Storage",
        href: "https://supabase.com/storage",
        detail: "File storage with access rules tied to your users.",
      },
      {
        name: "Amazon S3",
        href: "https://aws.amazon.com/s3/",
        detail: "The long-standing standard, with more to configure.",
      },
    ],
    prompt:
      "Add photo uploads. Limit the size and file types, keep private files private, and show me what happens when an upload fails.",
  },
  {
    name: "Payments",
    summary: "Checkout, subscriptions and refunds",
    neededFor: ["payments"],
    options: [
      {
        name: "Stripe",
        href: "https://stripe.com/",
        detail: "Handles most ways of paying, online and in person.",
      },
      {
        name: "Polar",
        href: "https://polar.sh/",
        detail:
          "Sells on your behalf as merchant of record, so it takes care of sales tax and VAT.",
      },
    ],
    carbon: "Polar, tested in its sandbox with pretend money.",
    prompt:
      "Set up payments in test mode only. Walk me through a successful payment, a declined card, a cancellation and a refund before we talk about real money.",
  },
  {
    name: "Email",
    summary: "Sign-in links, receipts and reminders",
    neededFor: ["email"],
    options: [
      {
        name: "Resend",
        href: "https://resend.com/",
        detail: "An email service for developers, to send and receive.",
      },
      {
        name: "Postmark",
        href: "https://postmarkapp.com/",
        detail: "Focused on getting receipts and sign-in emails delivered.",
      },
    ],
    prompt:
      "Send a welcome email when someone signs up. Show me the email first, and only send tests to my own address.",
  },
  {
    name: "AI model",
    summary: "Lets your own app write, read or answer",
    neededFor: ["ai"],
    options: [
      {
        name: "Claude API",
        href: "https://platform.claude.com/docs",
        detail: "Anthropic’s models, paid for by use.",
      },
      {
        name: "OpenAI API",
        href: "https://platform.openai.com/docs",
        detail: "OpenAI’s models, paid for by use.",
      },
      {
        name: "Gemini API",
        href: "https://ai.google.dev/",
        detail: "Google’s models, through the same kind of key.",
      },
    ],
    prompt:
      "Add this AI feature on the server so the key never reaches the browser. Set a spending limit, and show me what people see when the model is slow, wrong or unavailable.",
  },
  {
    name: "Analytics",
    summary: "What people do once they’re inside",
    neededFor: ["learn"],
    options: [
      {
        name: "PostHog",
        href: "https://posthog.com/",
        detail: "Product analytics and session replay.",
      },
      {
        name: "Plausible",
        href: "https://plausible.io/",
        detail: "Simple website numbers without cookies.",
      },
    ],
    carbon: "PostHog.",
    prompt:
      "I want to know whether people finish the main job. Suggest at most five events to track, and leave out anything personal.",
  },
]
