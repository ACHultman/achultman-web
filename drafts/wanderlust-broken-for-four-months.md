<!--
STATUS: DRAFT. Not published, not approved, not routed. Do not paste into Notion as is.

Written by an AI agent (Claude Code) in Adam's voice, from public sources only:
the wanderlust repo, its PR #9, and OpenAI's deprecations page. Every factual
claim was checked against one of those on 2026-12-24. Rewrite freely.

Open [ADAM: ...] items in this file:
 1. Why an agent was auditing your repos that week, in one sentence.
 2. Whether OpenAI's shutdown notice email arrived, and what happened to it.
 3. Whether the 2023 reasoning about the popup is what you actually thought.
 4. Whether you ran the PR's preview checklist before merging.
 5. The coda: confirm the production API key was the cause, and update once
    the key is replaced.
 6. Whether you add a scheduled live check, or decide a demo does not get one.
 7. The ending. It is a placeholder for yours.
-->

# My most-starred repo was broken for four months and I didn't notice

Wanderlust is a chat box next to a map. You type "take me to Paris", the model calls a function, and the map moves. I built it in November 2023 as a recreation of the demo OpenAI showed at DevDay, on the Assistants API, which was a beta.

It has 60 stars. My next most-starred repository has 3. So this is the one thing of mine that strangers have looked at on purpose, and from 26 August to 23 December 2026 its chat did not work.

I found out because an AI coding agent told me. [ADAM: one sentence, in your words, on why you had an agent auditing your repos that week.]

## What broke

OpenAI shut the Assistants API down on 26 August 2026. The [deprecations page](https://developers.openai.com/api/docs/deprecations) lists the notice date as 26 August 2025, so I had a year. The same page says affected customers are always notified by email. [ADAM: did that email arrive? Where did it go? If you saw it and filed it under later, say so. That is a better paragraph than this one.]

Every chat message in the app went through four routes under `/api/openai/`. This is what the agent recorded when it checked the live site on 23 December, from the findings table in [PR #9](https://github.com/ACHultman/wanderlust/pull/9):

> `POST https://wanderlust.hultman.dev/api/openai/create-thread` returns `500 {"error":"Internal Server Error"}`

And the next row of the same table:

> Page returns 200 and the Mapbox map renders in headless Chrome

The second row is why this lasted 119 days. The page loaded. The map drew. Vancouver sat in the middle of it looking fine. You had to type something to learn that nothing was listening, and in four months I never typed anything. Nobody opened an issue either, which is a fair measure of what 60 stars is worth in traffic.

One caveat I want to keep. The agent did not have the server logs, and the PR says the cause is "inferred from the shutdown date, not read from a stack trace". I believe the inference. It is still an inference.

## What I had built on

The 2023 setup went like this: create an Assistant by hand in OpenAI's dashboard, paste in function definitions from a markdown file in the repo, copy the resulting ID into an environment variable. The instructions and the tool schemas lived in someone else's dashboard, attached to a beta API.

That is reasonable for a demo written the month of a keynote. It is less reasonable for something left running for three years with my name on the domain. Building on a beta is borrowing against a date. OpenAI published the date. I was not reading that page, because nothing looked wrong.

The repo had no tests, no CI, and nothing checking the deployed app. The README was still the template that came with the UI library and did not mention the app.

## The rebuild

I did not write the fix. I directed an agent to do it, read what it produced, and merged it. The diff is 8,263 lines added and 16,436 removed across 51 files, most of it lockfile.

One streaming route on the Responses API replaces the four old ones. The instructions and tools moved out of the dashboard and into the repo. Conversation state is a `previous_response_id` held by the browser, which suits an app with no accounts. The tool loop stops after five rounds.

`npm audit` went from 45 advisories, 4 of them critical and 26 high, to 0.

The two map tools are now defined once, with one schema and one handler each, and registered with both the chat route and a small MCP server. A test compares the two lists:

```ts
expect(tools.map((tool) => tool.name)).toEqual(openaiTools.map((tool) => tool.name));

for (const tool of tools) {
  const chatTool = openaiTools.find((candidate) => candidate.name === tool.name)!;
  expect(tool.inputSchema.properties).toEqual(chatTool.parameters!.properties);
  expect(tool.inputSchema.required).toEqual(chatTool.parameters!.required);
}
```

Source: [`mcp/create-server.test.ts`](https://github.com/ACHultman/wanderlust/blob/master/mcp/create-server.test.ts). The PR's reason for it is "so the README claim cannot drift", which is a higher standard than I have held most of my READMEs to.

## The popup

There was also a fix I had not asked for. Marker labels come from the model. This is the 2023 line that put them on the map:

```tsx
popup={new mapboxgl.Popup().setHTML(`<h2>${marker.label}</h2>`)}
```

Model output, interpolated into HTML, on a public page. This is the replacement:

```tsx
function LabelledMarker({ marker }: { marker: MapMarker }) {
  // The label comes from the model (or from a shared link), so it goes in as text,
  // never as HTML.
  const popup = useMemo(() => {
    const heading = document.createElement('h2');
    heading.textContent = marker.label;
    return new mapboxgl.Popup().setDOMContent(heading);
  }, [marker.label]);
```

Source: [`components/Map/index.tsx` in PR #9](https://github.com/ACHultman/wanderlust/pull/9/files).

In 2023 I would have told you I knew not to do this with user input, and I did know. I had not filed a model's function arguments under user input, even though a user is the one steering the model. [ADAM: is that what you thought in 2023? Rewrite if not. Do not let me guess at this.]

## What the PR said it had not done

The section of the PR I trust most is the one titled "Not verified". The agent had no OpenAI key and no Mapbox token, and wrote:

> **Nothing was run against the real OpenAI API.**

It had tested against scripted stream events and a local stub server, and it said that. Then it left a nine-step checklist to run on the preview, under a bold line reading "Do not merge before running the checklist at the bottom."

The PR merged about 51 minutes after it was opened. [ADAM: confirm whether you ran the checklist on the preview first, and say so either way.]

## The same lesson, a second time

After the merge, the first live request failed.

[ADAM: confirm and update once the key is replaced] The new code was not the problem. The OpenAI API key configured in production was no longer valid. When this draft was written, the live endpoint answered:

```
{"type":"error","message":"Something went wrong talking to the model."}
```

So twice in one story, a credential or an API I do not control expired, the page kept loading, and the only way to find out was to send a message. The rebuilt app fails more politely than the old one. It returns a sentence where the old one returned a 500. It is still failing.

The PR had predicted the first failure would be a 400 about a tool schema or the model name. It was neither. It was the thing nobody could see from the repository.

The repo has CI now. CI checks that the code builds. Nothing yet checks that the deployed app answers. [ADAM: if you add a scheduled check that sends one real message, describe it here. If you decide a demo does not deserve one, say that instead and say why.]

[ADAM: the ending is yours. Placeholder follows.] A star records that somebody liked the thing once. I had been reading 60 of them as a status light.
