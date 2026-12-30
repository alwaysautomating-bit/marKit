# The State of Enterprise AI: End-of-2026 Address
### *Have We Considered?* · Episode 1 · Full Run Sheet

**Thesis:** Enterprise AI isn't failing for lack of intelligence. It's failing because nobody defined the work first.
**Arc:** Bewildered tourist (01–06) → personal receipts (07–07b) → sincere manifesto (08).
**Runtime:** ~20–23 min raw. Trim tangents in the edit.

**How to read this:** **Bold** = say it word for word. Bullets = riff. ⟲ = say it twice, straight to camera. Stop talking for **3 seconds** between sections. No transitions.

---

## Cold-Open Cheat Sheet (tape next to camera)

| # | Section | Cold open |
|---|---|---|
| 01 | We've Lost the Plot | "I have some questions for the adults in charge." |
| 02 | Consult a Writer | "'Good writing' isn't a thing." |
| 03 | Martha Stewart School | "The best AI governance framework was built by Martha Stewart." |
| 04 | Dairy Aisle Incident | "The internet failed to tell me how much milk to buy." |
| 05 | Godspeed, Agents | "These poor babies are about to meet SAP." |
| 05b | God Bless You, Kenneth | "Every agent you deploy is Kenneth from 30 Rock." |
| 06 | Enablement Identity Crisis | "Hiring someone to tell them what job they're hiring for." |
| 07 | Constraints | "I taught myself to code on a laptop that wouldn't let me open a terminal." |
| 07b | No One Ever Saw It | "In March 2023 I was an AP analyst at a family office, and I was drowning." |
| 08 | We Can Have Nice Things | "So I kept going. Two hundred fifty-one apps." |

---

## 01 · We've Lost the Plot
*2 min · Opening thesis*

**OPEN:** "I've spent the last few weeks looking at the state of enterprise AI, and I have some questions for the adults in charge."

- The most intelligence humanity has ever had, on demand, for pennies. The most capital ever thrown at a single technology.
- Receipts on screen: adoption reports, the YC request list, job postings, Anthropic research.
- Tourist, not critic: "I walked in expecting a feast. Everyone's eating crackers in the parking lot."
- Everyone has access. Nobody is happy. Execs, employees, vendors. The models are fine. The problem is upstream.
- **"We didn't have an intelligence problem. We had a 'nobody wrote down what the job is' problem, and we've spent billions automating around it."**

**CLOSE:** **"Infinite intelligence, unlimited money, and somehow the vibe is 'group project where nobody read the assignment.'"** ⟲

---

## 02 · Has Anyone Considered Consulting a Writer?
*2–3 min · Domain expertise*

**OPEN:** **"Here's a secret the AI industry doesn't want you to know: 'good writing' isn't a thing."** *(Pause.)*

- Good writing is always good *for something*. A news article puts the most important thing first. A PRD has to survive an engineer trying to misread it. An RFI exists so procurement can compare twelve vendors fairly.
- Different readers, different rules, different definitions of "done." Run all three through one "make it professional" prompt and you get three wrong documents in one tone.
- Fluency is not fitness for purpose.
- General intelligence can't infer standards nobody stated. That's a missing spec, not a model limitation.
- The company already has editors, proposal managers and tech writers who carry those standards in their heads. Nobody asked them. They bought a tool instead.

**CLOSE:** **"I believe the industry used to call this requirements gathering."** ⟲

---

## 03 · The Martha Stewart School of AI Engineering
*3 min · Institutional knowledge*

**OPEN:** **"The most sophisticated AI governance framework I've ever seen was built by Martha Stewart, and it predates the iPhone."**

- An editorial empire: magazines, TV, books, products. One quality bar, hundreds of people.
- How? Style guides. Test kitchens. Recipes tested repeatedly before publication. Editors, reviewers, approvals. Everyone knew The Rules.
- That's a content system: inputs, standards, review loops, quality gates, a single source of truth. The exact architecture enterprises now say they need for AI.
- "I'm standing in a Fortune 500 company with a seven-figure AI budget, and they cannot tell me which version of the brand guidelines is current."
- Institutional knowledge is the moat. AI applies The Rules beautifully, if someone wrote them down. Martha wrote hers down.

**CLOSE:** **"Martha Stewart had an enterprise content governance strategy in 1994. What are y'all doing?"** ⟲

---

## 04 · The Dairy Aisle Incident
*2 min · Human-centered design*

