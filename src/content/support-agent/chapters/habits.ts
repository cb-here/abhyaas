import type { ChapterContent } from '@/content/types'

export const habits: ChapterContent = {
  id: 'habits',
  title: 'Habits that keep coming back',
  summary: 'Milestone badalte hain, aadatein wahi rehti hain. Yeh list interview se pehle ek baar zaroor padhna. ☕',
  blocks: [
    {
      type: 'h2',
      text: 'Habits that keep coming back'
    },
    {
      type: 'table',
      head: ['Habit', 'Where we used it'],
      rows: [
        ['**Fail loudly**', "No default for `APP_ENV`; TRUNCATE without CASCADE; `Literal['dev','prod']`."],
        ['**The DB is the final guard**', 'CHECKs on status, dates, quantities; enum CHECKs; RESTRICT.'],
        ['**One source of truth**', '`RETURN_WINDOW_DAYS`; no stored totals; no copied `customer_id`.'],
        ['**Code decides, LLM talks**', '`total_paise`, refund eligibility.'],
        ["**Verify, don't trust logs**", 'The empty migration; the thread_id test.'],
        ['**Test the edges**', 'Exactly 5 days vs +1 second; 151 vs 150 tokens; quantity 0 and −1.'],
        ['**Small steps**', 'Repository → tool → graph → API, each tested alone.'],
        ['**Exact ids, not fuzzy names**', '`request_refund(order_item_id)` instead of a product name.'],
        ['**Report results through state**', 'The `applied` carrier from `apply_decision` to the API.'],
        ['**Allow-list, not block-list**', '`WHERE status == BOT` for handoff, claim, release.'],
        ["**Only say it once it's true**", 'handoff_node flips the status before telling the customer.'],
        ['**Do the safer half first**', 'Release saves the note, then flips the status.'],
        ['**Search after a rename**', 'The hidden `INFO_TEXT` NameError.'],
        [
          '**Identity comes from the server**',
          '`customer_id` from the token into `AgentContext`, never a tool argument.'
        ],
        ['**Same answer, same time**', 'One 401 for every login failure, plus `DUMMY_HASH`.'],
        ['**Keep the `try` small**', 'Only `jwt.decode` is inside it; our own bugs crash loudly.'],
        ['**Test the attack and the happy path**', "Someone else's order is not found, your own still works."]
      ]
    }
  ]
}
