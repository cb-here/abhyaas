import type { ChapterContent } from '@/content/types'

import { habits } from './chapters/habits'
import { m1 } from './chapters/m1'
import { m2 } from './chapters/m2'
import { m3 } from './chapters/m3'
import { m4 } from './chapters/m4'
import { m5 } from './chapters/m5'
import { m6 } from './chapters/m6'
import { m7 } from './chapters/m7'
import { overview } from './chapters/overview'
import code from './code.json'

export { quiz } from './quiz'

export const chapters: ChapterContent[] = [overview, m1, m2, m3, m4, m5, m6, m7, habits]

export const files: Record<string, string> = code.files