**OPEN:** **"I'd like to tell you about the time the entire internet failed to tell me how much milk to buy."**

- Grocery store, phone, squinting, because the eyes aren't what they were. Unfunded founder, so one recipe's worth, not a pantry restock.
- One number needed: how much milk.
- Pop-up. Life story. Ad. Autoplay video. Ad that shifts the page. Pop-up asking you to rate the recipe you haven't made.
- None of that is a technology failure. Every pixel was engineered by well-paid people to optimize *something*. Just not you, and not the milk.
- Enterprise parallel: incentives that serve the system, not the human. Now picture an AI copilot built the same way.

**CLOSE:** **"You have successfully engineered a technologically sophisticated way for me to not know how much milk to buy."** ⟲

---

## 05 · Godspeed to the Enterprise Agents
*2–3 min · Agent architecture*

**OPEN:** **"I read the research on how AI agents behave in carefully designed environments, and my first thought was: oh, these poor babies are about to meet SAP."**

- Credit where due: the research is sophisticated. Clean tools, clear objectives, documented environments. *(Insert: quote the Anthropic report exactly.)*
- Now the real enterprise: a 2009 ERP customization nobody remembers. A field called `STATUS_2_FINAL_USE_THIS`. An approval rule that lives in Linda's head, and Linda's on PTO.
- Undocumented exceptions, inconsistent data, three systems that each hold "the truth."
- Humans get through it on tribal knowledge and Slack DMs. We're handing it to an agent and calling it autonomy.
- Autonomy multiplies whatever clarity you already have. Zero clarity means confident chaos at machine speed.

**CLOSE:** **"Before we give the agents more autonomy, could we perhaps establish what the hell is supposed to happen?"** ⟲

---

## 05b · God Bless You, Kenneth
*2–3 min · Agent behavior and failure design*

**OPEN:** **"The problem with AI agents isn't that they're dumb. It's that they are desperate to please you."** *(Pause.)* **"Every agent you deploy is Kenneth from 30 Rock."**

**Beat 1: Too optimized**
- LLMs and agents are tuned to finish, not to stop. "Absolutely, my king. Right away, my king."
- Default build patterns assume you already know architecture. Novice, intermediate, even good users don't know to design for the moment the agent *doesn't know*. The tooling never tells them.
- Act it out: Kenneth spins up an agent swarm. Instruction: "no mistakes." He hits a missing field, an ambiguous requirement, a file that isn't there.
  - *(Nervous for half a second.)*
  - *(Big smile.)* **"No, it's fine! We'll just do this and sort that out later! Okay byeeee!"**
- **"So when does that mistake get discovered?"**

**Beat 2: The bill comes due**
- The attorney who filed fake cases *(insert a real, verified case, e.g. Mata v. Avianca, 2023)*: finds out in front of a judge, at literally the worst possible moment.
  - "Those models weren't ready, and you didn't check your sources. That's not an AI failure. That's a you failure with extra steps."
- Or after money moves. $10k? $100k? *(Shrug.)* "Don't know. Nobody built the part that would have told you."
- **"Y'all keep wiring these wildly unstructured things into your repos and your payment info, and then you have the audacity to be surprised when The Thing happens."** ⟲

**Beat 3: The turn**
- **"An unknown is not a failure. An unknown is information."**
- It tells you exactly where to go look. The most valuable signal in the system, and the default is to paste right over it.
- Pasted-over unknowns go onto the tech-debt pile, which is radiating SEP energy: Somebody Else's Problem. *(Optional: "Douglas Adams. Too niche. Anyway.")*
- What to do:
  1. **Ruthlessly hunt for unknowns and ambiguous wording** before the agent runs.
  2. **Build safe failure paths.** "I don't know" is an allowed, rewarded output.
  3. **Make stopping cheap and guessing expensive.** Flag, escalate, park. Never improvise.

**CLOSE (do both, choose in the edit):**
- **"Your agent doesn't need more confidence. It needs permission to say 'I don't know.'"** ⟲
- **"God bless Kenneth. Do not give Kenneth your credit card."** ⟲

---

## 06 · The AI Enablement Identity Crisis
*2 min · Hiring and adoption*

**OPEN:** **"I've read a lot of AI job postings this year, and I'm fairly sure half these companies are hiring someone to tell them what job they're hiring for."**

