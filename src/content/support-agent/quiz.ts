import type { QuizItem } from '@/content/types'

export const quiz: QuizItem[] = [
  {
    chapter: 'm1',
    q: 'Why does a refund use `order_items.unit_price_paise`, not `products.price_paise`?',
    a: "The product price can change after purchase. The customer paid ₹1,999; today's ₹1,499 doesn't matter."
  },
  {
    chapter: 'm2',
    q: 'Why does `get_order` return an error dict instead of raising?',
    a: 'The LLM gets a clear result it can explain politely. An exception crashes the turn or shows an ugly error.'
  },
  {
    chapter: 'm3',
    q: 'What breaks if trimming keeps a `ToolMessage` without its `AIMessage`?',
    a: 'OpenAI rejects the request with a 400 error. A tool result must follow the call that asked for it.'
  },
  {
    chapter: 'm2',
    q: 'Why is `session_factory` in the runtime context, not in state?',
    a: "State is saved and seen by the LLM. A DB factory can't be saved and must stay hidden. Context is per-run and server-only."
  },
  {
    chapter: 'm4',
    q: 'Why does the refund window count from `delivered_at`?',
    a: 'Counting from the order date could expire the window before the parcel arrives.'
  },
  {
    chapter: 'm4',
    q: 'Why pass `now` into the policy function?',
    a: 'Tests become deterministic: “exactly 5 days later” gives the same answer every time you run it.'
  },
  {
    chapter: 'm4',
    q: 'Why a separate refund graph?',
    a: 'An interrupted chat graph freezes the whole conversation until a human decides.'
  },
  {
    chapter: 'm3',
    q: 'Why did “what is my name?” forget Ravi the first time?',
    a: "No `thread_id` was sent, so each message started a new conversation. Trimming wasn't the cause."
  },
  {
    chapter: 'm4',
    q: 'On resume, which part of the interrupted node runs again?',
    a: 'The whole node, from the top. That is why only safe, repeatable work goes before `interrupt()`.'
  },
  {
    chapter: 'm4',
    q: 'You resume with the wrong `thread_id`. What happens?',
    a: 'LangGraph starts a fresh run with empty state, often crashing with a KeyError. It does not find the paused run.'
  },
  {
    chapter: 'm4',
    q: "Why does the refund decision use `WHERE status = 'pending'` plus `rowcount`?",
    a: "Check and write happen in one atomic statement, so two managers clicking at once can't both win."
  },
  {
    chapter: 'm4',
    q: 'Why does `RefundState` have an `applied` field?',
    a: 'Nodes report only through state. The API needs it to tell “approved” from “someone already decided” (409).'
  },
  {
    chapter: 'm4',
    q: 'Why does `request_refund` get `AgentContext`, not `RefundContext`?',
    a: 'A tool gets the context of the graph that runs it, and it runs in the chat graph.'
  },
  {
    chapter: 'm4',
    q: 'Why must both graphs share the Postgres checkpointer?',
    a: "A parked refund must survive restarts, and the manager's API must read the same saved run the tool created."
  },
  {
    chapter: 'm4',
    q: 'Why pass `RefundContext` again when resuming?',
    a: 'Context is never saved in the checkpoint. Every `ainvoke`, start or resume, needs it fresh.'
  },
  {
    chapter: 'm4',
    q: 'Why count pending + approved refunds but not rejected ones?',
    a: 'A rejected customer may try again with better proof. Pending and approved already use up the quantity.'
  },
  {
    chapter: 'm4',
    q: 'Why 409 and not 400 for an already-decided refund?',
    a: 'The request is valid; it conflicts with the current state of the refund.'
  },
  {
    chapter: 'm5',
    q: 'Why does a customer message in `waiting_for_human` use `aupdate_state` instead of `ainvoke`?',
    a: '`aupdate_state` saves the message into the checkpoint without running the graph, so no LLM reply. The bot still sees it later.'
  },
  {
    chapter: 'm5',
    q: 'Why is Priya\'s message an `AIMessage` with `name="human_agent"`?',
    a: 'As a HumanMessage the bot would think the customer said it. The name is fixed because OpenAI rejects spaces; who sent it is in `assigned_agent`.'
  },
  {
    chapter: 'm5',
    q: 'Why `WHERE status == BOT` and not `!= WAITING_FOR_HUMAN` in request_handoff?',
    a: 'The block-list also matches `human`, so a handoff request would kick Priya out. An allow-list names the one valid start state.'
  },
  {
    chapter: 'm5',
    q: 'Why order the queue by `handoff_requested_at` and not `updated_at`?',
    a: '`updated_at` changes on every message, so spamming would move a customer up. The request time is fixed.'
  },
  {
    chapter: 'm5',
    q: 'A second release on the same thread returns 409, not 403. Why?',
    a: 'The status check runs before the agent check. The bigger truth is “this thread is not with a human”.'
  },
  {
    chapter: 'm5',
    q: 'Why does the safety net ignore `order_not_found`?',
    a: 'That is a business result (a typo). The tool worked. Only crashes (`status="error"`) mean the bot cannot help.'
  },
  {
    chapter: 'm5',
    q: 'Why compute the crash streak from history instead of a counter column?',
    a: 'The checkpoint already has the truth. A copy can drift if someone forgets a reset. Successes reset the streak automatically.'
  },
  {
    chapter: 'm5',
    q: 'Why `handle_tool_errors` on ToolNode?',
    a: 'In langgraph 1.x the default only catches bad arguments. Without it a crash escapes as a 500 and never becomes `status="error"`.'
  },
  {
    chapter: 'm5',
    q: 'You keep `add_edge("tools", "chat_node")` and add the router too. What happens?',
    a: 'Both edges fire: chat_node and handoff_node run in parallel. For either/or, use only the conditional edge.'
  },
  {
    chapter: 'm5',
    q: 'In handoff_node, why flip the status before generating the message?',
    a: 'The DB may be down. Only tell the customer “connected” once it is true; if the flip fails, send an honest fixed text.'
  },
  {
    chapter: 'm6',
    q: 'Why a slow hash like Argon2 and not sha256?',
    a: 'Guessing gets expensive. sha256 is built to be fast, so an attacker with a leaked DB can try billions of passwords.'
  },
  {
    chapter: 'm6',
    q: 'The login message is the same for every failure. Why run `DUMMY_HASH` too?',
    a: 'Without it an unknown email answers in about 1 ms and a real one in about 90 ms. The time alone reveals which emails exist.'
  },
  {
    chapter: 'm6',
    q: 'Can someone read the payload of a JWT without the secret key?',
    a: "Yes, it is only base64. They can't change it, because the signature would no longer match. Signed is not encrypted."
  },
  {
    chapter: 'm6',
    q: 'Why pass `algorithms=[...]` to `jwt.decode`?',
    a: 'The header names its own algorithm and the attacker can edit the header. With `alg: none` they would need no signature.'
  },
  {
    chapter: 'm6',
    q: 'Why must the token require `exp`?',
    a: 'PyJWT checks `exp` only if it is present. A token without it would stay valid forever.'
  },
  {
    chapter: 'm6',
    q: 'Why is `int(payload["sub"])` outside the `try`?',
    a: 'We signed the token, so a bad `sub` is our own bug. It should crash with a stack trace, not hide as a 401.'
  },
  {
    chapter: 'm6',
    q: 'Why load the customer from the DB when the token already has the id?',
    a: "A JWT can't be cancelled. The DB lookup catches deleted or disabled accounts on the very next request."
  },
  {
    chapter: 'm6',
    q: "Why 404 and not 403 for someone else's thread?",
    a: "403 confirms that the thread exists. “Not yours” and “doesn't exist” should look the same from outside."
  },
  {
    chapter: 'm6',
    q: 'Why is `customer_id` in `AgentContext` and not a tool argument?',
    a: 'The LLM fills in tool arguments from the chat, and a customer can type anything. The server fills in the context from the token.'
  },
  {
    chapter: 'm6',
    q: 'What are the three steps to add a NOT NULL column to a table with rows?',
    a: 'Add it as nullable, backfill the old rows, then alter it to NOT NULL.'
  },
  {
    chapter: 'm6',
    q: 'Why a separate `agents` table and not a `role` column on customers?',
    a: 'One careless update API could promote a customer to agent. Separate tables keep the two kinds of people apart.'
  },
  {
    chapter: 'm6',
    q: 'Why is `dev_password` optional in `Settings`?',
    a: 'Only the seed needs it. As a required field, its absence would stop the whole app from starting in prod.'
  }
]
