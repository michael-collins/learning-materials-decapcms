# DART Pathways Plan

**Status:** draft, 2026-09-28. Items marked **Decided** are Michael's decisions. Everything else is a proposal to correct, and **Placeholder** marks guesses that will change once the content has hours.

---

## 1. Enrollment model (Decided)

| | DART 203 | DART 303, first run | DART 303, second run |
|---|---|---|---|
| **Took 203** | CGI Foundations | Pathway X | Pathway Y, or X at a higher level |
| **Skipped 203** | — | CGI Foundations | Pathway X |

- DART 203 *is* the CGI Foundations pathway.
- 203 is not a prerequisite for 303. Students who skip it take Foundations in their first run of 303.
- Foundations has **one level** and is **identical** in 203 and 303.
- Foundations is the prerequisite for every other pathway. It works on the honor system; nothing enforces it.
- A 303 student can test out of Foundations by asking the instructor.
- 303 can be taken twice. A repeat run must be a different pathway, or the same pathway at a higher level.
- The 6-week and 15-week runs carry the **same credits**. The work is the same, just condensed.
- DMD 100/300/400 are set courses and out of scope.

## 2. Design principles

1. **Content is chosen once; the course length changes only the pacing.** This follows from both lengths carrying the same credits.
2. **Canvas grades checkpoints and finals, not specific content.** One shell structure then serves DART 203 and 303 at both lengths.
3. **The student's plan is the contract.** It states what is due at each checkpoint, and the instructor grades against it.
4. **Prerequisites are declared, not enforced.** The plan records how the student completed Foundations, and which pathway and level they did before if this is a repeat.
5. **Projects accumulate.** A project's phases (pre-viz, production…) are checkpoint work. Its finished result is graded separately as the project final.

## 3. Canvas shell template

All four offerings (203 or 303, 6 or 15 weeks) use the same structure. Only the due dates differ. Build the shell once, copy it, then set the other schedule's dates with Canvas's bulk date editor.

### Assignment groups

| Group | Assignments | Rubric | Weight (Placeholder) |
|---|---|---|---|
| Plan | Plan | Written statement | 10% |
| Checkpoints | Checkpoint 01–15 | Exercise | 50% |
| Project | Project final | Project | 30% |
| Reflection | Reflection | Written statement | 10% |

### Checkpoints

- There are 15 checkpoints, each about **1/15 of the course's total work**. For a 3-credit course that is roughly 9 hours each.
- **15-week run:** one checkpoint per week.
- **6-week run:** 2–3 per week. For example, weeks alternate three and two due dates: 3 + 2 + 3 + 2 + 3 + 2 = 15.
- Each submission contains whatever the student's plan lists for that checkpoint, plus a short report. Later, the site will generate a report form that already lists the checkpoint's work.
- Checkpoints are graded with the Exercise rubric (Steps completed, Attention to detail, On time), measured against the plan. Every DART exercise already embeds this rubric.

### Project final

- There is one per run.
- **Foundations:** Everyday Objects, as renders or as a poster series.
- **Other pathways:** the pathway's project at the student's level.
- It is graded with the Project rubric. For Foundations, "Technical mastery" is judged using the Foundations technical checklist in §4.
- It includes the work statement the DART projects already require.

### Plan and reflection

- **Plan** (week 1):
  - **Pathway students:** the generated plan, a statement of intent, and their declarations (how Foundations was completed; prior pathway and level if repeating).
  - **Foundations students:** their plan is fixed, so they submit a statement of interests and the pathways they are curious about.
- **Reflection** (end of run):
  - **Everyone:** what was planned versus what was done, with evidence against the objectives.
  - **Foundations students** also draft the pathway for their next run. This is where they explore pathways with purpose.

### Other notes

- **Mixed sections:** a 303 section with both Foundations and pathway students needs no special handling. A test-out approval only changes that student's plan.
- **Rubric gap:** Canvas needs rating levels with points, but the four rubrics have criteria only. Also, in all four rubric files the last criterion is cut short by a stray `allowEmbed: true` line.

## 4. CGI Foundations pathway

This is a strawman built only from what is on the site today; replace it freely. The target role is 3D Artist, taken from the `cgi-foundations` specialization page.

### Theory

