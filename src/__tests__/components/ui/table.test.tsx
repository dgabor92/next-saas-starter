import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
} from '@/components/ui/table'

describe('Table', () => {
  it('renders table container', () => {
    const { container } = render(
      <Table>
        <tr><td>Cell</td></tr>
      </Table>
    )
    const tableContainer = container.querySelector('[data-slot="table-container"]')

    expect(tableContainer).toBeInTheDocument()
  })

  it('renders table element', () => {
    const { container } = render(
      <Table>
        <tr><td>Cell</td></tr>
      </Table>
    )
    const table = container.querySelector('[data-slot="table"]')

    expect(table).toBeInTheDocument()
    expect(table?.tagName).toBe('TABLE')
  })

  it('renders table with custom className', () => {
    const { container } = render(
      <Table className="custom-table">
        <tr><td>Cell</td></tr>
      </Table>
    )
    const table = container.querySelector('[data-slot="table"]')

    expect(table).toHaveClass('custom-table')
  })
})

describe('TableHeader', () => {
  it('renders table header', () => {
    const { container } = render(
      <table>
        <TableHeader>
          <tr><th>Header 1</th></tr>
        </TableHeader>
      </table>
    )
    const header = container.querySelector('[data-slot="table-header"]')

    expect(header).toBeInTheDocument()
    expect(header?.tagName).toBe('THEAD')
  })

  it('renders table header with custom className', () => {
    const { container } = render(
      <table>
        <TableHeader className="custom-header">
          <tr><th>Header</th></tr>
        </TableHeader>
      </table>
    )
    const header = container.querySelector('[data-slot="table-header"]')

    expect(header).toHaveClass('custom-header')
  })
})

describe('TableBody', () => {
  it('renders table body', () => {
    const { container } = render(
      <table>
        <TableBody>
          <tr><td>Cell</td></tr>
        </TableBody>
      </table>
    )
    const body = container.querySelector('[data-slot="table-body"]')

    expect(body).toBeInTheDocument()
    expect(body?.tagName).toBe('TBODY')
  })

  it('renders table body with custom className', () => {
    const { container } = render(
      <table>
        <TableBody className="custom-body">
          <tr><td>Cell</td></tr>
        </TableBody>
      </table>
    )
    const body = container.querySelector('[data-slot="table-body"]')

    expect(body).toHaveClass('custom-body')
  })
})

describe('TableFooter', () => {
  it('renders table footer', () => {
    const { container } = render(
      <table>
        <TableFooter>
          <tr><td>Total</td></tr>
        </TableFooter>
      </table>
    )
    const footer = container.querySelector('[data-slot="table-footer"]')

    expect(footer).toBeInTheDocument()
    expect(footer?.tagName).toBe('TFOOT')
  })

  it('renders table footer with custom className', () => {
    const { container } = render(
      <table>
        <TableFooter className="custom-footer">
          <tr><td>Total</td></tr>
        </TableFooter>
      </table>
    )
    const footer = container.querySelector('[data-slot="table-footer"]')

    expect(footer).toHaveClass('custom-footer')
  })
})

describe('TableRow', () => {
  it('renders table row', () => {
    const { container } = render(
      <table>
        <tbody>
          <TableRow>
            <td>Cell</td>
          </TableRow>
        </tbody>
      </table>
    )
    const row = container.querySelector('[data-slot="table-row"]')

    expect(row).toBeInTheDocument()
    expect(row?.tagName).toBe('TR')
  })

  it('renders table row with custom className', () => {
    const { container } = render(
      <table>
        <tbody>
          <TableRow className="custom-row">
            <td>Cell</td>
          </TableRow>
        </tbody>
      </table>
    )
    const row = container.querySelector('[data-slot="table-row"]')

    expect(row).toHaveClass('custom-row')
  })
})

describe('TableHead', () => {
  it('renders table head', () => {
    const { container } = render(
      <table>
        <thead>
          <tr>
            <TableHead>Column Header</TableHead>
          </tr>
        </thead>
      </table>
    )
    const head = container.querySelector('[data-slot="table-head"]')

    expect(head).toBeInTheDocument()
    expect(head?.tagName).toBe('TH')
    expect(screen.getByText('Column Header')).toBeInTheDocument()
  })

  it('renders table head with custom className', () => {
    const { container } = render(
      <table>
        <thead>
          <tr>
            <TableHead className="custom-head">Header</TableHead>
          </tr>
        </thead>
      </table>
    )
    const head = container.querySelector('[data-slot="table-head"]')

    expect(head).toHaveClass('custom-head')
  })
})

describe('TableCell', () => {
  it('renders table cell', () => {
    const { container } = render(
      <table>
        <tbody>
          <tr>
            <TableCell>Cell content</TableCell>
          </tr>
        </tbody>
      </table>
    )
    const cell = container.querySelector('[data-slot="table-cell"]')

    expect(cell).toBeInTheDocument()
    expect(cell?.tagName).toBe('TD')
    expect(screen.getByText('Cell content')).toBeInTheDocument()
  })

  it('renders table cell with custom className', () => {
    const { container } = render(
      <table>
        <tbody>
          <tr>
            <TableCell className="custom-cell">Cell</TableCell>
          </tr>
        </tbody>
      </table>
    )
    const cell = container.querySelector('[data-slot="table-cell"]')

    expect(cell).toHaveClass('custom-cell')
  })
})

describe('TableCaption', () => {
  it('renders table caption', () => {
    const { container } = render(
      <table>
        <TableCaption>Table description</TableCaption>
      </table>
    )
    const caption = container.querySelector('[data-slot="table-caption"]')

    expect(caption).toBeInTheDocument()
    expect(caption?.tagName).toBe('CAPTION')
    expect(screen.getByText('Table description')).toBeInTheDocument()
  })

  it('renders table caption with custom className', () => {
    const { container } = render(
      <table>
        <TableCaption className="custom-caption">Caption</TableCaption>
      </table>
    )
    const caption = container.querySelector('[data-slot="table-caption"]')

    expect(caption).toHaveClass('custom-caption')
  })
})

describe('Table composition', () => {
  it('renders complete table structure', () => {
    const { container } = render(
      <Table>
        <TableCaption>Employee data</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>John Doe</TableCell>
            <TableCell>john@example.com</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Jane Smith</TableCell>
            <TableCell>jane@example.com</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell>Total: 2</TableCell>
            <TableCell></TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    )

    const table = container.querySelector('[data-slot="table"]')
    const caption = container.querySelector('[data-slot="table-caption"]')
    const header = container.querySelector('[data-slot="table-header"]')
    const body = container.querySelector('[data-slot="table-body"]')
    const footer = container.querySelector('[data-slot="table-footer"]')

    expect(table).toBeInTheDocument()
    expect(caption).toBeInTheDocument()
    expect(header).toBeInTheDocument()
    expect(body).toBeInTheDocument()
    expect(footer).toBeInTheDocument()

    expect(screen.getByText('Employee data')).toBeInTheDocument()
    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('jane@example.com')).toBeInTheDocument()
  })
})
