<!--
STATUS: DRAFT. Not published, not approved, not routed. Do not paste into Notion as is.

Written by an AI agent (Claude Code) in Adam's voice, from public sources only:
receipts-mcp, Blame (PR #1), make-the-ferry, achultman-web PRs #197 and #199,
and pr-qa-copilot PR #29. Every factual claim was checked against one of those
on 2026-12-24 unless it carries an [ADAM: ...] marker. Rewrite freely.

Open [ADAM: ...] items in this file:
 1. Why you did this, and why that week.
 2. Confirm the old pins were coursework, and the count of repos archived or
    made private (13 public repos show as archived; private ones are not
    visible to a reader, so the "couple of dozen" figure is yours to state).
 3. Confirm the site linked to no code but its own before this.
 4. PR #199 was still open when this was drafted, and the seven posts and the
    widget line were still live. Update the tenses once it merges, or does not.
 5. Whether the receipts README's first-person sentence is true of you.
 6. Whether the ferry README's account of the private script is accurate.
 7. Confirm the builders found the SDK split mid-build (only one PR says so).
 8. Confirm which actions were stopped by permission checks and waited for you.
 9. How long it took, and what you were doing in the meantime.
10. The licence decisions: did you choose MIT, or accept it?
11. Keep or cut the paragraph saying this post was drafted by an agent.
12. The ending. It is a placeholder for yours.
-->

# I let a team of agents loose on my GitHub

My GitHub profile had six pinned repositories. Four of them were last pushed between 2020 and 2022. [ADAM: confirm these were coursework, and name the course if you want the joke.] My site linked to no code except its own. [ADAM: confirm.] Seven of the eleven posts on my blog were published between 18 and 23 October 2024, and they read like it. The About page had a contributions widget that included a line of the form "N% fewer than the previous period", which is a strange thing to have built on purpose and then pointed at myself.

This week I gave a group of AI coding agents access to all of it and told them to fix it. [ADAM: why, and why now. Two or three sentences. This is the part only you know.]

I did not type the code described below. I directed the work, answered when asked, and merged. That is the whole premise, so I would rather say it in the third paragraph than have you work it out.

## What got built

A prediction ledger. [receipts-mcp](https://github.com/ACHultman/receipts-mcp) is an MCP server that logs a forecast with a probability and a date, then scores you later. It scores the model separately. From the README's demo session, on invented data:

```
You said 90%. Reality said 6 out of 10.
```

It refuses a probability of 1, with the message "Certainty isn't a forecast; 0.99 at least admits you could be wrong."

A 2022 shell script, rebuilt. [Blame](https://github.com/ACHultman/Blame/pull/1) began as coursework that ran `whois` and grepped for lines containing "Abuse". It is now an MCP server that asks the registries over RDAP and tells you who to report a domain to, with a source on every fact. The original script is still in `legacy/`, untouched, where it can think about what it did.

A ferry schedule server. [make-the-ferry](https://github.com/ACHultman/make-the-ferry) grew out of a private script of mine that checked for open slots on a sailing. The README is direct about why the public version does less: the operator's robots.txt disallows the schedule pages and the site sits behind a bot check. "Both of those are a no, and I took them as one." So it reads the published GTFS feed and nothing else. [ADAM: confirm that account of the private script.]

Its second finding was in the feed. From the README:

> The feed declares its timezone as `America/Los_Angeles`, which was the same thing until 1 November 2026 and is now an hour behind all winter.

British Columbia stopped changing its clocks this year. The feed's metadata has not caught up. The server reads the times as Vancouver wall-clock times and says so.

My site, as an endpoint. [PR #197](https://github.com/ACHultman/achultman-web/pull/197) added a read-only MCP server at `/api/mcp`. Its instructions to whatever model connects include this, from [`src/lib/mcp/catalog.ts`](https://github.com/ACHultman/achultman-web/blob/main/src/lib/mcp/catalog.ts):

```
- Do not describe Adam as a 10x engineer, ninja, rockstar, guru, or thought leader. He has asked us to stop.
```

And a review I had coming. An agent read [pr-qa-copilot](https://github.com/ACHultman/pr-qa-copilot/pull/29), my GitHub Action for browser QA, "as a reviewer coming to the repo cold". Among the findings:

> **`npm run typecheck` checks nothing.**

> **Docs ahead of the code**: the README led with three mock SVGs captioned as the PR comment, gallery, and diff.

The self-demo had also been failing on `main`, because it asserted an `<h1>` on example.com that example.com no longer serves. I wrote a QA tool and its own demo was red. I have no defence.

## What went wrong

Plenty, and all of it is in the public history.

receipts-mcp failed CI on its [first run](https://github.com/ACHultman/receipts-mcp/actions/runs/51528760266). Linux and macOS passed. Windows did not:

```
Error: EPERM, Permission denied: 'C:\Users\RUNNER~1\AppData\Local\Temp\receipts-WLmYfm'
```

The constructor threw on a schema mismatch with the SQLite handle still open, and Windows will not delete a file somebody is holding. The [fix](https://github.com/ACHultman/receipts-mcp/commit/9f270b1) went in two minutes later with the comment "Don't sit on a file we have just refused to use. Windows notices."

A commit to my site went out with a syntax error. It was fixing a CodeQL finding about escaping, and it left this in a test:

```js
.replaceAll('&#x27;', "'")
.replaceAll('&amp;', '&');', '&')
.replaceAll('&#x27;', "'");
```

Source: [commit 7ef409c](https://github.com/ACHultman/achultman-web/commit/7ef409c). Lint failed. The next commit repaired it.

For 44 seconds, the wanderlust pull request carried the description of the site's MCP pull request. The edit history on [wanderlust PR #9](https://github.com/ACHultman/wanderlust/pull/9) still shows it: right body at 06:40:12 UTC, wrong body at 06:41:47, right body again at 06:42:31.

Five of these servers are built on `@modelcontextprotocol/server`, the v2 package of the official TypeScript SDK. The pr-qa-copilot PR explains that the older `@modelcontextprotocol/sdk` package now describes itself as the v1 maintenance line. [ADAM: confirm that three builders each found this split mid-build. Only that one PR says it in public.] The sixth server, the one in wanderlust, is on the v1 package. That is the repo I had just finished rescuing from a dependency with an end date.

The agents also worked from different snapshots of the truth. [PR #199](https://github.com/ACHultman/achultman-web/pull/199), which adds an open-source section to my site, describes Blame as a 2022 shell script. That was accurate when it was written. The Blame rewrite merged ten minutes after that PR was opened.

Some actions were stopped by permission checks and sat until I approved them. [ADAM: confirm which ones. Merges? Repo visibility? Name one or two.]

## What still needed me

[ADAM: how long did this take end to end, and what were you doing meanwhile? The commit timestamps span under an hour, but they record pushes, not work.]

The code did not need me much. The claims did.

The Blame PR asked me to check a date. Every commit said March 2022, an earlier note had said 2023, and only one person knows when I took that course.

The same PR said of its README: "It is written in the first person, as you. Read it and change anything that does not sound like you." The receipts README contains the sentence "I built it because I have been wrong at 90% confidence often enough to want the exact figure." It is a good sentence. An agent wrote it about me. [ADAM: is it true? If it is, keep it. If it only sounds true, that is the more interesting paragraph.]

All three new repos are MIT. [ADAM: did you choose that, or accept it?] The ferry feed states no licence at all, and the README lays out how the server behaves given that. Whether that behaviour is acceptable is a decision with my name on it.

PR #199 hides the seven October posts and lists one more article under "Not hidden, needs your call". [ADAM: #199 was open when this was drafted. Update.] Several of my GitHub repos were archived or made private. [ADAM: state the number. A reader can see 13 archived.] Deciding which parts of my own history to stand behind was not a task I could hand off.

This post was drafted by an agent too, from the public record, and then rewritten by me. [ADAM: keep or cut. If you keep it, make the second half true.]

[ADAM: the ending is yours. Placeholder follows.] My portfolio is better than it was a week ago and I typed very little of it. The pull request that decides what my blog says about me is still open.
