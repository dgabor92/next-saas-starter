import { describe, it, expect, vi } from 'vitest'
import type { ComponentProps, ReactNode } from 'react'
import { render, screen } from '@testing-library/react'

// Mock Base UI packages
vi.mock('@base-ui/react/dialog', () => ({
  Dialog: {
    Root: ({ children, ...props }: ComponentProps<'div'>) => <div data-testid="dialog-root" {...props}>{children}</div>,
    Trigger: ({ children, ...props }: ComponentProps<'button'>) => <button data-testid="dialog-trigger" {...props}>{children}</button>,
    Portal: ({ children, ...props }: ComponentProps<'div'>) => <div data-testid="dialog-portal" {...props}>{children}</div>,
    Close: ({ children, render: renderFn, ...props }: ComponentProps<'button'> & { render?: ReactNode }) => {
      if (renderFn) return renderFn
      return <button data-testid="dialog-close" {...props}>{children}</button>
    },
    Backdrop: ({ children, ...props }: ComponentProps<'div'>) => <div data-testid="dialog-backdrop" {...props}>{children}</div>,
    Popup: ({ children, ...props }: ComponentProps<'div'>) => <div data-testid="dialog-popup" {...props}>{children}</div>,
    Title: ({ children, ...props }: ComponentProps<'h2'>) => <h2 data-testid="dialog-title" {...props}>{children}</h2>,
    Description: ({ children, ...props }: ComponentProps<'p'>) => <p data-testid="dialog-description" {...props}>{children}</p>,
  },
}))

vi.mock('@base-ui/react/tabs', () => ({
  Tabs: {
    Root: ({ children, ...props }: ComponentProps<'div'>) => <div data-testid="tabs-root" {...props}>{children}</div>,
    List: ({ children, ...props }: ComponentProps<'div'>) => <div data-testid="tabs-list" {...props}>{children}</div>,
    Tab: ({ children, ...props }: ComponentProps<'button'>) => <button data-testid="tabs-tab" {...props}>{children}</button>,
    Panel: ({ children, ...props }: ComponentProps<'div'>) => <div data-testid="tabs-panel" {...props}>{children}</div>,
  },
}))

vi.mock('@base-ui/react/tooltip', () => ({
  Tooltip: {
    Provider: ({ children, ...props }: ComponentProps<'div'>) => <div data-testid="tooltip-provider" {...props}>{children}</div>,
    Root: ({ children, ...props }: ComponentProps<'div'>) => <div data-testid="tooltip-root" {...props}>{children}</div>,
    Trigger: ({ children, ...props }: ComponentProps<'button'>) => <button data-testid="tooltip-trigger" {...props}>{children}</button>,
    Portal: ({ children, ...props }: ComponentProps<'div'>) => <div data-testid="tooltip-portal" {...props}>{children}</div>,
    Positioner: ({ children, ...props }: ComponentProps<'div'>) => <div data-testid="tooltip-positioner" {...props}>{children}</div>,
    Popup: ({ children, ...props }: ComponentProps<'div'>) => <div data-testid="tooltip-popup" {...props}>{children}</div>,
    Arrow: (props: ComponentProps<'div'>) => <div data-testid="tooltip-arrow" {...props} />,
  },
}))

vi.mock('@base-ui/react/menu', () => ({
  Menu: {
    Root: ({ children, ...props }: ComponentProps<'div'>) => <div data-testid="menu-root" {...props}>{children}</div>,
    Trigger: ({ children, ...props }: ComponentProps<'button'>) => <button data-testid="menu-trigger" {...props}>{children}</button>,
    Portal: ({ children, ...props }: ComponentProps<'div'>) => <div data-testid="menu-portal" {...props}>{children}</div>,
    Positioner: ({ children, ...props }: ComponentProps<'div'>) => <div data-testid="menu-positioner" {...props}>{children}</div>,
    Popup: ({ children, ...props }: ComponentProps<'div'>) => <div data-testid="menu-popup" {...props}>{children}</div>,
    Group: ({ children, ...props }: ComponentProps<'div'>) => <div data-testid="menu-group" {...props}>{children}</div>,
    GroupLabel: ({ children, ...props }: ComponentProps<'label'>) => <label data-testid="menu-group-label" {...props}>{children}</label>,
    Item: ({ children, ...props }: ComponentProps<'button'>) => <button data-testid="menu-item" {...props}>{children}</button>,
    SubmenuRoot: ({ children, ...props }: ComponentProps<'div'>) => <div data-testid="menu-submenu-root" {...props}>{children}</div>,
    SubmenuTrigger: ({ children, ...props }: ComponentProps<'button'>) => <button data-testid="menu-submenu-trigger" {...props}>{children}</button>,
    Separator: (props: ComponentProps<'hr'>) => <hr data-testid="menu-separator" {...props} />,
    CheckboxItem: ({ children, ...props }: ComponentProps<'button'>) => <button data-testid="menu-checkbox-item" {...props}>{children}</button>,
    CheckboxItemIndicator: ({ children, ...props }: ComponentProps<'span'>) => <span data-testid="menu-checkbox-indicator" {...props}>{children}</span>,
    RadioGroup: ({ children, ...props }: ComponentProps<'div'>) => <div data-testid="menu-radio-group" {...props}>{children}</div>,
    RadioItem: ({ children, ...props }: ComponentProps<'button'>) => <button data-testid="menu-radio-item" {...props}>{children}</button>,
    RadioItemIndicator: ({ children, ...props }: ComponentProps<'span'>) => <span data-testid="menu-radio-indicator" {...props}>{children}</span>,
  },
}))

