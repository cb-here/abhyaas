import type { ReactNode } from 'react'

const TOKEN = /([(“]*`[^`]+`[.,;:?!)”’]*|\*\*.+?\*\*|\*[^*\s][^*]*\*)/g
const CODE = /^([(“]*)`([^`]+)`(.*)$/

const parse = (text: string): ReactNode[] =>
  text.split(TOKEN).map((part, index) => {
    if (index % 2 === 0) return part

    const code = CODE.exec(part)

    if (code) {
      const [, before, value, after] = code

      return (
        <span key={index} className='whitespace-nowrap'>
          {before}
          <code className='bg-muted inline-block max-w-full rounded px-1.5 font-mono text-[0.85em] leading-normal wrap-break-word whitespace-normal in-[td]:max-w-none in-[td]:whitespace-nowrap'>
            {value}
          </code>
          {after}
        </span>
      )
    }

    if (part.startsWith('**')) return <strong key={index}>{parse(part.slice(2, -2))}</strong>

    return <em key={index}>{parse(part.slice(1, -1))}</em>
  })

export const RichText = ({ text }: { text: string }) => <>{parse(text)}</>