- Read one or two real postings, deadpan *(screenshots, names blurred)*. Prompt engineer, change manager, data scientist and evangelist in one role, at an associate's salary.
- Meanwhile the ops lead who quietly fixed the process for eight years isn't in the AI meeting.
- Employee side: "We gave you an AI tool!" Now I review its output, fix its output, log my usage, attend the training and fill in the adoption survey. You added a job. You didn't remove one.
- Wrong metric: seats, prompts and usage dashboards measure AI appearing, not work disappearing.
- *(Spare line:)* "The question isn't what to build. It's whether anyone's looking at the work."

**CLOSE:** **"The measure of AI enablement should be how much work disappears, not how much AI appears."** ⟲ *(Hero quote graphic.)*

---

## 07 · Constraints. Y'all Need Some.
*2 min · Engineering philosophy*

**OPEN:** **"I once taught myself to code on a laptop that wouldn't even let me open a terminal. Best thing that ever happened to me."**

- No money, no admin rights, no permission. Everything had to be simple, safe and correct, or it didn't ship.
- Independent, unfunded builder: every API call costs you personally. So you ask the question rich teams skip: does this step even need intelligence?
- Most of the work is structure: rules, templates, lookups, validation. Deterministic, cheap, right every time. Save the model for the parts that need judgment.
- "Controls aren't the enemy of AI. Controls are the spec. They tell you what 'safe' means before you build."
- **"The companies upset about guardrails are usually the same ones handing their agents a credit card with none."** ⟲
- **"Simplicity isn't the absence of sophistication. It's what sophistication looks like when it's finished."**

**CLOSE:** **"Intelligence is expensive. Structure is reusable."** ⟲
*(Alt/quote graphic: "I respect the controls. I build inside them. That's not a limitation. That's the job.")*

---

## 07b · No One Ever Saw It
*3 min · Origin story · No bits. Just tell it.*

**OPEN:** **"I want to tell you why this makes me so angry. I've been the person in the room who could have fixed it, and I was the one shown the door."**
*(Or, quieter:)* **"In March 2023 I was an AP analyst at a family office, and I was drowning."**

**Beat 1: The pressure** *(stack it fast)*
- Ultra-high-net-worth wealth management. One family, dozens of people running a massive estate.
- Venture commitments. Multimillion-dollar properties. California homes in mudslide zones that every high-end insurer refused to cover. Coverage placed three days before it lapsed.
- Then SVB failed, and that's where the money was. Hundreds of millions moved before end of day.
- **"Did we say 'this is the way we've always done it'? Absolutely not. We hopped right to it, figured it out, and no one was the wiser."**
- Afterward everyone got *more* risk-averse, as they should have. More rules, more steps.

**Beat 2: The tools**
- All of it run on manual Asana entries and a shared Google Sheet. Every payment teed up by hand as a wire.
- "My first question is always: Why? Who said? Where? Then I put on my readers, sigh really hard, and get to work."
- Found a $20/month invoice parser. US-hosted data, plain OCR, nothing fancy.
- **"No. We don't need another tool."** In the same breath: go faster, be better.

**Beat 3: 3am** *(slow down)*
- "So I did." Became the in-house software expert, earned the Asana ambassador badge, coached the team a little at a time.
- Groundwork: data science class (Jan 2022), *Automate the Boring Stuff* and coding research through 2022, Scrum Master cert (May 2022), joined the family office end of June 2022.
- 2023 goal: learn Python. Automate the boring stuff.
- 3am, everyone asleep, asking ChatGPT for help. Vibe coding wasn't a thing yet.
- "I'm asking it what 'pass the PDF to the file path' means, and it's explaining it to me."
- "I practiced on sample invoices off the internet. Totally unrelated data. No client information ever touched it."
- "I couldn't even open a terminal on my work laptop, because of the security controls. Good. That's how it should be."
- "The controls were there for a reason. I deeply respect them. I didn't fight them. I built inside them."
- **"Constraints don't stop good work. They force it to be better."** ⟲
- It worked. Invoices parsed, folders and subfolders built, files named automatically. **"Document tree tidy as hell."**
- Kept going: automated vendor onboarding, a hub for verified wire instructions.
- **"I wanted it rock solid before I showed anyone, because I came from a world where you don't get to be wrong with other people's money."** ⟲
- **"I felt what it feels like when the bandwidth opens up. When you're under crushing pressure and suddenly you can breathe. That's what this technology is *for*."** ⟲

**Beat 4: The review** *(plain, let silence work)*
- Q3 performance review day. Ready to show them. "I finally had the beginnings of metrics."
- "I was told I was not the right fit for the role." *(Pause.)*