vi.mock('lucide-react', () => ({
  XIcon: () => <span data-testid="x-icon">✕</span>,
  ChevronRightIcon: () => <span data-testid="chevron-right-icon">›</span>,
  CheckIcon: () => <span data-testid="check-icon">✓</span>,
}))

vi.mock('@/lib/utils', () => ({
  cn: (...classes: unknown[]) => classes.filter(Boolean).join(' '),
}))

import {
  Dialog,
  DialogTrigger,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'

import {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'

import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@/components/ui/tabs'

import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from '@/components/ui/tooltip'

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'

describe('Dialog Wrapper', () => {
  it('renders Dialog root component', () => {
    render(
      <Dialog>
        <div>Dialog content</div>
      </Dialog>
    )

    expect(screen.getByTestId('dialog-root')).toBeInTheDocument()
  })

  it('renders DialogTrigger', () => {
    render(
      <Dialog>
        <DialogTrigger>Open Dialog</DialogTrigger>
      </Dialog>
    )

    expect(screen.getByRole('button', { name: /open dialog/i })).toBeInTheDocument()
  })

  it('renders DialogContent with header and description', () => {
    render(
      <Dialog>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dialog Title</DialogTitle>
            <DialogDescription>Dialog description text</DialogDescription>
          </DialogHeader>
          <div>Content</div>
        </DialogContent>
      </Dialog>
    )

    expect(screen.getByText('Dialog Title')).toBeInTheDocument()
    expect(screen.getByText('Dialog description text')).toBeInTheDocument()
  })

  it('renders DialogFooter', () => {
    render(
      <Dialog>
        <DialogContent>
          <DialogFooter>Footer content</DialogFooter>
        </DialogContent>
      </Dialog>
    )

    expect(screen.getByText('Footer content')).toBeInTheDocument()
  })

  it('renders DialogClose', () => {
    render(
      <Dialog>
        <DialogClose>Close</DialogClose>
      </Dialog>
    )

    expect(screen.getByTestId('dialog-close')).toBeInTheDocument()
  })
})

describe('Sheet Wrapper', () => {
  it('renders Sheet root component', () => {
    render(
      <Sheet>
        <div>Sheet content</div>
      </Sheet>
    )

    expect(screen.getByText('Sheet content')).toBeInTheDocument()
  })

  it('renders SheetTrigger', () => {
    render(
      <Sheet>
        <SheetTrigger>Open Sheet</SheetTrigger>
      </Sheet>
    )

    expect(screen.getByRole('button', { name: /open sheet/i })).toBeInTheDocument()
  })

  it('renders SheetContent with sides', () => {
    const { rerender } = render(
      <Sheet>
        <SheetContent side="right">Right content</SheetContent>
      </Sheet>
    )

    expect(screen.getByText('Right content')).toBeInTheDocument()

    rerender(
      <Sheet>
        <SheetContent side="left">Left content</SheetContent>
      </Sheet>
    )

    expect(screen.getByText('Left content')).toBeInTheDocument()
  })

  it('renders SheetHeader and SheetFooter', () => {
    render(
      <Sheet>
        <SheetContent>
          <SheetHeader>Header</SheetHeader>
          <SheetFooter>Footer</SheetFooter>
        </SheetContent>
      </Sheet>
    )

    expect(screen.getByText('Header')).toBeInTheDocument()
    expect(screen.getByText('Footer')).toBeInTheDocument()
  })

  it('renders SheetTitle and SheetDescription', () => {
    render(
      <Sheet>
        <SheetContent>
          <SheetTitle>Sheet Title</SheetTitle>
          <SheetDescription>Sheet description</SheetDescription>
        </SheetContent>
      </Sheet>
    )

    expect(screen.getByText('Sheet Title')).toBeInTheDocument()
    expect(screen.getByText('Sheet description')).toBeInTheDocument()
  })

  it('renders SheetClose', () => {
    render(
      <Sheet>
        <SheetClose>Close Sheet</SheetClose>
      </Sheet>
    )

    expect(screen.getByTestId('dialog-close')).toBeInTheDocument()
  })
})

describe('Tabs Wrapper', () => {
  it('renders Tabs root component', () => {
    render(
      <Tabs>
        <div>Tabs content</div>
      </Tabs>
    )

    expect(screen.getByTestId('tabs-root')).toBeInTheDocument()
  })

  it('renders TabsList with TabsTrigger items', () => {
    render(
      <Tabs>
        <TabsList>
          <TabsTrigger value="tab1">Tab 1</TabsTrigger>
          <TabsTrigger value="tab2">Tab 2</TabsTrigger>
        </TabsList>
      </Tabs>
    )

    expect(screen.getByRole('button', { name: /tab 1/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /tab 2/i })).toBeInTheDocument()
  })

  it('renders TabsContent panels', () => {
    render(
      <Tabs>
        <TabsList>
          <TabsTrigger value="tab1">Tab 1</TabsTrigger>
        </TabsList>
        <TabsContent value="tab1">Content 1</TabsContent>
        <TabsContent value="tab2">Content 2</TabsContent>
      </Tabs>
    )

    expect(screen.getByText('Content 1')).toBeInTheDocument()
    expect(screen.getByText('Content 2')).toBeInTheDocument()
  })

  it('supports orientation prop', () => {
    const { rerender } = render(
      <Tabs orientation="horizontal">
        <div>Horizontal tabs</div>
      </Tabs>
    )

    expect(screen.getByTestId('tabs-root')).toHaveAttribute('data-orientation', 'horizontal')

    rerender(
      <Tabs orientation="vertical">
        <div>Vertical tabs</div>
      </Tabs>
    )

    expect(screen.getByTestId('tabs-root')).toHaveAttribute('data-orientation', 'vertical')
  })
})

describe('Tooltip Wrapper', () => {
  it('renders TooltipProvider', () => {
    render(
      <TooltipProvider>
        <div>Tooltip content</div>
      </TooltipProvider>
    )

    expect(screen.getByTestId('tooltip-provider')).toBeInTheDocument()
  })

  it('renders Tooltip with Trigger', () => {
    render(
      <Tooltip>
        <TooltipTrigger>Hover me</TooltipTrigger>
        <TooltipContent>Tooltip text</TooltipContent>
      </Tooltip>
    )

    expect(screen.getByRole('button', { name: /hover me/i })).toBeInTheDocument()
  })

  it('renders TooltipContent with customizable side', () => {
    const { rerender } = render(
      <Tooltip>
        <TooltipTrigger>Hover</TooltipTrigger>
        <TooltipContent side="top">Top tooltip</TooltipContent>
      </Tooltip>
    )

    expect(screen.getByText('Top tooltip')).toBeInTheDocument()

    rerender(
      <Tooltip>
        <TooltipTrigger>Hover</TooltipTrigger>
        <TooltipContent side="bottom">Bottom tooltip</TooltipContent>
      </Tooltip>
    )

    expect(screen.getByText('Bottom tooltip')).toBeInTheDocument()
  })

  it('supports align and offset props', () => {
    render(
      <Tooltip>
        <TooltipTrigger>Hover</TooltipTrigger>
        <TooltipContent align="center" alignOffset={5} sideOffset={10}>
          Positioned tooltip
        </TooltipContent>
      </Tooltip>
    )

    expect(screen.getByText('Positioned tooltip')).toBeInTheDocument()
  })
})

describe('DropdownMenu Wrapper', () => {
  it('renders DropdownMenu root', () => {
    render(
      <DropdownMenu>
        <div>Menu content</div>
      </DropdownMenu>
    )

    expect(screen.getByTestId('menu-root')).toBeInTheDocument()
  })

  it('renders DropdownMenuTrigger', () => {
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Open Menu</DropdownMenuTrigger>
        <DropdownMenuContent>Menu</DropdownMenuContent>
      </DropdownMenu>
    )

    expect(screen.getByRole('button', { name: /open menu/i })).toBeInTheDocument()
  })

  it('renders DropdownMenuContent with items', () => {
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Item 1</DropdownMenuItem>
          <DropdownMenuItem>Item 2</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )

    expect(screen.getByText('Item 1')).toBeInTheDocument()
    expect(screen.getByText('Item 2')).toBeInTheDocument()
  })

  it('renders DropdownMenuLabel and DropdownMenuSeparator', () => {
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>Group Label</DropdownMenuLabel>
          <DropdownMenuItem>Item</DropdownMenuItem>
          <DropdownMenuSeparator />
        </DropdownMenuContent>
      </DropdownMenu>
    )

    expect(screen.getByText('Group Label')).toBeInTheDocument()
    expect(screen.getByTestId('menu-separator')).toBeInTheDocument()
  })

  it('supports alignment and positioning', () => {
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent align="end" side="bottom">
          Positioned menu
        </DropdownMenuContent>
      </DropdownMenu>
    )

    expect(screen.getByText('Positioned menu')).toBeInTheDocument()
  })
})
