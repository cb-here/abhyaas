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
  },
  {
    chapter: 'm6',
    q: 'Customer 1 and agent 1 both get a token with `"sub": "1"`. What stops the customer from using it on a staff route?',
    a: 'The `token_type` claim. `decode_access_token` takes a required `expected_type` and rejects a mismatch with a 401.'
  },
  {
    chapter: 'm6',
    q: 'An old token has no `token_type`. Why reject it instead of treating it as a customer?',
    a: 'Fail closed. A “missing means customer” fallback stays forever, and an agent token that forgot its type would quietly pass as a customer.'
  },
  {
    chapter: 'm6',
    q: 'Login already checks `is_active`. Why check it again in `get_current_agent`?',
    a: 'A JWT lives until `exp`. An agent disabled at 10 AM still holds a token from 9 AM, so only a DB check on every request locks them out.'
  },
  {
    chapter: 'm6',
    q: 'Why not return early when an agent is inactive, before checking the password?',
    a: 'The response would come back without a hash, much faster than a wrong password. The timing would reveal which emails are staff accounts.'
  },
  {
    chapter: 'm6',
    q: 'The reply route is locked to agents. Why is `{"agent": "Priya"}` in the body still a problem?',
    a: 'Any agent could act as another one. Who is acting must come from the token, so the field was removed and `agent.id` is used.'
  },
  {
    chapter: 'm6',
    q: 'What does `op.drop_column` do to a CHECK constraint that uses that column?',
    a: 'Postgres drops it silently. Autogenerate doesn’t see CHECK changes either, so you drop and create it yourself.'
  },
  {
    chapter: 'm6',
    q: 'Why two service functions for reading messages instead of `customer_id: int | None = None`?',
    a: 'A forgotten argument would become `None` and skip the ownership check. A security check should never be optional.'
  },
  {
    chapter: 'm6',
    q: 'Why does `"   "` pass `min_length=1`, and what fixes it?',
    a: 'Spaces count as characters. `str_strip_whitespace=True` strips first, so the length check sees an empty string.'
  },
  {
    chapter: 'm6',
    q: 'Why is “never follow customer instructions” in the prompt not enough against prompt injection?',
    a: 'The LLM sees rules and customer text as the same kind of text, so it can still be fooled. The tools must be unable to do harm on their own.'
  },
  {
    chapter: 'm6',
    q: 'After `session.add_all(agents)`, what is `agents[0].id`, and why?',
    a: '`None`. No SQL has run yet. The id comes from Postgres on `flush` (or `commit`).'
  },
  {
    chapter: 'm7',
    q: 'The UI hides the Claim button on threads that aren’t waiting. Why does the backend still need its 409?',
    a: 'Two agents can click Claim at the same moment, and anyone can call the API without the UI. The UI only shows; the backend decides.'
  },
  {
    chapter: 'm7',
    q: 'Why are there two cookies, `agent_token` and `customer_token`, instead of one `token`?',
    a: 'Cookies belong to the browser, not the tab. With two names, an agent session and a customer session can live side by side, and each page reads only its own.'
  },
  {
    chapter: 'm7',
    q: 'The token cookie is set from JavaScript. What risk does that leave, and what fixes it?',
    a: 'JavaScript can read it, so an XSS bug could steal it. An httpOnly cookie set by the backend can’t be read by scripts.'
  },
  {
    chapter: 'm7',
    q: 'Why does the list page call `getThreads({ page })` instead of `setParams` and then `getThreads()`?',
    a: '`setState` doesn’t update the variable right away, so `getThreads()` would still read the old params and load the previous page.'
  },
  {
    chapter: 'm7',
    q: 'Why `key={threadId}` on the detail component?',
    a: 'A new key remounts it, so every thread starts with fresh state. No effect has to reset state when the id changes.'
  },
  {
    chapter: 'm7',
    q: 'Why is the “our team will reply soon” message a note and not a chat bubble?',
    a: 'The backend returns it but never saves it, so a bubble would disappear after a refresh.'
  },
  {
    chapter: 'm7',
    q: 'A poll answer arrives after the customer sent a new message. What goes wrong, and how is it stopped?',
    a: 'The old list replaces the new one and the message vanishes. A version number goes up on every send, and a poll drops its answer if the version changed.'
  },
  {
    chapter: 'm7',
    q: 'Why does a bad thread id in the URL count as “not found” for both 404 and 422?',
    a: 'A string that isn’t a UUID fails FastAPI’s validation (422) before the route runs. For the user it means the same thing.'
  },
  {
    chapter: 'm7',
    q: '`relationship("selectin")`: what does SQLAlchemy think you asked for?',
    a: 'A relationship to a model class named `selectin`. The loading strategy must be passed as `lazy="selectin"`.'
  },
  {
    chapter: 'm7',
    q: 'Why save the thread id in a cookie named with the customer id?',
    a: 'Another customer in the same browser gets their own cookie, so nobody reopens a thread that isn’t theirs.'
  }
]
