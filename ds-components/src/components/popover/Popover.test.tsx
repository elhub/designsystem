import { render, screen, waitFor } from '@testing-library/react'
import React from 'react'
import { describe, expect, it } from 'vitest'
import Popover from './Popover'

const renderPopover = (props: Partial<React.ComponentProps<typeof Popover>> = {}) => {
  const anchor = document.createElement('button')
  document.body.appendChild(anchor)

  render(
    <Popover anchorEl={anchor} open onClose={() => {}} {...props}>
      Content
    </Popover>
  )

  return screen.getByText('Content')
}

describe('Popover', () => {
  it('sets the placement attribute, the strategy and the arrow', async () => {
    const popover = renderPopover({ placement: 'top', strategy: 'fixed' })

    await waitFor(() => expect(popover.getAttribute('data-popper-placement')).toBe('top'))
    expect(popover.style.position).toBe('fixed')
    expect(popover.querySelector('[data-popper-arrow]')).not.toBeNull()
  })

  it('resolves an auto placement to a side', async () => {
    const popover = renderPopover({ placement: 'auto-start', arrow: false })

    await waitFor(() =>
      expect(popover.getAttribute('data-popper-placement')).toMatch(/^(top|bottom|left|right)-start$/)
    )
    expect(popover.querySelector('[data-popper-arrow]')).toBeNull()
  })
})
