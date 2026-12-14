import { fireEvent, render, screen } from '@testing-library/react'
import React from 'react'
import { describe, expect, it } from 'vitest'
import { FormItem } from '../form-item'
import Combobox from './ComboboxProvider'

describe('Combobox', () => {
  it('applies a custom class name to the dropdown list', () => {
    render(
      <FormItem>
        <Combobox options={['Option']} listClassName='custom-list' />
      </FormItem>
    )

    const list = document.querySelector('.eds-combobox__list')

    expect(list?.classList.contains('custom-list')).toBe(true)
  })

  it('only renders options near the visible viewport', () => {
    render(
      <FormItem>
        <Combobox
          options={Array.from({ length: 1000 }, (_, index) => `Option ${index}`)}
          noResultsLabel='No results'
        />
      </FormItem>
    )

    fireEvent.focus(screen.getByRole('combobox'))

    expect(screen.getAllByRole('option')).toHaveLength(10)
    expect(screen.getAllByRole('option')[0].getAttribute('aria-setsize')).toBe('1000')
    expect(screen.getAllByRole('option')[0].getAttribute('aria-posinset')).toBe('1')
  })

  it('keeps duplicate options uniquely focused', () => {
    render(
      <FormItem>
        <Combobox
          options={[
            { label: 'Duplicate', value: 'same' },
            { label: 'Duplicate', value: 'same' }
          ]}
          noResultsLabel='No results'
        />
      </FormItem>
    )

    fireEvent.focus(screen.getByRole('combobox'))
    const options = screen.getAllByRole('option')
    fireEvent.mouseMove(options[0])

    expect(options[0].classList.contains('eds-combobox__list-item--focus')).toBe(true)
    expect(options[1].classList.contains('eds-combobox__list-item--focus')).toBe(false)
    expect(options[0].id).not.toBe(options[1].id)
  })

  it('filters options by a controlled value that changes from outside', () => {
    const options = [
      { label: 'Acme AS', value: '123' },
      { label: 'Beta AS', value: '456' }
    ]
    const renderCombobox = (value: string) => (
      <FormItem>
        <Combobox options={options} value={value} onChange={() => {}} noResultsLabel='No results' />
      </FormItem>
    )
    const { rerender } = render(renderCombobox('123'))

    rerender(renderCombobox('Acme AS'))
    fireEvent.focus(screen.getByRole('combobox'))

    expect(screen.getAllByRole('option')).toHaveLength(1)
    expect(screen.getByRole('option', { name: 'Acme AS' })).toBeTruthy()
  })

  it('supports keyboard navigation to virtualized options', () => {
    render(
      <FormItem>
        <Combobox
          options={Array.from({ length: 1000 }, (_, index) => `Option ${index}`)}
          noResultsLabel='No results'
        />
      </FormItem>
    )

    const input = screen.getByRole('combobox')
    fireEvent.focus(input)
    fireEvent.keyUp(input, { key: 'End' })

    expect(input.getAttribute('aria-activedescendant')).toContain('option-999')
    expect(document.body.contains(screen.getByText('Option 999'))).toBe(true)
  })

  const entityOptions = [
    { label: 'Firma AS (111 111 111)', value: '111111111', description: 'Hovedenhet' },
    { label: 'Firma AS (333 333 333)', value: '333333333', description: 'Underenhet' },
    { label: 'Annen AS (222 222 222)', value: '222222222' }
  ]

  it('renders a description below the label and links it to the option', () => {
    render(
      <FormItem>
        <Combobox options={entityOptions} noResultsLabel='No results' />
      </FormItem>
    )

    fireEvent.focus(screen.getByRole('combobox'))
    const option = screen.getByRole('option', { name: 'Firma AS (111 111 111)' })
    const description = screen.getByText('Hovedenhet')

    expect(option.contains(description)).toBe(true)
    expect(description.classList.contains('eds-combobox__list-item-description')).toBe(true)
    expect(option.getAttribute('aria-describedby')).toBe(description.id)
    expect(document.querySelectorAll(`[id="${description.id}"]`)).toHaveLength(1)
    expect(option.style.height).toBe('64px')
  })

  it('keeps options without a description unchanged', () => {
    render(
      <FormItem>
        <Combobox options={entityOptions} noResultsLabel='No results' />
      </FormItem>
    )

    fireEvent.focus(screen.getByRole('combobox'))
    const option = screen.getByRole('option', { name: 'Annen AS (222 222 222)' })

    expect(option.hasAttribute('aria-describedby')).toBe(false)
    expect(option.hasAttribute('aria-labelledby')).toBe(false)
    expect(option.querySelector('.eds-combobox__list-item-text')).toBeNull()
    expect(option.style.height).toBe('44px')
    expect(option.style.transform).toBe('translateY(128px)')
  })

  it('filters options by description', () => {
    render(
      <FormItem>
        <Combobox options={entityOptions} noResultsLabel='No results' />
      </FormItem>
    )

    const input = screen.getByRole('combobox')
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: 'under' } })

    expect(screen.getAllByRole('option')).toHaveLength(1)
    expect(screen.getByRole('option', { name: 'Firma AS (333 333 333)' })).toBeTruthy()
  })

  it('does not autocomplete the label of an option that matches only by description', () => {
    render(
      <FormItem>
        <Combobox options={entityOptions} noResultsLabel='No results' shouldAutocomplete />
      </FormItem>
    )

    const input = screen.getByRole('combobox') as HTMLInputElement
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: 'Under' } })

    expect(input.value).toBe('Under')
  })

  it('scrolls to an option below rows with a description', () => {
    render(
      <FormItem>
        <Combobox
          options={Array.from({ length: 100 }, (_, index) => ({
            label: `Option ${index}`,
            value: `${index}`,
            description: index % 2 === 0 ? 'Description' : undefined
          }))}
          noResultsLabel='No results'
        />
      </FormItem>
    )

    const input = screen.getByRole('combobox')
    fireEvent.focus(input)
    fireEvent.keyUp(input, { key: 'End' })

    const lastOption = screen.getByRole('option', { name: 'Option 99' })
    expect(input.getAttribute('aria-activedescendant')).toBe(lastOption.id)
    expect(lastOption.style.transform).toBe(`translateY(${50 * 64 + 49 * 44}px)`)
    expect(lastOption.getAttribute('aria-posinset')).toBe('100')
    expect(lastOption.getAttribute('aria-setsize')).toBe('100')
    expect((screen.getByRole('listbox') as HTMLElement).style.height).toBe(`${50 * 64 + 50 * 44}px`)
  })
})
