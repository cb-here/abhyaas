import * as supportAgent from '@/content/support-agent'

import type { ChapterContent, QuizItem } from '@/content/types'

export type Topic = {
  slug: string
  title: string
  description: string
  stack: string[]
  milestones: { done: number; total: number }
  chapters: ChapterContent[]
  quiz: QuizItem[]
  files: Record<string, string>
}

export const topics: Topic[] = [
  {
    slug: 'support-agent',
    title: 'AI support agent',
    description:
      'A support bot for an Indian electronics store. It looks up real orders, waits for a manager before any refund, and hands the chat to a human when it gets stuck.',
    stack: ['FastAPI', 'LangGraph', 'Postgres', 'SQLAlchemy', 'React'],
    milestones: { done: 7, total: 8 },
    chapters: supportAgent.chapters,
    quiz: supportAgent.quiz,
    files: supportAgent.files
  }
]

export const getTopic = (slug: string) => topics.find(topic => topic.slug === slug)

export const milestoneNumber = (chapterId: string) => {
  const match = /^m(\d+)$/.exec(chapterId)

  return match ? Number(match[1]) : null
}
