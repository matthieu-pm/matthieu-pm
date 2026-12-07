// Adapted from Carbon (e8c01ce0). Apache-2.0, see LICENSE.
export const ATOM_LOOKS = [
  "carbon",
  "pair",
  "elbow",
  "tripod",
  "tee",
  "compass",
  "spindle",
  "octa",
  "zigzag",
  "delta",
  "halo",
  "twin",
] as const
export type AtomLook = (typeof ATOM_LOOKS)[number]

export const ATOM_COLORS = {
  blue: "#286dff",
  teal: "#12b6a6",
  green: "#1abe70",
  yellow: "#e9ab18",
  orange: "#fb781b",
  red: "#fc344a",
  pink: "#e93b9e",
  violet: "#925cf4",
  gray: "#888888",
} as const
