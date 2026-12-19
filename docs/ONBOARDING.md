# Onboarding (staged setup)

One way to set up every Turtlebox app (Golden first, then CeeVee and Backer). Howard's canon, December 2026: apps are overwhelming, so setup is **gradual**. It is built on importing the person's own data, it comes in a few **stages**, and every stage ends in a delightful, gamified **reveal** of what the app found. Nothing about it is a long form.

Mocks: https://claude.ai/artifact/VwLZxAEPFrsjm2bSuU5QZp (the mocks' left sidebar is not accurate; keep the app's real sidebar).

## The rules

1. **Import first.** Stage 1 brings the data in (Golden: connect banks or add statements). Every later stage is built from what came in, so most sections start as *found* rather than empty.
2. **Stages, not pages.** Three stages, each a few sections, with three bars across the top showing where the person is. A stage under way fills as its steps go by and is never quite full until it is finished.
3. **One step at a time.** A stage opens on its first section: a question as the heading ("Is this your pay?"), one or two sentences under it, the step in one wide card, step dots on the right, and the buttons under the card at the bottom right. "All of stage n" shows the stage's list.
4. **Section answers.** Every section takes the same answers: *found* (the data answered it; Review), *I don't have any*, *Do it later*, or *Done*. In the list the other two answers appear when a row is pointed at or tabbed into, so the list stays calm. Apps can reword an answer (Golden: "Found in your statements"; a step can say "We rent" for I don't have any).
5. **Left for later.** Anything answered Do it later waits in a card beside the list with a way back. Nothing there blocks a stage; the app counts it as none until it is filled in.
6. **A reveal after every stage.** The payoff takes the whole window: a kicker ("Stage 1 complete · Add your accounts"), a heading, one big number that counts up (or bars, or a chart), up to three findings, the screens that just opened in the sidebar, and one button on. ✕ or Esc goes back to setup. *Revealed so far* beside the list shows each reveal seen, one line each, and the next one; clicking a line shows it again.
7. **The sidebar opens stage by stage**, with New marks on what just opened.
8. **The final reveal** is the app's big picture (Golden: net worth back to the first statement and forward to age 95, not odds of success). There is no "What are your plans?" page; setup ends on **Go to Overview**.
9. **A way out, always.** "Skip setup and open everything" (or "Look around first" on the welcome) opens every screen and keeps setup in the sidebar while sections are open. "I'm done with setup" takes it out of the sidebar; Settings brings it back. Answers are always kept.

## Code

| File | What |
| --- | --- |
| `js/tb-setup.js` (+ `.d.ts`) | Rules: `answerText(status, overrides)`, `isAnswered`, `isChecked`, `answeredCount`, `nextOpen`, `tallyText`, `stageFill(at, steps)`, `stageBar(stage, { current, done, currentFill })`, `countUp(to, set)`. Tests: `scripts/test-setup.mjs`. |
| `css/setup.css` | The setup frame (`.tb-setup`, `-head`, `-kicker`, `-lede`, `-card`, `-cardhead`, `-tally`, `-cardfoot`, `-foot`, `-back`, `-link`, `-go`, `-hint`, `-listview`, `-main`, `-rail`), section list, Left for later, Revealed so far and the reveal. |
| `svelte/TbSectionList.svelte` | The section answers list: `sections`, `label`, `busy`, `answers`, `onstart(s)`, `onanswer(s, 'none' \| 'later' \| 'done' \| null)`. |
| `svelte/TbStageBars.svelte` | The stage bars: `stages`, `current`, `done`, `currentFill`. |
| `svelte/TbStepDots.svelte` | Step dots: `count`, `at`. |
| `svelte/TbLaterCard.svelte` | Left for later: `items`, `busy`, `onpick(s)`. |
| `svelte/TbRevealedSoFar.svelte` | Revealed so far: `seen` (`{ n, name, line }`), `next`, `empty`, `onopen(n)`. The app works out the lines. |
| `svelte/TbReveal.svelte` | The reveal frame: `kicker`, `heading`, `findings`, `opened` (`{ label, onclick }`), `openedNote`, `primary`, `onprimary`, `onclose`, `stage`; the app's hero goes in as children. Its own styles (`.tb-reveal-hero`, `.tb-reveal-sub`) are there for simple heroes. |

Copy the Svelte files with `svelte/tb-setup.js` (in an app, the real `js/tb-setup.js` under that name).

The stages, sections and answers themselves live in each app (Golden: `crates/fin-app/src/onboarding.rs`), with the words of each step (Golden: `setup/stepCopy.ts`).

```svelte
<div class="tb-setup">
  <TbStageBars stages={setup.stages} current={stageNo} {done} {currentFill} />
  <div class="tb-setup-listview">
    <div class="tb-setup-main">
      <section class="tb-setup-card">
        <TbSectionList sections={stage.sections} label="Stage 2 sections" answers={{ found: 'Found in your statements' }}
                       onstart={(s) => (step = s.key)} onanswer={(s, a) => save(s.key, a)} />
      </section>
    </div>
    <div class="tb-setup-rail">
      <TbLaterCard items={setup.later} onpick={(s) => save(s.key, null)} />
      <TbRevealedSoFar seen={seen} next="Where every dollar goes" onopen={(n) => (reveal = n)} />
    </div>
  </div>
</div>
```

## Status

| App | Status |
| --- | --- |
| Golden | Built (0.11 to 0.13), on these shared pieces since 2026-12-19. |
| CeeVee | Next: its stages are its own (profile import, then jobs), same pieces. |
| Backer | After CeeVee. |

Changes to these pieces are made here first, then copied into each app.
