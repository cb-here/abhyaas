'use client'

import { useState } from 'react'

import { Tabs } from 'radix-ui'

import { CopyButton } from '@/components/chapter/copy-button'

import { cn } from '@/lib/utils'

type ViewerFile = {
  name: string
  label: string
  code: string
  html: string
}

const PREVIEW_LINES = 24

const CodePanel = ({ name, code, html }: ViewerFile) => {
  const [expanded, setExpanded] = useState(false)
  const lines = code.split('\n').length
  const long = lines > PREVIEW_LINES + 6

  return (
    <>
      <div className='flex items-center justify-between gap-3 py-1 pr-1 pl-4'>
        <p className='text-code-muted min-w-0 py-2 font-mono text-xs wrap-anywhere'>{name}</p>
        <CopyButton key={name} text={code} />
      </div>
      <div
        tabIndex={0}
        role='region'
        aria-label={`Code: ${name}`}
        className={cn(
          'focus-visible:ring-code-muted overflow-x-auto overflow-y-hidden font-mono text-sm leading-6 outline-none focus-visible:ring-3 focus-visible:ring-inset',
          long && !expanded && 'max-h-[36rem]'
        )}
      >
        <div className='flex w-max min-w-full pb-4'>
          <pre aria-hidden className='bg-code text-code-muted sticky left-0 shrink-0 pr-4 pl-4 text-right select-none'>
            {Array.from({ length: lines }, (_, index) => index + 1).join('\n')}
          </pre>
          <pre className='pr-6'>
            <code dangerouslySetInnerHTML={{ __html: html }} />
          </pre>
        </div>
      </div>
      {long && (
        <button
          type='button'
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className='border-code-border hover:bg-code-border focus-visible:ring-code-muted min-h-12 w-full border-t px-4 text-sm font-semibold outline-none focus-visible:ring-3 focus-visible:ring-inset'
        >
          {expanded ? 'Show less' : `Show all ${lines} lines`}
        </button>
      )}
    </>
  )
}

export const CodeViewer = ({ files }: { files: ViewerFile[] }) => {
  const shell = 'bg-code text-code-foreground overflow-hidden rounded-md border'

  if (files.length === 1) {
    return (
      <div className={shell}>
        <CodePanel {...files[0]} />
      </div>
    )
  }

  return (
    <Tabs.Root defaultValue={files[0].name} className={shell}>
      <Tabs.List aria-label='Files' className='border-code-border flex flex-wrap gap-1 border-b p-2'>
        {files.map(({ name, label }) => (
          <Tabs.Trigger
            key={name}
            value={name}
            className='text-code-muted hover:text-code-foreground focus-visible:ring-code-muted data-[state=active]:bg-code-foreground data-[state=active]:text-code min-h-9 max-w-full rounded-sm px-3 py-1.5 text-left font-mono text-xs wrap-anywhere outline-none focus-visible:ring-3'
          >
            {label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {files.map(file => (
        <Tabs.Content key={file.name} value={file.name} tabIndex={-1}>
          <CodePanel {...file} />
        </Tabs.Content>
      ))}
    </Tabs.Root>
  )
}
