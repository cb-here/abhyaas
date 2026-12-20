import { CodeViewer } from '@/components/chapter/code-viewer'

import { highlight } from '@/lib/highlight'

type CodeFile = {
  name: string
  code: string
  language: 'python' | 'toml' | 'typescript'
}

const tabLabel = (path: string) => {
  const parts = path.split('/')
  const file = parts.at(-1) ?? path

  if (parts.includes('versions')) return file.replace(/^[0-9a-f]{12}_/, '')

  return parts.slice(-2).join('/')
}

export const CodeBlock = ({ files }: { files: CodeFile[] }) => {
  return (
    <CodeViewer
      files={files.map(({ name, code, language }) => ({
        name,
        label: tabLabel(name),
        code,
        html: highlight(code, language)
      }))}
    />
  )
}
