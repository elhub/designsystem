import { Combobox as BaseUiCombobox } from '@base-ui/react/combobox'
import cl from 'clsx'
import React from 'react'
import { Loader } from '../../loader'
import { BodyText } from '../../typography'
import { type ComboboxOption, type ComboboxProps } from './types'
import ComboboxList from './ComboboxList'
import { type OptionEntry } from './combobox-entry-utils'

interface ComboboxPopupProps {
  activeIndex: number
  entries: OptionEntry[]
  id: string | undefined
  isLimitReached: boolean
  isLoading: boolean
  listClassName?: string
  listEnd: number
  listRef: React.RefObject<HTMLDivElement | null>
  listStart: number
  maxSelected: ComboboxProps['maxSelected']
  noResultsLabel?: string
  onScroll: (event: React.UIEvent<HTMLDivElement>) => void
  optionOffsets: number[]
  selectedCount: number
  size: ComboboxProps['size']
  selectedOptions: ComboboxOption[]
}

const ComboboxPopup = ({
  activeIndex,
  entries,
  id,
  isLimitReached,
  isLoading,
  listClassName,
  listEnd,
  listRef,
  listStart,
  maxSelected,
  noResultsLabel,
  onScroll,
  optionOffsets,
  selectedCount,
  selectedOptions,
  size
}: ComboboxPopupProps) => (
  <BaseUiCombobox.Portal>
    <BaseUiCombobox.Positioner className='eds-combobox__positioner' sideOffset={4}>
      <BaseUiCombobox.Popup
        className={cl('eds-combobox__popup', size === 'small' && 'eds-combobox__popup--small')}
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
        <BaseUiCombobox.Empty className='eds-combobox__empty'>
          {!isLoading && noResultsLabel && <BodyText size={size}>{noResultsLabel}</BodyText>}
        </BaseUiCombobox.Empty>
        <ComboboxList
          activeIndex={activeIndex}
          entries={entries}
          id={id}
          isLimitReached={isLimitReached}
          listClassName={listClassName}
          listEnd={listEnd}
          listRef={listRef}
          listStart={listStart}
          onScroll={onScroll}
          optionOffsets={optionOffsets}
          selectedOptions={selectedOptions}
          size={size}
        />
      </BaseUiCombobox.Popup>
    </BaseUiCombobox.Positioner>
  </BaseUiCombobox.Portal>
)

export default ComboboxPopup
