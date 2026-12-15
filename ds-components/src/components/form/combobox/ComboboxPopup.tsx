import { Content, Portal } from '@radix-ui/react-popover'
import cl from 'clsx'
import React from 'react'
import { Loader } from '../../loader'
import { BodyText } from '../../typography'
import { type ComboboxProps } from './types'
import ComboboxList from './ComboboxList'
import { type OptionEntry } from './combobox-entry-utils'

interface ComboboxPopupProps {
  activeIndex: number
  entries: OptionEntry[]
  id: string
  isMultiSelect: boolean
  isLimitReached: boolean
  isLoading: boolean
  anchorRef: React.RefObject<HTMLDivElement | null>
  listClassName?: string
  listEnd: number
  listRef: React.RefObject<HTMLDivElement | null>
  listStart: number
  maxSelected: ComboboxProps['maxSelected']
  noResultsLabel?: string
  onHighlight: (index: number) => void
  onSelect: (entry: OptionEntry) => void
  onScroll: (event: React.UIEvent<HTMLDivElement>) => void
  optionOffsets: number[]
  selectedCount: number
  size: ComboboxProps['size']
  selectedEntries: OptionEntry[]
}

const ComboboxPopup = ({
  activeIndex,
  entries,
  id,
  isMultiSelect,
  isLimitReached,
  isLoading,
  anchorRef,
  listClassName,
  listEnd,
  listRef,
  listStart,
  maxSelected,
  noResultsLabel,
  onHighlight,
  onSelect,
  onScroll,
  optionOffsets,
  selectedCount,
  selectedEntries,
  size
}: ComboboxPopupProps) => (
  <Portal>
    <Content
      align='start'
      asChild
      onCloseAutoFocus={(event) => event.preventDefault()}
      onInteractOutside={(event) => {
        if (event.target instanceof Node && anchorRef.current?.contains(event.target)) {
          event.preventDefault()
        }
      }}
      onOpenAutoFocus={(event) => event.preventDefault()}
      sideOffset={4}
    >
      <div
        id={`${id}-popup`}
        className={cl('eds-combobox__popup', size === 'small' && 'eds-combobox__popup--small')}
        role='presentation'
        aria-busy={isLoading || undefined}
      >
        {isLimitReached && (
          <div
            className='eds-combobox__list-item--max-selected'
            role='status'
            id={`${id}-max-selected-options`}
          >
            {maxSelected?.message ?? `${selectedCount} av ${maxSelected?.limit} er valgt.`}
          </div>
        )}
        {isLoading && (
          <div className='eds-combobox__list-item--loading' role='status'>
            <Loader size='small' />
          </div>
        )}
        {entries.length === 0 && !isLoading && noResultsLabel && (
          <div className='eds-combobox__empty' role='status'>
            <BodyText size={size}>{noResultsLabel}</BodyText>
          </div>
        )}
        <ComboboxList
          activeIndex={activeIndex}
          entries={entries}
          id={id}
          isMultiSelect={isMultiSelect}
          isLimitReached={isLimitReached}
          listClassName={listClassName}
          listEnd={listEnd}
          listRef={listRef}
          listStart={listStart}
          onScroll={onScroll}
          optionOffsets={optionOffsets}
          selectedEntries={selectedEntries}
          onHighlight={onHighlight}
          onSelect={onSelect}
          size={size}
        />
      </div>
    </Content>
  </Portal>
)

export default ComboboxPopup
