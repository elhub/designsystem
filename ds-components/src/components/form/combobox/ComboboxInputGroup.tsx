import { Combobox as BaseUiCombobox } from '@base-ui/react/combobox'
import cl from 'clsx'
import React from 'react'
import { IconChevronDown, IconChevronUp, IconCross } from '@elhub/ds-icons'
import { Chips } from '../../chips'
import { type ComboboxOption, type ComboboxProps } from './types'

interface ComboboxInputGroupProps {
  clearButton: boolean
  clearButtonLabel: string
  disabled?: boolean
  inputElement: React.ReactNode
  inputValue: string
  isMultiSelect: boolean
  isOpen: boolean
  onClearInput: (event: React.MouseEvent<HTMLElement>) => void
  onRemoveSelectedOption: (option: ComboboxOption) => void
  remainingSelectedCount: number
  shouldShowSelectedOptions: boolean
  size: ComboboxProps['size']
  toggleListButton: boolean
  toggleListButtonLabel: string
  visibleSelectedOptions: ComboboxOption[]
}

const ComboboxInputGroup = ({
  clearButton,
  clearButtonLabel,
  disabled,
  inputElement,
  inputValue,
  isMultiSelect,
  isOpen,
  onClearInput,
  onRemoveSelectedOption,
  remainingSelectedCount,
  shouldShowSelectedOptions,
  size,
  toggleListButton,
  toggleListButtonLabel,
  visibleSelectedOptions
}: ComboboxInputGroupProps) => (
  <BaseUiCombobox.InputGroup
    className={cl(
      'eds-combobox__wrapper-inner',
      `eds-combobox__wrapper-inner--${size}`,
      isMultiSelect ? 'eds-combobox__wrapper-inner--multiple' : 'eds-combobox__wrapper-inner--single',
      disabled && 'eds-combobox__wrapper-inner--disabled'
    )}
  >
    {shouldShowSelectedOptions ? (
      <Chips className='eds-combobox__selected-options' size={size}>
        {isMultiSelect &&
          visibleSelectedOptions.map((option, index) => (
            <Chips.Chip
              key={`${option.value}-${index}`}
              disabled={disabled}
              onClick={() => onRemoveSelectedOption(option)}
            >
              {option.label}
            </Chips.Chip>
          ))}
        {isMultiSelect && remainingSelectedCount > 0 && (
          <Chips.Chip key='remaining-selected'>{`+${remainingSelectedCount}`}</Chips.Chip>
        )}
        {inputElement}
      </Chips>
    ) : (
      inputElement
    )}
    <div className='eds-combobox__buttons'>
      {clearButton && inputValue !== '' && (
        <button
          type='button'
          className='eds-combobox__button-clear'
          aria-label={clearButtonLabel}
          disabled={disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={onClearInput}
        >
          <IconCross size='xsmall' aria-hidden />
        </button>
      )}
      {toggleListButton && (
        <BaseUiCombobox.Trigger
          className='eds-combobox__button-toggle-list'
          aria-label={toggleListButtonLabel}
          disabled={disabled}
        >
          {isOpen ? (
            <IconChevronUp size='xsmall' aria-hidden />
          ) : (
            <IconChevronDown size='xsmall' aria-hidden />
          )}
        </BaseUiCombobox.Trigger>
      )}
    </div>
  </BaseUiCombobox.InputGroup>
)

export default ComboboxInputGroup
