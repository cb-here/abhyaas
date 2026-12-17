import { Bug, Info, Lightbulb, TriangleAlert } from 'lucide-react'

import { CodeBlock } from '@/components/chapter/code-block'
import { Disclosure } from '@/components/chapter/disclosure'
import { RichText } from '@/components/chapter/rich-text'

import type { Block } from '@/content/types'

import { slugify } from '@/lib/slugify'

type BlockOf<T extends Block['type']> = Extract<Block, { type: T }>

const PANEL = 'bg-card overflow-hidden rounded-md border'

const CALLOUT_ICONS = { tip: Lightbulb, warn: TriangleAlert, bug: Bug, info: Info }

const Table = ({ head, rows }: BlockOf<'table'>) => (
  <div
    tabIndex={0}
    role='region'
    aria-label={`Table: ${head.join(', ')}`}
    className='focus-visible:ring-ring/50 relative overflow-x-auto outline-none focus-visible:ring-3'
  >
    <table className='w-full border-collapse text-left'>
      <thead>
        <tr className='border-foreground border-b-2'>
          {head.map(cell => (
            <th key={cell} scope='col' className='py-2 pr-5 align-bottom font-semibold last:pr-0'>
              {cell}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index} className='border-b'>
            {row.map((cell, column) => (
              <td key={column} className='py-3 pr-5 align-top leading-relaxed last:pr-0'>
                <RichText text={cell} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

const Callout = ({ tone, title, text }: BlockOf<'callout'>) => {
  const Icon = CALLOUT_ICONS[tone]

  return (
    <aside className='bg-muted flex gap-4 rounded-md p-5'>
      <Icon aria-hidden className='mt-1 size-5 shrink-0' />
      <div className='min-w-0'>
        <p className='font-semibold'>
          <RichText text={title} />
        </p>
        <p className='mt-1 leading-relaxed'>
          <RichText text={text} />
        </p>
      </div>
    </aside>
  )
}

const Story = ({ icon, title, lines, moral }: BlockOf<'story'>) => (
  <section className={`${PANEL} rounded-tr-[3rem]`}>
    <div className='p-5 sm:p-7'>
      <h3 className='font-display pr-8 text-xl font-bold'>
        <span aria-hidden>{icon}</span> {title}
      </h3>
      <div className='mt-4 space-y-3'>
        {lines.map(([speaker, line], index) => (
          <p key={index} className='leading-relaxed'>
            <span className='font-semibold'>
              <RichText text={speaker} />
              {line ? ': ' : ''}
            </span>
            {line && <RichText text={line} />}
          </p>
        ))}
      </div>
    </div>
    <p className='border-t p-5 leading-relaxed sm:px-7'>
      <RichText text={moral} />
    </p>
  </section>
)

const Detective = ({ cases }: BlockOf<'detective'>) => (
  <div className={`${PANEL} divide-y`}>
    {cases.map(({ symptom, cause, fix }) => (
      <Disclosure key={symptom} summary={<RichText text={symptom} />}>
        <dl className='space-y-3 px-4 pt-1 pb-5 leading-relaxed sm:px-5'>
          <div>
            <dt className='font-semibold'>Cause</dt>
            <dd>
              <RichText text={cause} />
            </dd>
          </div>
          <div>
            <dt className='font-semibold'>Fix</dt>
            <dd>
              <RichText text={fix} />
            </dd>
          </div>
        </dl>
      </Disclosure>
    ))}
  </div>
)

const Spot = ({ title, code, answer }: BlockOf<'spot'>) => (
  <section>
    <h3 className='mb-3 font-semibold'>
      Spot the bug: <RichText text={title} />
    </h3>
    <CodeBlock files={[{ name: 'Find it before you open the answer', code, language: 'python' }]} />
    <div className={`${PANEL} mt-3`}>
      <Disclosure summary='Show the answer'>
        <p className='px-4 pt-1 pb-5 leading-relaxed sm:px-5'>
          <RichText text={answer} />
        </p>
      </Disclosure>
    </div>
  </section>
)

type BlockViewProps = {
  block: Block
  files: Record<string, string>
}

export const BlockView = ({ block, files }: BlockViewProps) => {
  switch (block.type) {
    case 'h2':
      return (
        <h2 id={slugify(block.text)} className='font-display pt-8 text-3xl leading-tight font-bold wrap-anywhere'>
          <RichText text={block.text} />
        </h2>
      )
    case 'h3':
      return (
        <h3 className='font-display pt-3 text-xl font-bold'>
          <RichText text={block.text} />
        </h3>
      )
    case 'p':
      return (
        <p className='leading-relaxed'>
          <RichText text={block.text} />
        </p>
      )
    case 'list':
      return (
        <ul className='marker:text-muted-foreground list-disc space-y-2.5 pl-5 leading-relaxed'>
          {block.items.map(item => (
            <li key={item}>
              <RichText text={item} />
            </li>
          ))}
        </ul>
      )
    case 'table':
      return <Table {...block} />
    case 'callout':
      return <Callout {...block} />
    case 'diagram':
      return (
        <pre
          tabIndex={0}
          role='region'
          aria-label='Diagram'
          className={`${PANEL} focus-visible:ring-ring/50 overflow-x-auto p-4 font-mono text-xs leading-normal outline-none focus-visible:ring-3 sm:p-5`}
        >
          {block.text}
        </pre>
      )
    case 'snippet':
      return <CodeBlock files={[{ name: block.title, code: block.code, language: block.lang }]} />
    case 'files':
      return (
        <section>
          <h3 className='mb-3 font-semibold'>
            <RichText text={block.title} />
          </h3>
          <CodeBlock
            files={block.paths.map(path => {
              const code = files[path]

              if (code === undefined) throw new Error(`${path} is missing from code.json, run pnpm sync`)

              return { name: path, code, language: 'python' }
            })}
          />
        </section>
      )
    case 'story':
      return <Story {...block} />
    case 'detective':
      return <Detective {...block} />
    case 'spot':
      return <Spot {...block} />
  }
}
