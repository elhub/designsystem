import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import React, { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { FormItem } from '../form-item'
import Combobox from './Combobox'

const options = [
  { label: 'Organization One', value: 'organization-1' },
  { label: 'Organization Two', value: 'organization-2' }
]
const duplicateOptions = [
  { label: 'Duplicate organization', value: 'duplicate' },
  { label: 'Duplicate organization', value: 'duplicate' }
]

describe('Combobox', () => {
  it('generates unique ids for standalone Comboboxes', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      render(
        <>
          <Combobox aria-label='First organization' options={options} />
          <Combobox aria-label='Second organization' options={options} />
        </>
      )
    } finally {
      warnSpy.mockRestore()
    }

    const inputIds = screen.getAllByRole('combobox').map((input) => input.id)
    expect(new Set(inputIds).size).toBe(2)
  })

  it('keeps the selected label and shows all options when opened from either control', () => {
    render(
      <FormItem>
        <Combobox
          aria-label='Select organization'
          options={options}
          selectedOptions={[options[0]]}
          toggleListButtonLabel='Open organizations'
        />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Select organization' }) as HTMLInputElement
    expect(input.value).toBe('Organization One')
    fireEvent.mouseDown(input)
    expect(input.value).toBe('Organization One')
    expect(screen.getAllByRole('option')).toHaveLength(2)
    expect(
      screen.getByRole('option', { name: 'Organization One' }).querySelector('.eds-combobox__list-item-text')
    ).not.toBeNull()
  })

  it('points aria-activedescendant to the highlighted option', () => {
    render(
      <FormItem>
        <Combobox aria-label='Select organization' options={options} selectedOptions={[options[0]]} />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Select organization' })
    fireEvent.focus(input)
    const highlightedOption = screen.getByRole('option', { name: 'Organization One' })

    expect(input.getAttribute('aria-activedescendant')).toBe(highlightedOption.id)
  })

  it('applies small-size styling to the portaled popup', () => {
    render(
      <FormItem>
        <Combobox aria-label='Select organization' options={options} size='small' />
      </FormItem>
    )

    fireEvent.focus(screen.getByRole('combobox', { name: 'Select organization' }))

    expect(screen.getByRole('listbox').closest('.eds-combobox__popup--small')).not.toBeNull()
  })

  it('highlights the correct occurrence when options have duplicate identities', () => {
    render(
      <FormItem>
        <Combobox aria-label='Select organization' options={duplicateOptions} />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Select organization' })
    fireEvent.focus(input)
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'ArrowDown' })

    const [firstOption, secondOption] = screen.getAllByRole('option')
    expect(secondOption.classList.contains('eds-combobox__list-item--focus')).toBe(true)
    expect(input.getAttribute('aria-activedescendant')).toBe(secondOption.id)
    expect(firstOption.classList.contains('eds-combobox__list-item--focus')).toBe(false)
  })

  it('preserves duplicate occurrences in externally filtered options', () => {
    render(
      <FormItem>
        <Combobox
          aria-label='Select organization'
          options={duplicateOptions}
          filteredOptions={duplicateOptions}
        />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Select organization' })
    fireEvent.focus(input)
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'ArrowDown' })

    const [firstOption, secondOption] = screen.getAllByRole('option')
    expect(secondOption.classList.contains('eds-combobox__list-item--focus')).toBe(true)
    expect(input.getAttribute('aria-activedescendant')).toBe(secondOption.id)
    expect(firstOption.classList.contains('eds-combobox__list-item--focus')).toBe(false)
  })

  it('keeps the selected label and shows all options when opened with the trigger', () => {
    render(
      <FormItem>
        <Combobox
          aria-label='Select organization'
          options={options}
          selectedOptions={[options[0]]}
          toggleListButtonLabel='Open organizations'
        />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Select organization' }) as HTMLInputElement
    const trigger = screen.getByRole('button', { name: 'Open organizations' })
    fireEvent.mouseDown(trigger, { button: 0 })
    fireEvent.mouseUp(trigger, { button: 0 })
    fireEvent.click(trigger)

    expect(input.value).toBe('Organization One')
    expect(screen.getAllByRole('option')).toHaveLength(2)
  })

  it('restores a controlled selected label after an unmatched search and keeps all options available', async () => {
    const onChange = vi.fn()
    const Example = () => {
      const [value, setValue] = useState(options[0].label)

      return (
        <FormItem>
          <Combobox
            aria-label='Select organization'
            options={options}
            selectedOptions={[options[0]]}
            value={value}
            toggleListButtonLabel='Open organizations'
            onChange={(event, nextValue) => {
              onChange(event, nextValue)
              setValue(event?.currentTarget.value ?? nextValue ?? '')
            }}
          />
        </FormItem>
      )
    }

    render(<Example />)
    const input = screen.getByRole('combobox', { name: 'Select organization' }) as HTMLInputElement
    fireEvent.focus(input)
    expect(screen.getAllByRole('option')).toHaveLength(2)

    fireEvent.change(input, { target: { value: 'Unknown organization' } })
    expect(screen.queryAllByRole('option')).toHaveLength(0)
    fireEvent.blur(input)

    await waitFor(() => expect(input.value).toBe('Organization One'))
    expect(onChange).toHaveBeenLastCalledWith(null, 'Organization One')

    const trigger = screen.getByRole('button', { name: 'Open organizations' })
    fireEvent.mouseDown(trigger, { button: 0 })
    fireEvent.mouseUp(trigger, { button: 0 })
    fireEvent.click(trigger)
    expect(screen.getAllByRole('option')).toHaveLength(2)
  })

  it('updates a controlled input value when a different option is selected', () => {
    const Example = () => {
      const [value, setValue] = useState(options[0].label)
      const [selectedOptions, setSelectedOptions] = useState([options[0]])

      return (
        <FormItem>
          <Combobox
            aria-label='Select organization'
            options={options}
            selectedOptions={selectedOptions}
            value={value}
            onChange={(event, nextValue) => setValue(event?.currentTarget.value ?? nextValue ?? '')}
            onToggleSelected={(selectedValue, isSelected) =>
              setSelectedOptions(isSelected ? options.filter((option) => option.value === selectedValue) : [])
            }
          />
        </FormItem>
      )
    }

    render(<Example />)
    const input = screen.getByRole('combobox', { name: 'Select organization' }) as HTMLInputElement
    fireEvent.focus(input)
    fireEvent.click(screen.getByRole('option', { name: 'Organization Two' }))

    expect(input.value).toBe('Organization Two')
  })

  it('updates a controlled input value when an option is selected with the keyboard', () => {
    const Example = () => {
      const [value, setValue] = useState(options[0].label)
      const [selectedOptions, setSelectedOptions] = useState([options[0]])

      return (
        <FormItem>
          <Combobox
            aria-label='Select organization'
            options={options}
            selectedOptions={selectedOptions}
            value={value}
            onChange={(event, nextValue) => setValue(event?.currentTarget.value ?? nextValue ?? '')}
            onToggleSelected={(selectedValue, isSelected) =>
              setSelectedOptions(isSelected ? options.filter((option) => option.value === selectedValue) : [])
            }
          />
        </FormItem>
      )
    }

    render(<Example />)
    const input = screen.getByRole('combobox', { name: 'Select organization' }) as HTMLInputElement
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: 'Organization T' } })
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(input.value).toBe('Organization Two')
  })

  it('selects a multi-select option only once when Enter is pressed', () => {
    const onToggleSelected = vi.fn()
    const Example = () => {
      const [selectedOptions, setSelectedOptions] = useState([options[0]])

      return (
        <FormItem>
          <Combobox
            aria-label='Select organizations'
            options={options}
            isMultiSelect
            selectedOptions={selectedOptions}
            onToggleSelected={(value, isSelected, isCustom) => {
              onToggleSelected(value, isSelected, isCustom)
              setSelectedOptions((current) =>
                isSelected
                  ? [...current, ...options.filter((option) => option.value === value)]
                  : current.filter((option) => option.value !== value)
              )
            }}
          />
        </FormItem>
      )
    }

    render(<Example />)
    const input = screen.getByRole('combobox', { name: 'Select organizations' })
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: 'Organization T' } })
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onToggleSelected).toHaveBeenCalledOnce()
    expect(onToggleSelected).toHaveBeenCalledWith('organization-2', true, false)
    expect(document.querySelectorAll('.eds-combobox__selected-options .eds-chips__chip')).toHaveLength(2)
  })

  it('closes the single-select list after keyboard selection', async () => {
    const Example = () => {
      const [selectedOptions, setSelectedOptions] = useState([options[0]])

      return (
        <FormItem>
          <Combobox
            aria-label='Select organization'
            options={options}
            selectedOptions={selectedOptions}
            onToggleSelected={(value, isSelected) =>
              setSelectedOptions(isSelected ? options.filter((option) => option.value === value) : [])
            }
          />
        </FormItem>
      )
    }

    render(<Example />)
    const input = screen.getByRole('combobox', { name: 'Select organization' }) as HTMLInputElement
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: 'Organization T' } })
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(input.value).toBe('Organization Two')
    await waitFor(() => expect(input.getAttribute('aria-expanded')).toBe('false'))
  })

  it('updates the selected value and closes the list after mouse selection', async () => {
    const Example = () => {
      const [selectedOptions, setSelectedOptions] = useState([options[0]])

      return (
        <FormItem>
          <Combobox
            aria-label='Select organization'
            options={options}
            selectedOptions={selectedOptions}
            onToggleSelected={(option, isSelected) =>
              setSelectedOptions((current) =>
                isSelected
                  ? options.filter((candidate) => candidate.value === option)
                  : current.filter((selectedOption) => selectedOption.value !== option)
              )
            }
          />
        </FormItem>
      )
    }

    render(<Example />)
    const input = screen.getByRole('combobox', { name: 'Select organization' }) as HTMLInputElement
    fireEvent.mouseDown(input)
    fireEvent.click(screen.getByRole('option', { name: 'Organization Two' }))

    expect(input.value).toBe('Organization Two')
    await waitFor(() => expect(input.getAttribute('aria-expanded')).toBe('false'))
  })

  it('filters while typing and restores the selected label after an unmatched search blurs', async () => {
    render(
      <FormItem>
        <Combobox
          aria-label='Select organization'
          options={options}
          selectedOptions={[options[0]]}
          noResultsLabel='No organizations found'
        />
      </FormItem>
    )
    const input = screen.getByRole('combobox', { name: 'Select organization' }) as HTMLInputElement
    fireEvent.mouseDown(input)
    fireEvent.change(input, { target: { value: 'Unknown organization' } })

    expect(screen.queryAllByRole('option')).toHaveLength(0)
    expect(screen.getByText('No organizations found')).toBeTruthy()

    fireEvent.blur(input)

    await waitFor(() => expect(input.value).toBe('Organization One'))
  })

  it('supports multiple selection, chips, and the maximum shown count', () => {
    render(
      <FormItem>
        <Combobox
          aria-label='Select organizations'
          options={options}
          isMultiSelect
          selectedOptions={options}
          maxShown={1}
        />
      </FormItem>
    )

    expect(screen.getByRole('button', { name: 'Organization One' })).toBeTruthy()
    expect(screen.getByText('+1')).toBeTruthy()
  })

  it('hides the placeholder when a multi-select has selected options', () => {
    render(
      <FormItem>
        <Combobox
          aria-label='Select organizations'
          options={options}
          isMultiSelect
          selectedOptions={[options[0]]}
          placeholder='Select an option'
        />
      </FormItem>
    )

    expect(
      screen.getByRole('combobox', { name: 'Select organizations' }).getAttribute('placeholder')
    ).toBeNull()
  })

  it('clears an unmatched controlled search on blur without replacing multi-select chips', async () => {
    const Example = () => {
      const [value, setValue] = useState('')

      return (
        <FormItem>
          <Combobox
            aria-label='Select organizations'
            options={options}
            isMultiSelect
            selectedOptions={[options[0]]}
            value={value}
            onChange={(event, nextValue) => setValue(event?.currentTarget.value ?? nextValue ?? '')}
          />
        </FormItem>
      )
    }

    render(<Example />)
    const input = screen.getByRole('combobox', { name: 'Select organizations' }) as HTMLInputElement
    fireEvent.change(input, { target: { value: 'Unknown organization' } })
    fireEvent.blur(input)

    await waitFor(() => expect(input.value).toBe(''))
    expect(screen.getByRole('button', { name: 'Organization One' })).toBeTruthy()
  })

  it('toggles multiple selections and prevents selecting beyond the limit', () => {
    const allOptions = [...options, { label: 'Organization Three', value: 'organization-3' }]
    const onToggle = vi.fn()
    const Example = () => {
      const [selectedOptions, setSelectedOptions] = useState([options[0]])

      return (
        <FormItem>
          <Combobox
            aria-label='Select organizations'
            options={allOptions}
            isMultiSelect
            selectedOptions={selectedOptions}
            onToggleSelected={(value, isSelected, isCustom) => {
              onToggle(value, isSelected, isCustom)
              setSelectedOptions((current) =>
                isSelected
                  ? [...current, ...allOptions.filter((option) => option.value === value)]
                  : current.filter((option) => option.value !== value)
              )
            }}
            maxSelected={{ limit: 2, message: 'Maximum of two' }}
          />
        </FormItem>
      )
    }

    render(<Example />)
    const input = screen.getByRole('combobox', { name: 'Select organizations' })
    fireEvent.focus(input)
    expect(screen.getByRole('listbox').getAttribute('aria-multiselectable')).toBe('true')
    expect(screen.getByRole('option', { name: 'Organization One' }).getAttribute('aria-selected')).toBe(
      'true'
    )
    fireEvent.click(screen.getByRole('option', { name: 'Organization Two' }))

    expect(onToggle).toHaveBeenCalledWith('organization-2', true, false)
    expect(document.querySelectorAll('.eds-combobox__selected-options .eds-chips__chip')).toHaveLength(2)

    expect(screen.getByText('Maximum of two')).toBeTruthy()
    expect(screen.getByRole('option', { name: 'Organization Three' }).getAttribute('aria-disabled')).toBe(
      'true'
    )
  })

  it('allows creating a custom value and reports it as custom', () => {
    const onToggleSelected = vi.fn()
    render(
      <FormItem>
        <Combobox
          aria-label='Add organization'
          options={options}
          allowNewValues
          onToggleSelected={onToggleSelected}
        />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Add organization' })
    fireEvent.change(input, { target: { value: 'New Organization' } })
    fireEvent.click(screen.getByRole('option', { name: 'New Organization' }))

    expect(onToggleSelected).toHaveBeenCalledWith('New Organization', true, true)
  })

  it('clears the input and invokes the existing clear callbacks', () => {
    const onClear = vi.fn()
    const onChange = vi.fn()
    render(
      <FormItem>
        <Combobox
          aria-label='Search organizations'
          options={options}
          defaultValue='Organization'
          clearButton
          clearButtonLabel='Clear search'
          onClear={onClear}
          onChange={onChange}
        />
      </FormItem>
    )

    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))

    expect((screen.getByRole('combobox', { name: 'Search organizations' }) as HTMLInputElement).value).toBe(
      ''
    )
    expect(onClear).toHaveBeenCalledOnce()
    expect(onChange).toHaveBeenCalledWith(null, '')
  })

  it('uses externally filtered options and shows the loading state', () => {
    render(
      <FormItem>
        <Combobox
          aria-label='Search organizations'
          options={options}
          filteredOptions={[options[1]]}
          isLoading
        />
      </FormItem>
    )

    fireEvent.focus(screen.getByRole('combobox', { name: 'Search organizations' }))
    expect(screen.getByRole('option', { name: 'Organization Two' })).toBeTruthy()
    expect(document.querySelector('.eds-combobox__list-item--loading')).toBeTruthy()
  })

  it('treats remote filtered results as regular options and keeps them selected', () => {
    const remoteOption = { label: 'Remote organization', value: 'remote-organization' }
    const onToggleSelected = vi.fn()
    const Example = () => {
      const [selectedOptions, setSelectedOptions] = useState<(typeof remoteOption)[]>([])

      return (
        <FormItem>
          <Combobox
            aria-label='Select organization'
            options={[]}
            filteredOptions={[remoteOption]}
            allowNewValues
            selectedOptions={selectedOptions}
            onToggleSelected={(value, isSelected, isCustom) => {
              onToggleSelected(value, isSelected, isCustom)
              setSelectedOptions(isSelected ? [remoteOption] : [])
            }}
          />
        </FormItem>
      )
    }

    render(<Example />)
    const combobox = screen.getByRole('combobox', { name: 'Select organization' })
    fireEvent.focus(combobox)
    fireEvent.change(combobox, { target: { value: 'Remote organization' } })
    expect(screen.getAllByRole('option')).toHaveLength(1)
    fireEvent.click(screen.getByRole('option', { name: 'Remote organization' }))

    expect(onToggleSelected).toHaveBeenCalledWith('remote-organization', true, false)
    fireEvent.focus(combobox)
    expect(screen.getByRole('option', { name: 'Remote organization' }).getAttribute('aria-selected')).toBe(
      'true'
    )
  })

  it('filters by description, associates it with the option, and does not autocomplete it', () => {
    const describedOptions = [
      { label: 'Organization One', value: 'organization-1', description: 'Head office' },
      { label: 'Organization Two', value: 'organization-2', description: 'Branch office' }
    ]
    render(
      <FormItem>
        <Combobox aria-label='Select organization' options={describedOptions} shouldAutocomplete />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Select organization' }) as HTMLInputElement
    fireEvent.change(input, { target: { value: 'Head' } })

    const option = screen.getByRole('option', { name: 'Organization One' })
    const description = screen.getByText('Head office')
    expect(option.getAttribute('aria-describedby')).toBe(description.id)
    expect(screen.queryByRole('option', { name: 'Organization Two' })).toBeNull()

    fireEvent.keyDown(input, { key: 'ArrowDown' })

    expect(input.value).toBe('Head')
  })

  it('virtualizes long option lists and navigates to the final option', async () => {
    const manyOptions = Array.from({ length: 1000 }, (_, index) => ({
      label: `Organization ${index}`,
      value: `Organization ${index}`,
      ...(index % 2 === 0 ? { description: 'Description' } : {})
    }))
    const onToggleSelected = vi.fn()
    render(
      <FormItem>
        <Combobox
          aria-label='Select organization'
          options={manyOptions}
          noResultsLabel='No organizations found'
          onToggleSelected={onToggleSelected}
        />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Select organization' })
    fireEvent.focus(input)
    expect(screen.getAllByRole('option').length).toBeLessThanOrEqual(10)

    const list = screen.getByRole('listbox')
    expect(list.parentElement?.classList.contains('eds-combobox__list-viewport--virtualized')).toBe(true)
    expect(Number.parseFloat(list.style.height)).toBeGreaterThan(290)

    fireEvent.keyDown(input, { key: 'End' })

    await waitFor(() => {
      const lastOption = screen.getByRole('option', { name: 'Organization 999' })
      expect(lastOption.style.transform).toBe('translateY(53956px)')
    })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onToggleSelected).toHaveBeenCalledWith('Organization 999', true, false)
    expect(onToggleSelected).toHaveBeenCalledOnce()
  })
})
