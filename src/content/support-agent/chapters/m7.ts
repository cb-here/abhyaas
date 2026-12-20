import type { ChapterContent } from '@/content/types'

export const m7: ChapterContent = {
  id: 'm7',
  title: 'Frontend: dashboard and customer chat',
  summary:
    'Ab tak sab kuch curl aur `/docs` se chal raha tha. M7 mein asli screens bani: team ke liye **dashboard** (threads, claim, reply, refunds) aur customer ke liye `/chat`. Ek hi repo, do alag login, do alag cookies. Aur sabse badi seekh: **UI sirf dikhata hai, rokta backend hai.** 🖥️',
  blocks: [
    { type: 'h2', text: 'Two apps, one repo' },
    {
      type: 'p',
      text: 'The frontend is a separate repo (`support_agent_ui`): React 19, TypeScript, Vite, Tailwind and shadcn/ui, started from the shadcn-admin template. Agents and customers share the codebase but not the screens.'
    },
    {
      type: 'diagram',
      text: `/sign-in ─────────▶ agent login ──▶ cookie agent_token
/                  ┐
/threads           │  MainLayout (sidebar)      loader: requireAgent
/threads/:id       │  axiosInstance  → Bearer agent_token
/refunds           ┘

/chat/sign-in ────▶ customer login ──▶ cookie customer_token
/chat                no sidebar                 loader: requireCustomer
                     customerAxios   → Bearer customer_token`
    },
    {
      type: 'table',
      head: ['Decision', 'Why'],
      rows: [
        [
          'Customer chat lives in the **same repo** at `/chat`',
          'One build, one deploy, shared UI pieces (the sign-in form, buttons, theme). A second repo would duplicate all of it.'
        ],
        ['`/chat` is **outside** `MainLayout`', 'Customers must never see the agent sidebar, not even for a second.'],
        [
          'Customers get **one** chat, no thread list',
          'The product decision: a customer just wants help, not an inbox. “New chat” starts over.'
        ],
        [
          'No backend changes for the customer side',
          'Everything it needs (`POST /chat`, `GET /thread/{id}/messages`) already existed after M6.'
        ]
      ]
    },

    { type: 'h2', text: 'Login on the frontend' },
    {
      type: 'table',
      head: ['Question', 'Answer'],
      rows: [
        [
          'Where does the token live?',
          'In a **cookie** (`agent_token` / `customer_token`), not localStorage. `max-age` = the token’s `exp` minus now, `SameSite=Strict`, `Secure` on https.'
        ],
        [
          'Is it httpOnly?',
          'No. The cookie is set from JavaScript, so JavaScript can read it, and an XSS bug could steal it. httpOnly needs the backend to set the cookie. That is on the later list.'
        ],
        [
          'Why two cookie names?',
          'One browser can be an agent in one tab and a customer in another. That makes testing the handoff easy. Cookies are per browser, not per tab, so every `/chat` tab is the same customer.'
        ],
        [
          'What is checked when reading it?',
          '`token_type` matches, `sub` is a positive integer, `exp` is in the future. Anything else clears the cookie.'
        ],
        [
          'Is reading `sub` in the browser safe?',
          'For **showing** things, yes (“you are handling this thread”). The backend still decides every claim, reply and release. The UI is a convenience, not a lock.'
        ]
      ]
    },
    {
      type: 'snippet',
      lang: 'typescript',
      title: 'src/lib/session.ts (read side)',
      code: `function readStoredSession(type: TokenType): StoredSession | null {
  const names = cookieNames[type]
  const token = getCookie(names.token)
  const email = getCookie(names.email)
  if (!token || !email) return null

  const payload = readTokenPayload(token)
  const subjectId = payload ? readSubjectId(payload) : null
  const expiresAt = typeof payload?.exp === 'number' ? payload.exp * 1000 : null
  if (!payload || payload.token_type !== type || !subjectId || !expiresAt || expiresAt <= Date.now()) {
    clearStoredSession(type)
    return null
  }
  return { token, email: decodeURIComponent(email), subjectId }
}`
    },
    {
      type: 'list',
      items: [
        '**One generic function, two thin wrappers.** `getSession()` for agents and `getCustomerSession()` for customers both call `readStoredSession(type)`. The `token_type` check is the frontend twin of M6’s `expected_type`.',
        '**Each side has its own Axios instance.** It attaches the right token, and on a `401` it clears only that side’s session and goes to that side’s sign-in page. The login request itself is skipped, or a wrong password would reload the page.',
        '**Route loaders are the gate.** `requireAgent` / `requireCustomer` redirect before the page renders, and the sign-in pages redirect away if you are already logged in.',
        '**The sign-in form takes an `onSignIn` prop.** The form only collects email and password. Agent sign-in and customer sign-in pass their own function, so one form serves both.',
        'The agent’s real name comes from `GET /api/agent/auth/me` after login. The JWT only carries the id, so until `/me` answers, the UI shows the email prefix.'
      ]
    },

    { type: 'h2', text: 'The list page pattern' },
    {
      type: 'p',
      text: 'Threads and refunds use the same shape: data + `loading`, a `params` state (page, limit, search, status), a `searchTimeout` ref for a 700 ms debounce, a `hasFetchedInitialData` ref, and one `getX(next?)` function that merges `next` into the current params.'
    },
    {
      type: 'list',
      items: [
        '**Why pass `next` instead of reading state after `setParams`?** `setState` doesn’t change the variable right away. Fetching with the old `params` would load the previous page.',
        '**Why the ref guard?** In development, React StrictMode runs every effect twice. Without the ref, every page fires two requests on mount.',
        '**One accepted lint warning per page.** The mount effect leaves `getX` out of its deps on purpose. Adding it would refetch on every render.',
        'The backend sends no total count, so “is there a next page?” is guessed: a full page (`length === limit`) means maybe more.'
      ]
    },

    { type: 'h2', text: 'Thread detail' },
    {
      type: 'table',
      head: ['Decision', 'Why'],
      rows: [
        [
          '`<ThreadDetailContent key={threadId} />`',
          'A new id **remounts** the component, so state starts fresh. An effect with `[threadId]` that resets state was flagged by `react-hooks/set-state-in-effect`.'
        ],
        [
          '`Promise.all([fetchThread, fetchThreadMessages])`',
          'Both requests go out together. Either one failing means the page can’t render anyway.'
        ],
        [
          '`404` **and** `422` → “not found”',
          'A garbage id in the URL isn’t a valid UUID, so FastAPI answers 422 before the route runs. For the user it is the same: no such thread.'
        ],
        [
          'Empty fields are hidden, not shown as `-`',
          'A header full of dashes is noise. “Assigned agent” only appears when there is one.'
        ],
        [
          'The actions box is `sticky bottom-0`',
          'The reply box stays in view while the agent scrolls the conversation. The message list has no scroll of its own; the page scrolls.'
        ]
      ]
    },
    {
      type: 'table',
      head: ['Thread state', 'What the agent sees'],
      rows: [
        ['`bot`', 'A line saying the assistant is handling it. No buttons.'],
        ['`waiting_for_human`', '**Claim**'],
        ['`human`, someone else', '“X is handling this conversation.” Read only.'],
        ['`human`, me', 'Reply box + **Hand back to bot** (with an optional closing message)']
      ]
    },
    {
      type: 'list',
      items: [
        '**Show only what fits, let the backend enforce.** Two agents can still click Claim at the same moment. The loser gets `409` from M5’s atomic UPDATE, sees a toast, and the page refetches (`onStale`).',
        'Reply: Enter sends, Shift+Enter adds a line. `event.nativeEvent.isComposing` is checked so Enter inside a Hindi or Japanese input method doesn’t send half a word.',
        'After a reply, the message is appended locally instead of refetching the whole thread. The server already returned the updated thread.',
        'The release dialog can’t be closed while the request is running, so nobody closes it and thinks nothing happened.'
      ]
    },

    { type: 'h2', text: 'Refund decisions' },
    {
      type: 'list',
      items: [
        'Approve and Reject only show on `pending` rows. Everything else shows `-` in the actions column.',
        'The confirm dialog names the refund and the amount (`#12 (₹1,999)`) and says it can’t be undone. Reject is styled as destructive.',
        '`409` → “already decided”, `404` → “no longer exists”. Both close the dialog and refetch the list.',
        'An empty note is sent as `null`, not `""`.'
      ]
    },
    { type: 'h3', text: 'Backend: who reviewed it, as a foreign key' },
    {
      type: 'p',
      text: '`refunds.reviewed_by` was a typed name, the same problem M6 fixed on threads. It became `reviewed_by_agent_id`, a foreign key to `agents`, with a `relationship` so the API can return `reviewed_by_agent: {id, name}`. The agent id comes from the token and travels through the refund graph’s resume payload to the repository.'
    },
    {
      type: 'table',
      head: ['Step in upgrade()', 'Why this order'],
      rows: [
        [
          '1. add `reviewed_by_agent_id` (nullable) + named FK `fk_refunds_reviewed_by_agent_id`',
          'Pending refunds have no reviewer yet.'
        ],
        [
          '2. backfill: `UPDATE refunds SET reviewed_by_agent_id = agents.id FROM agents WHERE agents.name = refunds.reviewed_by`',
          'Keep the history. Do it while the old column still exists.'
        ],
        [
          '3. drop the CHECK `ck_refunds_reviewed_has_reviewer`',
          'It uses the old column. Dropping the column would remove it silently anyway; do it on purpose.'
        ],
        ['4. drop `reviewed_by`', 'Nothing reads it now.'],
        [
          '5. create the CHECK again on `reviewed_by_agent_id`',
          'Autogenerate never writes this. A decided refund must still have a reviewer.'
        ]
      ]
    },
    {
      type: 'spot',
      title: 'The relationship that crashed every query',
      code: `class Refund(Base):
    reviewed_by_agent_id: Mapped[int | None] = mapped_column(
        ForeignKey("agents.id", ondelete="RESTRICT")
    )
    reviewed_by_agent: Mapped["Agent | None"] = relationship("selectin")`,
      answer:
        'The first positional argument of `relationship()` is the **target class name**, so SQLAlchemy looked for a model called `selectin` and raised `InvalidRequestError` as soon as the mappers were configured. The loading strategy is a keyword: `relationship(lazy="selectin")`. Quick check without starting the app: `configure_mappers()`.'
    },

    { type: 'h2', text: 'The customer chat' },
    {
      type: 'diagram',
      text: `send "where is my order?"
   │
   ├─ add the customer bubble right away (optimistic)
   ▼
POST /api/chat {message, thread_id}
   │
   ├─ status == bot     → append reply as a bot bubble
   └─ status != bot     → refetch messages from the server
                          + show a status note
                          + start polling every 5 s
   new thread_id? → save it in cookie customer_thread_<customerId>`
    },
    {
      type: 'table',
      head: ['Decision', 'Why'],
      rows: [
        [
          'Thread id in a cookie **named with the customer id**',
          'Refresh or sign in again and the chat comes back. A second customer in the same browser gets their own cookie, so they never try to open someone else’s thread (which would be a 404 anyway).'
        ],
        [
          '`WAITING_REPLY` is a **note**, not a bubble',
          'The backend returns it but never saves it. As a bubble it would vanish on refresh and confuse the customer.'
        ],
        [
          'After a non-bot reply, **refetch** instead of appending',
          'If the bot hands off mid-turn, the reply is real and saved; if the thread was already waiting, it isn’t. The server’s list is the only answer that is always right.'
        ],
        [
          'Poll only while `status !== bot`, and only when the tab is visible',
          'Agent replies only happen then. After a refresh the status is unknown (there is no customer route for it), so it polls until the next send tells us.'
        ],
        [
          'On send failure, remove the bubble and put the text back',
          'The customer doesn’t retype. A `404` resets the chat, so the next send starts a new thread.'
        ]
      ]
    },
    {
      type: 'story',
      icon: '📬',
      title: 'The letter that arrived after the reply',
      lines: [
        ['0.0 s', 'Poll starts: “give me the messages”. 📨'],
        ['0.1 s', 'Customer sends “thank you”. The bubble shows up. 💬'],
        ['0.4 s', 'The poll answer arrives. It was asked **before** “thank you” existed.'],
        ['UI', '`setMessages(old list)` … “thank you” disappears. 👻'],
        [
          'Fix',
          '`versionRef` goes up on every send. A poll remembers the version it started with and throws its answer away if the number changed.'
        ]
      ],
      moral:
        'An async answer belongs to the moment it was asked. Check that the moment is still current before you use it.'
    },
    {
      type: 'snippet',
      lang: 'typescript',
      title: 'src/features/chat/index.tsx (polling)',
      code: `useEffect(() => {
  if (!threadId || !shouldPoll) return

  const timer = window.setInterval(async () => {
    if (document.visibilityState !== 'visible' || sendingRef.current) return
    const version = versionRef.current
    try {
      const data = await fetchChatMessages(threadId)
      if (version === versionRef.current && !sendingRef.current) setMessages(data.messages)
    } catch {
      return
    }
  }, POLL_INTERVAL)

  return () => window.clearInterval(timer)
}, [threadId, shouldPoll])`
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'Polling is a stand-in, not the plan',
      text: 'Polling asks “anything new?” every 5 seconds: up to 5 s of delay and many empty requests. A WebSocket keeps a connection open so the server pushes the agent’s reply the moment it’s sent. That needs a backend endpoint, so it moves to M8 together with streamed bot replies. On the frontend, only the polling effect gets replaced.'
    },

    { type: 'h2', text: 'Bugs we caught in M7' },
    {
      type: 'detective',
      cases: [
        {
          symptom: 'Lint error `react-hooks/set-state-in-effect` on the detail page',
          cause: 'An effect on `[threadId]` reset state when the id changed',
          fix: 'Remount with `key={threadId}` and keep the ref-guarded mount effect'
        },
        {
          symptom: 'After formatting, the files had double quotes and semicolons',
          cause: 'The repo has no Prettier config, so `npx prettier` used its defaults',
          fix: 'Run it with the project’s flags: `--no-semi --single-quote --jsx-single-quote --print-width 120`'
        },
        {
          symptom: 'The models wouldn’t load: `InvalidRequestError`',
          cause: '`relationship("selectin")` read `selectin` as a class name',
          fix: '`relationship(lazy="selectin")`'
        },
        {
          symptom: 'The first migration draft would have broken the downgrade and lost a rule',
          cause: 'The new FK was created with the CHECK constraint’s name, and the CHECK was never created again',
          fix: '`fk_...` for foreign keys, `ck_...` for checks; drop and recreate the CHECK by hand'
        },
        {
          symptom: '`NameError` on import',
          cause: '`AgentSummay`, a typo in a schema name',
          fix: 'Start the app (`import app.main`) after every schema change'
        },
        {
          symptom: 'Review found the reviewer id spelled three different ways',
          cause: '`reveiwer_id` in the service and `reviewer=` in the node, while the payload said `reviewer_id`',
          fix: 'One spelling everywhere; grep for the key after a rename'
        },
        {
          symptom: 'The sign-in page didn’t compile',
          cause: '`className=cn(...)` without braces',
          fix: '`className={cn(...)}`: any JavaScript in JSX goes inside `{}`'
        }
      ]
    },

    { type: 'h2', text: 'Code (backend side)' },
    {
      type: 'files',
      title: 'Reviewer as a foreign key',
      paths: [
        'app/db/models/refund.py',
        'migrations/versions/1c81fd1ba6e4_replace_reviewed_by_with_reviewed_by_.py',
        'app/schemas/refund.py'
      ]
    },
    {
      type: 'files',
      title: 'Agent profile',
      paths: ['app/schemas/auth.py', 'app/api/routes/agent_auth.py']
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'Next: M8',
      text: 'Streaming bot replies, a WebSocket so agent replies reach the customer instantly, and evals: does the bot pick the right tool, resist injection, and hand off when it should.'
    }
  ]
}
