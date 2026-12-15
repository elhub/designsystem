import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import React, { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { FormItem } from '../form-item'
import Combobox from './Combobox'

const options = [
  { label: 'Organization One', value: 'organization-1' },
  { label: 'Organization Two', value: 'organization-2' }
]

describe('Combobox', () => {
  it('does not open when clicking the wrapper while disabled', () => {
    render(
      <FormItem>
        <Combobox aria-label='Select organization' options={options} disabled />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Select organization' })
    fireEvent.click(input.closest('.eds-combobox__wrapper') as HTMLElement)

    expect(input.getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('option')).toBeNull()
  })

  it('portals options and preserves input focus while selecting', () => {
    const onToggleSelected = vi.fn()
    render(
      <FormItem>
        <Combobox
          aria-label='Select organizations'
          options={options}
          isMultiSelect
          onToggleSelected={onToggleSelected}
        />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Select organizations' })
    fireEvent.focus(input)
    const popup = document.querySelector('.eds-combobox__popup')
    const option = screen.getByRole('option', { name: 'Organization One' })

    expect(popup?.closest('.eds-combobox__wrapper')).toBeNull()
    fireEvent.pointerDown(option)
    fireEvent.click(option)

    expect(document.activeElement).toBe(input)
    expect(onToggleSelected).toHaveBeenCalledWith('organization-1', true, false)
  })

  it('closes after selecting an option from the portaled popup', () => {
    render(
      <FormItem>
        <Combobox aria-label='Select organization' options={options} />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Select organization' })
    fireEvent.focus(input)
    fireEvent.click(screen.getByRole('option', { name: 'Organization One' }))

    expect(input.getAttribute('aria-expanded')).toBe('false')
  })

  it('deselects an already-selected single option when clicked again', () => {
    const onToggleSelected = vi.fn()
    render(
      <FormItem>
        <Combobox aria-label='Select organization' options={options} onToggleSelected={onToggleSelected} />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Select organization' }) as HTMLInputElement
    fireEvent.focus(input)
    fireEvent.click(screen.getByRole('option', { name: 'Organization One' }))
    fireEvent.mouseDown(input)
    fireEvent.click(screen.getByRole('option', { name: 'Organization One' }))

    expect(onToggleSelected).toHaveBeenNthCalledWith(1, 'organization-1', true, false)
    expect(onToggleSelected).toHaveBeenNthCalledWith(2, 'organization-1', false, false)
    expect(input.value).toBe('')
  })

  it('does not keep the selected option highlighted when reopening the popup', () => {
    render(
      <FormItem>
        <Combobox aria-label='Select organization' options={options} />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Select organization' })
    fireEvent.focus(input)
    const option = screen.getByRole('option', { name: 'Organization One' })
    fireEvent.mouseMove(option)
    fireEvent.click(option)

    expect(input.getAttribute('aria-expanded')).toBe('false')

    fireEvent.mouseDown(input)
    const selectedOption = screen.getByRole('option', { name: 'Organization One' })
    expect(selectedOption.getAttribute('aria-selected')).toBe('true')
    expect(selectedOption.getAttribute('data-highlighted')).toBeNull()
    expect(input.getAttribute('aria-activedescendant')).toBeNull()
  })

  it('closes the portaled popup after an outside interaction', async () => {
    render(
      <FormItem>
        <Combobox aria-label='Select organization' options={options} />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Select organization' })
    fireEvent.focus(input)
    expect(input.getAttribute('aria-expanded')).toBe('true')

    await act(async () => {
      await new Promise((resolve) => window.setTimeout(resolve, 0))
      fireEvent.pointerDown(document.body)
    })

    expect(input.getAttribute('aria-expanded')).toBe('false')
  })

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
    expect(document.activeElement).toBe(input)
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

  it('updates the selected value when an option is chosen', () => {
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

  it('accepts an inline completion instead of creating its prefix as a custom value', () => {
    const onToggleSelected = vi.fn()
    render(
      <FormItem>
        <Combobox
          aria-label='Add organization'
          options={options}
          allowNewValues
          shouldAutocomplete
          onToggleSelected={onToggleSelected}
        />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Add organization' }) as HTMLInputElement
    fireEvent.change(input, { target: { value: 'Organi' } })
    expect(input.value).toBe('Organization One')

    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onToggleSelected).toHaveBeenCalledWith('organization-1', true, false)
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

    const clearButton = screen.getByRole('button', { name: 'Clear search' })
    fireEvent.focus(clearButton)
    fireEvent.click(clearButton)

    const input = screen.getByRole('combobox', { name: 'Search organizations' }) as HTMLInputElement
    expect(input.value).toBe('')
    expect(document.activeElement).toBe(input)
    expect(onClear).toHaveBeenCalledOnce()
    expect(onChange).toHaveBeenCalledWith(null, '')
  })

  it('associates hidden selected values with an external form', () => {
    render(
      <>
        <form id='organizations-form' />
        <FormItem>
          <Combobox
            aria-label='Select organization'
            options={options}
            selectedOptions={[options[0]]}
            name='organization'
            form='organizations-form'
          />
        </FormItem>
      </>
    )

    const form = document.getElementById('organizations-form') as HTMLFormElement
    expect(new FormData(form).getAll('organization')).toEqual(['organization-1'])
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
    fireEvent.mouseDown(combobox)
    expect(screen.getByRole('option', { name: 'Remote organization' }).getAttribute('aria-selected')).toBe(
      'true'
    )
  })

  it('resets the active option when externally filtered results change', () => {
    const { rerender } = render(
      <FormItem>
        <Combobox aria-label='Select organization' options={options} filteredOptions={options} />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Select organization' })
    fireEvent.focus(input)
    const highlightedOption = screen.getByRole('option', { name: 'Organization Two' })
    fireEvent.mouseMove(highlightedOption)
    expect(input.getAttribute('aria-activedescendant')).toBe(highlightedOption.id)

    rerender(
      <FormItem>
        <Combobox aria-label='Select organization' options={options} filteredOptions={[options[0]]} />
      </FormItem>
    )

    expect(input.getAttribute('aria-activedescendant')).toBeNull()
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

  it('autocompletes matching option labels and selects the completed suffix', () => {
    render(
      <FormItem>
        <Combobox aria-label='Select organization' options={options} shouldAutocomplete />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Select organization' }) as HTMLInputElement
    fireEvent.change(input, { target: { value: 'Organi' } })

    expect(input.value).toBe('Organization One')
    expect(input.selectionStart).toBe('Organi'.length)
    expect(input.selectionEnd).toBe('Organization One'.length)
  })

  it('does not select the first autocomplete result for an empty query', () => {
    const onToggleSelected = vi.fn()
    render(
      <FormItem>
        <Combobox
          aria-label='Select organization'
          options={options}
          shouldAutocomplete
          onToggleSelected={onToggleSelected}
        />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Select organization' })
    fireEvent.focus(input)
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onToggleSelected).not.toHaveBeenCalled()
  })

  it('does not select an autocomplete result when the popup is closed', () => {
    const onToggleSelected = vi.fn()
    render(
      <FormItem>
        <Combobox
          aria-label='Select organization'
          options={options}
          shouldAutocomplete
          onToggleSelected={onToggleSelected}
          toggleListButtonLabel='Toggle organizations'
        />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Select organization' }) as HTMLInputElement
    fireEvent.change(input, { target: { value: 'Organi' } })
    fireEvent.click(screen.getByRole('button', { name: 'Toggle organizations' }))
    expect(input.getAttribute('aria-expanded')).toBe('false')

    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onToggleSelected).not.toHaveBeenCalled()
  })

  it('autocompletes a controlled input through onChange', () => {
    let updateValue = (_value: string) => {}
    const Example = () => {
      const [value, setValue] = useState('')
      updateValue = setValue

      return (
        <FormItem>
          <Combobox
            aria-label='Select organization'
            options={options}
            shouldAutocomplete
            value={value}
            onChange={(event, nextValue) => setValue(event?.currentTarget.value ?? nextValue ?? '')}
          />
        </FormItem>
      )
    }

    render(<Example />)
    const input = screen.getByRole('combobox', { name: 'Select organization' }) as HTMLInputElement
    fireEvent.change(input, { target: { value: 'Organi' } })

    expect(input.value).toBe('Organization One')
    expect(input.selectionStart).toBe('Organi'.length)
    expect(input.selectionEnd).toBe('Organization One'.length)
    expect(screen.getAllByRole('option')).toHaveLength(2)

    act(() => updateValue(options[1].label))

    expect(input.value).toBe('Organization Two')
    expect(screen.getAllByRole('option')).toHaveLength(1)
  })

  it('preserves native caret keys unless navigating the open option list', () => {
    render(
      <FormItem>
        <Combobox aria-label='Select organization' options={options} />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Select organization' }) as HTMLInputElement
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: 'Organization' } })
    input.setSelectionRange(2, 2)

    const arrowDownEvent = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
    act(() => input.dispatchEvent(arrowDownEvent))
    expect(arrowDownEvent.defaultPrevented).toBe(false)
    expect(input.getAttribute('aria-activedescendant')).toBeNull()

    const endEvent = new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true })
    act(() => input.dispatchEvent(endEvent))
    expect(endEvent.defaultPrevented).toBe(false)
    expect(input.getAttribute('aria-activedescendant')).not.toBeNull()

    const homeEvent = new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true })
    act(() => input.dispatchEvent(homeEvent))
    expect(homeEvent.defaultPrevented).toBe(false)
    expect(input.getAttribute('aria-expanded')).toBe('false')
  })

  it('uses a full-height spacer for virtualized options', () => {
    const manyOptions = Array.from({ length: 20 }, (_, index) => ({
      label: `Organization ${index}`,
      value: `organization-${index}`
    }))
    render(
      <FormItem>
        <Combobox aria-label='Select organization' options={manyOptions} />
      </FormItem>
    )

    fireEvent.focus(screen.getByRole('combobox', { name: 'Select organization' }))
    const spacer = screen.getByRole('listbox').querySelector('.eds-combobox__list-spacer') as HTMLElement

    expect(Number.parseFloat(spacer.style.height)).toBeGreaterThan(290)
  })

  it('applies small-size styles to the portaled popup', () => {
    render(
      <FormItem>
        <Combobox aria-label='Select organization' options={options} size='small' />
      </FormItem>
    )

    fireEvent.focus(screen.getByRole('combobox', { name: 'Select organization' }))

    expect(document.querySelector('.eds-combobox__popup--small')).not.toBeNull()
  })

  it('highlights the hovered duplicate option by its index', () => {
    const duplicateOptions = [
      { label: 'Duplicate', value: 'duplicate' },
      { label: 'Duplicate', value: 'duplicate' }
    ]
    render(
      <FormItem>
        <Combobox aria-label='Select organization' options={duplicateOptions} />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Select organization' })
    fireEvent.focus(input)
    const duplicateItems = screen.getAllByRole('option', { name: 'Duplicate' })
    fireEvent.mouseMove(duplicateItems[1])

    expect(input.getAttribute('aria-activedescendant')).toBe(duplicateItems[1].id)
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

    fireEvent.keyDown(input, { key: 'End' })

    await waitFor(() => {
      const lastOption = screen.getByRole('option', { name: 'Organization 999' })
      expect(lastOption.style.transform).toBe('translateY(53956px)')
    })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onToggleSelected).toHaveBeenCalledWith('Organization 999', true, false)
    expect(onToggleSelected).toHaveBeenCalledOnce()
  })

  it('restores the virtual scroll position when reopening the popup', () => {
    const manyOptions = Array.from({ length: 100 }, (_, index) => ({
      label: `Organization ${index}`,
      value: `organization-${index}`
    }))
    render(
      <FormItem>
        <Combobox
          aria-label='Select organization'
          options={manyOptions}
          toggleListButtonLabel='Toggle organizations'
        />
      </FormItem>
    )

    const input = screen.getByRole('combobox', { name: 'Select organization' })
    fireEvent.focus(input)
    const list = screen.getByRole('listbox') as HTMLDivElement
    list.scrollTop = 1000
    fireEvent.scroll(list)
    expect(list.scrollTop).toBe(1000)

    const toggleButton = screen.getByRole('button', { name: 'Toggle organizations' })
    fireEvent.click(toggleButton)
    expect(input.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(toggleButton)

    const reopenedList = screen.getByRole('listbox') as HTMLDivElement
    expect(reopenedList).not.toBe(list)
    expect(reopenedList.scrollTop).toBe(1000)
  })

  it('scrolls a selected single option into view when opening the popup', () => {
    const manyOptions = Array.from({ length: 100 }, (_, index) => ({
      label: `Organization ${index}`,
      value: `organization-${index}`
    }))
    const [selectedOption] = manyOptions.slice(80, 81)
    render(
      <FormItem>
        <Combobox aria-label='Select organization' options={manyOptions} selectedOptions={[selectedOption]} />
      </FormItem>
    )

    fireEvent.focus(screen.getByRole('combobox', { name: 'Select organization' }))

    const list = screen.getByRole('listbox') as HTMLDivElement
    expect(list.scrollTop).toBeGreaterThan(0)
    const selectedItem = screen.getByRole('option', { name: selectedOption.label })
    expect(selectedItem.getAttribute('aria-selected')).toBe('true')
  })
})
