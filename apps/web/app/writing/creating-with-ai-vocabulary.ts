export const vocabularies = [
  {
    id: "website",
    label: "Website",
    before: "The big part at the top should make people sign up.",
    after:
      "Make the hero shorter and give it one call to action. Below the mobile breakpoint, stack the image under the headline.",
    words: [
      ["Landing page", "A page made for one goal, like getting a sign-up."],
      ["Hero", "The large area at the top, before you scroll."],
      ["Call to action", "The main thing you want people to click. Also CTA."],
      ["Navigation bar", "The row of links that takes you around the site."],
      ["Responsive", "The layout adapts to phones, tablets and desktops."],
      ["Breakpoint", "The width where the layout changes."],
      ["Metadata", "The title and description shown in search and links."],
    ],
  },
  {
    id: "app",
    label: "App",
    before:
      "Show a little message when it saves, and it looks broken at first.",
    after:
      "Show a toast when it saves. Add an empty state for new accounts, and a loading state while the list arrives.",
    words: [
      ["Component", "A reusable piece of the interface, like a button."],
      ["State", "What something is doing now: loading, selected, failed."],
      ["Empty state", "What a screen shows before there’s anything in it."],
      ["Modal", "A window on top that you deal with before going back."],
      ["Toast", "A short message that appears, then goes away."],
      ["Validation", "Checking what someone typed before accepting it."],
      ["Edge case", "A rare situation that still has to work."],
    ],
  },
  {
    id: "game",
    label: "Game",
    before: "Jumping feels bad and I get hit when I shouldn’t.",
    after:
      "Add a small squash when the player lands. Make the enemy’s hitbox slightly smaller than its sprite.",
    words: [
      ["Core loop", "What the player does again and again."],
      ["Mechanic", "A rule or action the game is built on, like jumping."],
      ["Sprite", "A 2D image used for a character or an object."],
      ["Hitbox", "The invisible shape that decides what counts as a hit."],
      ["Spawn", "When and where a player, enemy or item appears."],
      ["HUD", "Information on top of the game, like health or score."],
      ["Game feel", "How good it is to control, often called juice."],
    ],
  },
  {
    id: "design",
    label: "Look and motion",
    before: "It’s cramped, and the cards should come in more smoothly.",
    after:
      "Add padding inside the cards. Stagger them in 40 milliseconds apart, with an ease-out.",
    words: [
      ["Hierarchy", "What you notice first, second and third."],
      ["Padding", "The space inside a box, around its content."],
      ["Gap", "The space between one item and the next."],
      ["Corner radius", "How rounded the corners are."],
      ["Contrast", "How clearly something stands out from what’s behind it."],
      ["Easing", "How a movement speeds up and slows down."],
      ["Stagger", "Starting items one after another, not all at once."],
    ],
  },
] as const
