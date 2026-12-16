import { type ComboboxOption } from './types'

const toComboboxOption = (value: string): ComboboxOption => ({
  label: value,
  value
})

const mapToComboboxOptionArray = (options?: string[] | ComboboxOption[]) => {
  return options?.map((option: string | ComboboxOption) =>
    typeof option === 'string' ? toComboboxOption(option) : option
  )
}

export { mapToComboboxOptionArray }
