# KBU Hackathon 2026 — Project Criteria and Team Guide

**InnoZ team working guide.** The participant scoring rubric awards 100 points. Idea and pitch account for 60 of them. When choosing a feature, ask which user problem it solves, what improves for that user, and how a judge will see that improvement during the demo.

## 1. Participant scoring rubric

The criteria and weights below come from the photographed *KBU Hackathon 2026: Participant Scoring Rubric*. The evidence column translates the sheet into practical ways to demonstrate each criterion. The team workflow and Lost & Found example later in this guide are suggested ways to prepare.

| Category | Points | What judges assess | Evidence to show |
|---|---:|---|---|
| Idea & Innovation | 10 | Problem and theme alignment. Does the idea address the stated challenge and the intended user’s problem? | Name the affected person, the specific difficulty, and the connection to the theme. Demonstrate the moment your solution helps. |
| Idea & Innovation | 10 | Originality and innovation. What is distinctive or meaningfully improved? | Describe how people handle the task today. Show the specific step your approach improves. An improvement to an existing idea can qualify. |
| Idea & Innovation | 10 | Value proposition and user benefit. Why would someone use it? | Give one realistic user scenario and explain what becomes easier or possible for that person. |
| Presentation & Pitch | 10 | Problem framing and clarity. Can the audience understand the problem, audience, and purpose? | Open with a person facing a concrete problem. Explain the purpose of the project in plain language. |
| Presentation & Pitch | 10 | Story structure and explanation. Can judges follow the argument from problem to outcome? | Connect problem → users → solution → demo → benefit → next step. Match each major claim to something judges can see or verify. |
| Presentation & Pitch | 10 | Delivery, timing, and Q&A. Does the team communicate clearly and respond professionally? | Rehearse speaker handoffs, audibility, and the organizer’s time limit. Answer questions directly and acknowledge limitations. |
| Implementation & Functionality | 5 | Core functionality. Does the prototype perform its main promised action? | Show the primary user completing that action in a live or recorded demonstration. |
| Implementation & Functionality | 5 | Completeness and demo evidence. Is there a coherent journey from start to finish? | Use sample data, show the outcome, and identify simulated, mocked, or incomplete steps. |
| Implementation & Functionality | 5 | Technical execution. Is the approach appropriate and competently applied? | Trace one action through the interface, main components, and data flow. Explain a technical choice in terms of the task. |
| Implementation & Functionality | 5 | Reliability and integration. Do the demonstrated parts work together consistently? | Repeat the demo from a known starting state. Show sensible handling of an error or limitation and prepare a backup. |
| Product & Design (UX/UI) | 5 | User flow and usability. Can the user find and complete the main task? | Show the entry point, clear action labels, navigation, and feedback when the task finishes. |
| Product & Design (UX/UI) | 5 | Visual hierarchy and readability. Can users see important information and actions? | Make the primary action prominent. Check headings, spacing, text size, and contrast with realistic content. |
| Product & Design (UX/UI) | 5 | Consistency and interface quality. Do screens behave and read consistently? | Reuse buttons, form controls, typography, spacing, and wording for the same actions. |
| Product & Design (UX/UI) | 5 | Accessibility and responsive behavior. Can likely users operate the interface on their devices? | Check visible labels, contrast, keyboard and touch controls. Show the main task at the target screen size. |

**Score check:** Idea & Innovation 30 + Presentation & Pitch 30 + Implementation & Functionality 20 + Product & Design 20 = **100**.

## 2. Competition details to confirm

The supplied sheet explains judging and gives live and recorded demonstrations as examples of evidence. The following event details remain open on that sheet. Record the organizer’s answers here so everyone works from the same information.

| Question for the organizer | Confirmed answer or official reference |
|---|---|
| What is the exact challenge statement or theme? | Pending |
| How much time is allocated to the pitch, demo, and Q&A? | Pending |
| What work may be prepared before the event? May we reuse Figma templates, Figma Make output, generated code, or existing code? What disclosure is required? | Pending |
| What must we submit, through which channel, and by what deadline? | Pending |

## 3. Requirements brief for team approval

Complete this short brief together before splitting design, coding, and pitch work. The strongest test of scope is whether the team can describe one complete demo using the agreed requirements.

| Decision | Fill in for your project |
|---|---|
| Challenge and user | The theme is ___. Our primary user is ___ when they need to ___. |
| Current difficulty | Today the user ___. The difficult step is ___. We learned this from ___. |
| Proposed improvement | Our solution changes ___ so the user can ___. |
| Demo scope | The journey starts with ___, includes ___, and finishes when the user sees ___. |
| Acceptance check | Given ___, when the user ___, the system must ___. Verify it by ___. |
| Prototype boundaries | Working functionality ___. Sample data ___. Simulated steps ___. Deferred features ___. |
| Ownership | Requirements/design ___. Implementation ___. Demo/testing ___. Pitch ___. |

