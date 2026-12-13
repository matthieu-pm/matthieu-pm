// Only published pages belong here. Draft and archived skills stay private.
export const articles = {
  "designing-onboarding": {
    title: "Opening Carbon for the first time",
    description:
      "A case study in balancing a six-part animated tour with a quick path to the first task.",
  },
  "designing-design-workspace": {
    title: "Sharing a canvas with a coding agent",
    description:
      "How Carbon’s canvas lets a designer pick up where an agent left off, layer by layer.",
  },
  "designing-atoms": {
    title: "An assistant that remembers the brief",
    description:
      "Why Carbon’s Atoms keep review instructions separate from what they learn about a project.",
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