| Lesson (site estimate) | Lecture |
|---|---|
| History of CGI (2h) | — |
| 3D Modeling Fundamentals (4h) | Introduction to Modeling |
| Texturing & UV Mapping (4h) | Introduction to Texturing |
| Lighting Principles (3h) | Introduction to Cameras, Lighting, and Rendering |
| Camera Composition (2h) | (same lecture) |
| Rendering Techniques (3h) | (same lecture) |

The six lessons have objectives but almost no content yet. Writing them is the main authoring job, and since every student passes through Foundations, it is the most valuable content to write first.

### Practice

- **Airline chair:** model → texture → light and render. This is the page's "Modeling a chair".
- **Room:** model → texture → render. This is the page's "Modeling a room".
- **DART 203's current exercises** (chess set, gem, diamond, snowflake, low-poly animal, metal horse head): your call whether they become modeling warm-ups inside Foundations or are retired.

### Project

Everyday Objects (renders or posters) runs pre-viz → intention statement → production (model, texture, light, render, grade) → work statement → final upload and critique.

### Exit criteria: Foundations technical checklist

These come from the page's test-out list. The same list serves the project final and test-out requests.

1. Polygonal models have good edge flow
2. Models have appropriate polygon density
3. Textures have minimal stretching
4. UVs are clearly laid out and well packed
5. PBR materials are properly configured
6. Good file and asset organization
7. Scene is well lit, using scene lights or emissive materials
8. Renders are high quality
9. B+ or better on lecture quizzes. The site has no quizzes, so these would live in Canvas.

### Checkpoint sequence (Placeholder pacing)

| Checkpoint | Work |
|---|---|
| 01 | Orientation; History of CGI |
| 02–03 | Modeling lesson and lecture; model the airline chair |
| 04 | Texturing lesson and lecture; texture the airline chair |
| 05 | Lighting, camera and rendering lessons and lecture; light and render the chair |
| 06–08 | Room: model, texture, render |
| 09 | Everyday Objects: pre-viz and intention statement |
| 10–14 | Everyday Objects: production |
| 15 | Everyday Objects: final renders. The project final and reflection are due at the end of the run. |

## 5. Other pathways

- Each pathway fits **one run** and is offered at **Beginner, Intermediate and Advanced**. The level picks the tier of each practice sequence and of the project. Every DART exercise and project already carries a `difficulty` value.
- **The four built pathways** (Compositor, Game Artist, Short Film, Short Film & VFX) need to change:
  - Drop `cgi-foundations` from their specialization lists.
  - Require the Foundations pathway instead.
  - Shrink to fit one run; today they span 14–32 weeks.
- **Most tiered content today:** Short Film/Animation, which has animation and rigging at all three levels plus Ideas in Motion. Game Artist has sculpt/retopo and Real-time Game Environment, but little at Beginner and Intermediate.
- **The nine empty pathways** stay hidden until they are developed. The listings currently ignore `published`, so hiding them needs a small code change.

## 6. Site changes, in order

1. **Foundations pathway:**
   - Create it from `cgi-foundations`.
   - Fold in the empty `fundamentals` pathway and the placeholder `fundamentals` specialization.
   - Add a test-out section ("request from your instructor", plus the checklist).
2. **Pathway prerequisites:**
   - Make them references to pathways (schema and CMS field). `PrerequisiteSection` already supports pathways.
   - The pathway page shows prerequisites, objectives and duration. None of these display today.
3. **Hiding:** make the listings honor `published`, and hide the empty pathways.
4. **Cleanup:**
   - Fix the 5 corrupted frontmatter files (4 rubrics, plus the empty title on `compositing`).
   - Hide the placeholder "Export Common Cartridge" button.
5. **Foundations book:** base it on "Getting Started with 3D Animation", whose Chapter 2 is close already, and add the checkpoint schedule.
6. **Metadata:**
   - Add hours to DART exercises and projects.
   - Record the order of multi-part series.
   - Declare project phases as schedulable parts.
7. **Pathway generator,** once one non-Foundations pathway has content:
   - It asks for the course, Foundations status, and prior pathway and level.
   - Then interest → pathway, then level, then length.
   - It produces a plan page, a plan book, and checkpoint report forms.

## 7. Open decisions

- Grade weights and points per assignment.
- What happens to DART 203's current exercises.
- Which non-Foundations pathway to build first.
- Whether plan changes mid-run are allowed only between projects.
- Whether one project final per run is enough, or a 15-week run should have a midpoint project too.