If an idea comes up after approval, record the proposed change, the user benefit, the affected screens or data, and the effect on the demo. If the team accepts it, update the brief and the acceptance check together. This lets teammates work concurrently from the same decisions.

## 4. Worked example — Lost & Found

Use this example to practice the method. Confirm the event theme before selecting a competition project.

**Scenario.** A student leaves a blue bottle in the library. In this example, found-item photos appear in a campus group chat. The student can recognize a likely match, but must scroll through posts and message someone to learn whether a claim was received. The proposed improvement is a searchable campus listing with a claim receipt. The observable benefit is that the student can find a matching report and see that their request reached staff. Returning the physical item would require a later handover.

| Journey step | Figma screen and primary action | Acceptance check for the working prototype |
|---|---|---|
| Find the item | Search results. Search for “bottle” and filter by location. | With a sample library bottle and cafeteria bottle, selecting Library shows the library result. An unmatched search explains how to try again. |
| Identify a likely match | Item details. Read the found location and date, then choose **Claim this item**. | The detail screen shows the selected report and the claim form keeps that report selected. |
| Submit a claim | Claim form. Describe an identifying feature and choose **Submit claim**. | Missing required information produces a clear field message and preserves the entry. A valid submission creates a claim linked to the selected report. |
| Confirm receipt | Confirmation. Read the claim reference and **Pending review** status. | The reference matches the saved claim. Show confirmation only after the save succeeds. If saving fails, offer a retry. |

**Design handoff.** Connect the four screens in Figma. Include the empty search result, required-field error, failed submission, and success state. For each state, tell the developer what triggers it and what the user can do next. Identify which values come from sample data and which come from the running application.

**Usability check.** Give a teammate the scenario “You lost a blue bottle at the library. Find it and send a claim.” Let them try without coaching. Note the first moment they hesitate, revise that screen, and repeat. Check the flow on a phone and complete it once using a keyboard.

## 5. Demo and pitch rehearsal

| Pitch moment | What to say or show |
|---|---|
| Opening | Introduce one user and the moment they experience the problem. Connect it to the announced theme. |
| Existing approach and idea | Describe how the user handles it today and the specific change your team built. |
| Demonstration | Start from the user’s normal entry point. Perform the main task and pause on the result so judges can read it. Identify any simulated step when it appears. |
| Benefit | Point to what just became possible. In the example, the student has a claim reference and knows staff review is pending. Report measured improvements only if you measured them. |
| Next step and Q&A | Name the most important unfinished step. Be ready to explain one design choice, one technical choice, and one limitation. |

**Example technical answer.** If the team implements the example in Django, the claim form sends the selected report and identifying description to a view. A service validates the request and saves the linked claim. The confirmation screen displays the reference returned after that save. During rehearsal, verify the reference against the stored record. Adapt the explanation to the implementation you actually demonstrate.

**Backup rehearsal.** Reset the sample data, repeat the journey, and check that the result is visible on the presentation screen. Prepare a recording of the working path. Assign one person to switch to it if the live demo fails, and state clearly when playback begins.

## 6. Final team review

Use each checkbox as a rehearsal question. Where the answer is uncertain, assign a teammate to close the gap or explain the limitation.

- [ ] We can state the theme, target user, problem, current approach, and improvement in plain language.
- [ ] Every promised core action has a visible outcome and a repeatable acceptance check.
- [ ] A teammate can complete the primary journey without instructions from its designer.
- [ ] The main action and its feedback remain readable on the target device. Keyboard and touch interactions work where applicable.
- [ ] We can identify working features, sample data, simulated behavior, and incomplete work during the demo.
- [ ] The team has rehearsed speaker handoffs, the running prototype, the backup recording, and Q&A within the confirmed time.
- [ ] The submission matches the organizer’s confirmed format, deadline, and tool-use rules.

**Rehearsal scorecard.** Review each criterion in section 1. Give it a provisional score up to its listed maximum, then add the scores within each category. Use the lowest-evidence criterion to choose the next rehearsal fix.

| Category | Team estimate | Evidence or remaining fix | Owner |
|---|---|---|---|
| Idea & Innovation | ___ / 30 | | |
| Presentation & Pitch | ___ / 30 | | |
| Implementation & Functionality | ___ / 20 | | |
| Product & Design (UX/UI) | ___ / 20 | | |
| **Total** | **___ / 100** | | |
