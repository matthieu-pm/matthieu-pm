// Only published pages belong here. Draft and archived skills stay private.
export const articles = {
  "creating-a-product-with-ai": {
    title: "Creating a product with AI",
    description:
      "How I made Carbon, the prompts I used, and how to make something of your own.",
  },
  "designing-onboarding": {
    title: "Opening Carbon for the very first time",
    description:
      "Balancing a six-part animated tour with a quick path to your first task.",
  },
  "designing-design-workspace": {
    title: "Sharing a canvas with a coding agent",
    description:
      "Inside Carbon’s canvas, where designers and agents edit the same layers.",
  },
  "designing-atoms": {
    title: "An assistant that remembers the brief",
    description:
      "Designing and building Atoms, Carbon’s assistants for recurring work.",
  },
  "ux-writing": {
    title: "Write the interface",
    description:
      "Learn to write labels, buttons, and messages that help people use your product. Practice with ten short exercises.",
  },
  "ai-design-engineer": {
    title: "From Prompt to Product",
    description:
      "A hands-on introduction to prompting, building, and refining interfaces with AI.",
  },
  "ai-product-manager": {
    title: "The AI-Augmented Product Manager",
    description:
      "A practical guide for PMs using AI to sharpen discovery, decisions, and delivery.",
  },
} as const

export const publishedContent = [
  {
    id: "great-ui",
    kind: "skill" as const,
    title: "Great UI",
    description:
      "A design engineering skill combining interface polish and interaction craft, with examples and installation instructions.",
    path: "/skills/great-ui",
  },
  ...Object.entries(articles).map(([slug, article]) => ({
    id: slug,
    kind: "writing" as const,
    ...article,
    path: `/writing/${slug}`,
  })),
]
