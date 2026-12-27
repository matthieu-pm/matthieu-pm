import type { SVGProps } from "react"

export type ArrowUpRightOutline18Props = SVGProps<SVGSVGElement> & {
  strokeWidth?: number | string
}

export function ArrowUpRightOutline18({
  strokeWidth = 1.5,
  ...props
}: ArrowUpRightOutline18Props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={18}
      height={18}
      viewBox="0 0 18 18"
      {...props}
    >
      <line
        x1="14.25"
        y1="3.75"
        x2="3.75"
        y2="14.25"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
        data-color="color-2"
      ></line>
      <polyline
        points="8.24 3.75 14.25 3.75 14.25 9.76"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
      ></polyline>
    </svg>
  )
}