**CLOSE:** **"No one ever saw it."** *(Hold.)*
*(Long-cut bridge only:)* **"So when companies spend millions to 'find AI talent,' it's probably already sitting in your AP department at 3am."** ⟲

---

## 08 · We Can Have Nice Things
*2 min · The manifesto · Sincere*

**OPEN:** **"So I kept going. Two hundred fifty-one apps."** *(Let it land.)*

- "Not all of them are for production. They were reps."
- "What worked, I built on. What kept working moved to Claude Code. The rest taught me something."
- **"Same method as 3am in 2023: try it, test it, keep what survives."**
- **"And people keep telling me the hard question in AI is 'what should we build?'"**
- *(Readers on, big sigh.)* **"Babe. Look at your work. It's right there. Every step you hate is a build."**
- **"You can build almost anything with enough spite and tokens."** ⟲
- *(Softer, to the lens:)* "But spite and tokens aren't a strategy. This technology can give people their time back. That's why I care. Here's the actual order:"
  1. **Look at the work.**
  2. **Understand the humans.**
  3. **Remove work.**
  4. **Establish the rules.**
  5. **Build the solution.**
  6. **Apply intelligence where it matters.**
- "That's the order. Most companies start at step six."

**CLOSE:** **"None of this is hard. It's just unglamorous. And on the other side of the unglamorous part, I promise, we can have nice things."** *(Hold the look. Stop.)*

---

## Quote Graphics (pick 8–12)

1. "The measure of AI enablement should be how much work disappears, not how much AI appears."
2. "Intelligence is expensive. Structure is reusable."
3. "An unknown is not a failure. An unknown is information."
4. "Your agent doesn't need more confidence. It needs permission to say 'I don't know.'"
5. "God bless Kenneth. Do not give Kenneth your credit card."
6. "Martha Stewart had an enterprise content governance strategy in 1994. What are y'all doing?"
7. "I believe the industry used to call this requirements gathering."
8. "Constraints don't stop good work. They force it to be better."
9. "I respect the controls. I build inside them. That's not a limitation. That's the job."
10. "251 apps. Not all for production. They were reps."
11. "You can build almost anything with enough spite and tokens."
12. "Before we give the agents more autonomy, could we establish what the hell is supposed to happen?"

---

## Recording Notes

- Vertical, 4K if storage allows. Centered, with room for captions and cropping.
- 3 seconds of silence between sections. Fresh cold open every time. No "which brings me to..."
- Repeat every ⟲ line to camera at least once.
- Keep the tangents, faces, disbelief and sarcasm. Cut for length later.
- Steve cadence: claim → pause → proof. Rule of three. Silence before every punch.
- Bourdain energy: curious, then bewildered. Aim jokes at systems, not people.
- 07b and 08: drop the bit entirely. Slower, softer, eyes on the lens.

---

## Pre-Publish Checklist

- [ ] **01 / 05 / 06:** Pull exact adoption-report figures, Anthropic research wording, YC request, real job postings. Blur company names unless cleared.
- [ ] **05b:** Use a verified attorney sanctions case. Mata v. Avianca (2023) = sanctions and fines, *not* disbarment. Don't say "lost his license" without a confirmed case.
- [ ] **05b:** Keep $10k / $100k framed as hypotheticals (keep the shrug).
- [ ] **05b:** Kenneth is an impression and reference only. No 30 Rock footage or stills.
- [ ] **03:** Martha Stewart is an affectionate cultural reference. Never imply endorsement.
- [ ] **07b:** Don't name the employer or the family. Round all numbers. Drop bank names and payment cadences.
- [ ] **07b:** Say **FDIC** (deposit insurance, $250k limit), not FTC.
- [ ] **07b:** No villain. "No one ever saw it" does the work.

---

## Content Map: One Yap, 30+ Assets

| Asset | Count | Where |
|---|---|---|
| Standalone clips | 10 | TikTok · Reels · LinkedIn |
| Written opinion posts | 10 | LinkedIn |
| Quote graphics | 8–12 | Instagram · Stories |
| Long-form essay | 1 | Website · Newsletter |
| Origin-story essay (07b) | 1 | Website · LinkedIn |
| Full video editorial | 1 | YouTube |
| 2027 manifesto | 1 | Pinned brand content |

**Series:** *Have We Considered?* · **Philosophy:** *We Can Have Nice Things*
**The yap is the thesis. The builds are the evidence.**
