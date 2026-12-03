import {
  Button,
  FlexEndDiv,
  HorizontalSpace,
  Popover,
  Select,
  SelectContent,
  SelectItem
} from '@elhub/ds-components'
import type { Placement } from '@popperjs/core'
import { useState } from 'react'

const placements: Placement[] = [
  'auto',
  'auto-start',
  'auto-end',
  'top',
  'left',
  'bottom',
  'right',
  'top-start',
  'top-end',
  'bottom-start',
  'bottom-end',
  'right-start',
  'right-end',
  'left-start',
  'left-end'
]

export const PopoverPlacementExample = () => {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null)
  const [open, setOpen] = useState(false)
  const [placement, setPlacement] = useState<Placement>('top')

  return (
    <FlexEndDiv>
      <Select
        placeholder='placement'
        value={placement}
        onValueChange={(value) => {
          setPlacement(value as Placement)
        }}
      >
        <SelectContent>
          {placements.map((p) => (
            <SelectItem key={p} value={p}>
              {p}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <HorizontalSpace />
      <Button ref={setAnchorEl} onClick={() => setOpen(!open)}>
        Show popover
      </Button>
      <Popover open={open} placement={placement} onClose={() => setOpen(false)} anchorEl={anchorEl}>
        <Popover.Content>This popover is placed on {placement}</Popover.Content>
      </Popover>
    </FlexEndDiv>
  )
}
