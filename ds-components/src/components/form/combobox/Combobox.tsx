import { Combobox as BaseUiCombobox } from '@base-ui/react/combobox'
import cl from 'clsx'
import React, { forwardRef, useId } from 'react'
import { useFormItemContext } from '../form-item/useFormItemContext'
import { type ComboboxProps } from './types'
import ComboboxInputGroup from './ComboboxInputGroup'
import ComboboxPopup from './ComboboxPopup'
import { isPartOfText, isSameOption } from './combobox-entry-utils'
import useCombobox from './useCombobox'

const Combobox = forwardRef<HTMLInputElement, ComboboxProps>((props, forwardedRef) => {
  const generatedId = useId()
  const {
    className,
    children,
    inputClassName,
    listClassName,
    options: externalOptions,
    allowNewValues = false,
    clearButton = false,
    clearButtonLabel = 'Tøm',
    noResultsLabel,
    filteredOptions: externalFilteredOptions,
    isLoading = false,
    isMultiSelect = false,
    onChange,
    onClear,
    onToggleSelected,
    selectedOptions: externalSelectedOptions,
    maxSelected,
    maxShown,
    onBlur,
    onKeyDown,
    onFocus,
    onClick,
    defaultValue,
    shouldAutocomplete = false,
    shouldShowSelectedOptions = true,
    toggleListButton = true,
    toggleListButtonLabel = 'Alternativer',
    value,
    disabled,
    name,
    required,
    id: inputId,
    size: requestedSize,
    error,
    errorId,
    inputProps: passedInputProps,
    ...inputProps
  } = props
  const formItem = useFormItemContext()
  const id = inputId || formItem.id || generatedId
  const size = requestedSize ?? formItem.size
  const formInputProps = { ...formItem.inputProps, ...passedInputProps }
  const hasError = Boolean(error) || Boolean(formItem.error?.hasError)
  const isDisabled = disabled || formInputProps.disabled
  const isRequired = required ?? formInputProps.required
  const resolvedName = name ?? formInputProps.name
  const {
    activeIndex,
    clearInput,
    displayedEntries,
    handleBaseInputValueChange,
    handleBlur,
    handleInputChange,
    handleInputKeyDown,
    handleOpenChange,
    handleOptionHighlight,
    handleSelectionChange,
    handleScroll,
    hasFocusWithin,
    inputRef,
    inputValue,
    isLimitReached,
    isOpen,
    listEnd,
    listRef,
    listStart,
    matchedEntries,
    optionOffsets,
    remainingSelectedCount,
    removeSelectedOption,
    searchTerm,
    selectedEntries,
    selectedEntryForSingle,
    selectedOptions,
    setHasFocusWithin,
    visibleSelectedOptions,
    wrapperRef
  } = useCombobox(
    {
      allowNewValues,
      defaultValue,
      filteredOptions: externalFilteredOptions,
      isMultiSelect,
      maxSelected,
      maxShown,
      onBlur,
      onChange,
      onClear,
      onKeyDown,
      onToggleSelected,
      options: externalOptions,
      selectedOptions: externalSelectedOptions,
      shouldAutocomplete,
      value
    },
    size
  )

  const inputElement = (
    <BaseUiCombobox.Input
      {...inputProps}
      {...formInputProps}
      ref={(element) => {
        inputRef.current = element
        if (typeof forwardedRef === 'function') {
          forwardedRef(element)
        } else if (forwardedRef) {
          forwardedRef.current = element
        }
      }}
      id={id}
      name={undefined}
      placeholder={isMultiSelect && selectedOptions.length > 0 ? undefined : inputProps.placeholder}
      value={inputValue}
      disabled={isDisabled}
      required={!isMultiSelect && isRequired}
      aria-invalid={hasError || formInputProps['aria-invalid'] || undefined}
      aria-describedby={[formInputProps['aria-describedby'], errorId].filter(Boolean).join(' ') || undefined}
      aria-activedescendant={activeIndex >= 0 ? `${id}-${activeIndex}` : undefined}
      autoComplete='off'
      className={cl(
        'eds-combobox__input',
        `eds-body-text--${size === 'small' ? 'small' : 'medium'}`,
        inputClassName
      )}
      onFocus={(event) => {
        onFocus?.(event)
        handleOpenChange(true)
      }}
      onBlur={handleBlur}
      onChange={handleInputChange}
      onKeyDown={handleInputKeyDown}
      onClick={onClick}
    />
  )

  return (
    <BaseUiCombobox.Root
      id={id}
      items={displayedEntries}
      filter={null}
      multiple={isMultiSelect}
      value={isMultiSelect ? selectedEntries : (selectedEntryForSingle ?? null)}
      inputValue={inputValue}
      onValueChange={handleSelectionChange}
      onInputValueChange={handleBaseInputValueChange}
      onOpenChange={handleOpenChange}
      onItemHighlighted={handleOptionHighlight}
      open={isOpen}
      openOnInputClick
      autoComplete={
        shouldAutocomplete && matchedEntries.some(({ option }) => isPartOfText(searchTerm, option.label))
          ? 'both'
          : 'list'
      }
      virtualized
      disabled={isDisabled}
      required={!isMultiSelect && isRequired}
      name={resolvedName}
      itemToStringLabel={(entry) => entry.option.label}
      itemToStringValue={(entry) => entry.option.value}
      isItemEqualToValue={(first, second) => isSameOption(first.option, second.option)}
    >
      <div
        ref={wrapperRef}
        className={cl(
          'eds-combobox__wrapper',
          'eds-combobox',
          `eds-form-item--${size}`,
          className,
          hasError && 'eds-combobox--error',
          isDisabled && 'eds-combobox--disabled',
          hasFocusWithin && 'eds-combobox--focused'
        )}
        onFocusCapture={(event) => {
          setHasFocusWithin(true)
          if (event.target === inputRef.current) {
            handleOpenChange(true)
          }
        }}
        onBlurCapture={(event) => {
          if (!wrapperRef.current?.contains(event.relatedTarget as Node | null)) {
            setHasFocusWithin(false)
          }
        }}
        onClick={(event) => {
          if (!wrapperRef.current?.contains(event.target as Node)) {
            return
          }
          if (!(event.target as HTMLElement).closest('button')) {
            handleOpenChange(true)
            inputRef.current?.focus()
          }
        }}
      >
        <ComboboxInputGroup
          clearButton={clearButton}
          clearButtonLabel={clearButtonLabel}
          disabled={isDisabled}
          inputElement={inputElement}
          inputValue={inputValue}
          isMultiSelect={isMultiSelect}
          isOpen={isOpen}
          onClearInput={clearInput}
          onRemoveSelectedOption={removeSelectedOption}
          remainingSelectedCount={remainingSelectedCount}
          shouldShowSelectedOptions={shouldShowSelectedOptions}
          size={size}
          toggleListButton={toggleListButton}
          toggleListButtonLabel={toggleListButtonLabel}
          visibleSelectedOptions={visibleSelectedOptions}
        />
        {children}
        <ComboboxPopup
          activeIndex={activeIndex}
          entries={displayedEntries}
          id={id}
          isLimitReached={isLimitReached}
          isLoading={isLoading}
          listClassName={listClassName}
          listEnd={listEnd}
          listRef={listRef}
          listStart={listStart}
          maxSelected={maxSelected}
          noResultsLabel={noResultsLabel}
          onScroll={handleScroll}
          optionOffsets={optionOffsets}
          selectedCount={selectedOptions.length}
          selectedOptions={selectedOptions}
          size={size}
        />
      </div>
    </BaseUiCombobox.Root>
  )
})

Combobox.displayName = 'Combobox'

export default Combobox
