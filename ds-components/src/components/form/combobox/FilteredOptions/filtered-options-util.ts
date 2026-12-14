import { type ComboboxOption } from '../types'

const normalizeText = (text: string): string =>
  typeof text === 'string' ? text.toLocaleLowerCase().trim() : ''

const isPartOfText = (value: string, text: string) =>
  normalizeText(text).startsWith(normalizeText(value ?? ''))

const getMatchingValuesFromList = (value: string, list: ComboboxOption[]) =>
  list.filter(
    (listItem) =>
      isPartOfText(value, listItem.label) ||
      (listItem.description !== undefined && isPartOfText(value, listItem.description))
  )

const getFilteredOptionsId = (comboboxId: string) => `${comboboxId}-filtered-options`

const getOptionId = (comboboxId: string, optionIndex: number) =>
  `${comboboxId.toLocaleLowerCase()}-option-${optionIndex}`

const getOptionLabelId = (comboboxId: string, optionIndex: number) =>
  `${getOptionId(comboboxId, optionIndex)}-label`

const getOptionDescriptionId = (comboboxId: string, optionIndex: number) =>
  `${getOptionId(comboboxId, optionIndex)}-description`

const getAddNewOptionId = (comboboxId: string) => `${comboboxId}-combobox-new-option`

const getIsLoadingId = (comboboxId: string) => `${comboboxId}-is-loading`

const getNoHitsId = (comboboxId: string) => `${comboboxId}-no-hits`

const getMaxSelectedOptionsId = (comboboxId: string) => `${comboboxId}-max-selected-options`

export default {
  normalizeText,
  isPartOfText,
  getMatchingValuesFromList,
  getFilteredOptionsId,
  getAddNewOptionId,
  getOptionId,
  getOptionLabelId,
  getOptionDescriptionId,
  getIsLoadingId,
  getNoHitsId,
  getMaxSelectedOptionsId
}
