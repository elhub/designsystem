import * as React from 'react'
import { sizeMap, type SvgProps } from './types'
export const IconTrash = React.forwardRef<SVGSVGElement, SvgProps>(({ size = 'small', title, ...props }, ref) => {
  return (
    <svg ref={ref} height={sizeMap[size]} width={sizeMap[size]} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 16 16" {...props}>
      <title>{title}</title>
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} clipPath="url(#IconTrash_svg__a)">
        <path d="M1.2 4.006h13.6M11.6 15.2H4.4a1.6 1.6 0 0 1-1.6-1.6V4h10.4v9.6a1.6 1.6 0 0 1-1.6 1.6M5.133 4v-.366a2.834 2.834 0 0 1 5.667 0V4M6.383 7.2V12M9.624 7.2V12" />
      </g>
      <defs>
        <clipPath id="IconTrash_svg__a">
          <path fill="currentColor" d="M0 0h16v16H0z" />
        </clipPath>
      </defs>
    </svg>
  )
})
IconTrash.displayName = 'IconTrash'
