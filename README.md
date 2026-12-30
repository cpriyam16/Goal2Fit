# G2F · Goal to Fit

G2F is a responsive, dark-mode fitness planner that turns a body assessment and a personal goal into an illustrated training plan. It runs in the browser with React, Vite, Tailwind CSS and Lucide icons. No account, paid API or private API key is required.

The [G2F logo](./public/g2f.svg) is shared by the header, footer and browser tab. The glass theme uses opaque panels when backdrop blur is unavailable or reduced transparency is requested.

> **Health notice:** G2F is for adults and provides general estimates, not medical advice or a personalized prescription. Consult a qualified clinician or dietitian before making significant changes to your diet or exercise routine.

## What you can do

- **Assess your starting point:** enter age, biological sex, height, weight, body type and activity level. View live BMI, estimated BMR and TDEE, and an illustrative body silhouette. Metric and imperial units are supported.
- **Set a goal:** choose a goal, target weight, training duration, days per week and available equipment. Compare current and target silhouettes and review estimated calories and protein, carbohydrate and fat targets.
- **Plan your training:** browse a 1–13 month plan with 3–6 training days per week. Each training month is a four-week block. Training days include strength, cardio and stretching; rest days are shown separately.
- **Follow a workout:** see sets, reps or timed intervals, exercise instructions, credited illustrations and a rest timer. Swap exercises when an eligible alternative is available.
- **Track progress:** mark workouts complete and view progress for the selected week and the whole plan. Your plan and checkmarks are saved in the browser.

The silhouettes are stylized illustrations, not measurements or predictions of your future appearance. Exercise selection is limited to the illustrated catalog; bodyweight pulling options are limited without additional equipment.

## Getting started

### Prerequisites

- Node.js `^20.19.0` or `>=22.12.0` and npm
- A modern browser with JavaScript and localStorage enabled
- An internet connection to load the exercise library and images

### Install and run

From the project directory:

```powershell
npm ci
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

### Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build in `dist` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |
| `node --test` | Run the built-in Node.js tests |

`npm run preview` serves an existing build; run `npm run build` first.

## Using the planner

1. Complete your profile and select **Set your goal**.
2. Choose a goal, target weight, duration, training days and equipment, then select **Build my plan**.
3. Browse the month, week and day controls. **Today** jumps to the current workout or recovery day while your plan is active. Select **Details** for a larger illustration and instructions, or use the swap control for an available alternative.
4. Mark a workout complete and use its rest control to start the timer. The running timer stays visible as you scroll through the exercises.
5. Use **Edit profile & plan** to change your inputs, or **Reset** to remove your plan from this browser.

Plans begin on the Monday of the week they are built. Exercise swaps and completion checkmarks are associated with their particular week.

Edits to an existing plan are drafts until saved. **Cancel edits**, **My plan**, or reloading the page discards the draft. Saving profile, unit or target weight changes keeps your schedule, swaps and workout history. Changing goal type, duration, training days or equipment asks for confirmation before replacing the schedule and clearing progress.

## Estimates and safety

- BMI is calculated from height and weight. BMR uses the Mifflin–St Jeor equation with the selected biological-sex input; TDEE applies an activity multiplier.
- The calorie estimate uses approximately 7,700 kcal per kilogram of desired weight change. A warning appears when the requested rate exceeds 1 kg per week.
- Estimated calories are capped at general floors of 1,200 kcal/day for the female equation and 1,500 kcal/day for the male equation. These floors do **not** make a target safe for every person, and a capped target may not achieve the selected timeline.
- Macronutrients, sets, reps and intervals are general starting points. Adjustments for medical conditions, injury, pregnancy, training experience and individual needs require professional guidance. Stop an exercise if it causes pain.

## Data, privacy and limitations

Profile details, goals, derived targets, swaps and checkmarks are stored in the browser's localStorage on the current device. They are not encrypted, synced between devices or backed up. Clearing site data removes them. Resetting the app restores the default profile and clears the saved plan.

Exercise records are fetched from GitHub's raw content service, illustrations are loaded from wger, and fonts are loaded from Google Fonts. These services receive normal browser requests when their resources are requested; profile and goal values are not included in the exercise-data request. External resources may be unavailable or rate-limited. If the library fails to load, use **Try again**; unavailable illustrations show a fallback.

The source dataset may label an exercise as bodyweight even when other equipment is needed. Always review the instructions and choose a suitable alternative.

## Exercise data and image credits

- Most exercise records and instructions come from [Free Exercise DB](https://github.com/yuhonas/free-exercise-db), whose JSON is released under the Unlicense. The Bird Dog entry uses original instructions.
- Exercise illustrations come from [wger](https://wger.de/). Each exercise card and detail view links to the image and its Creative Commons license and identifies the listed author. Some images have no author listed. Images are displayed unmodified.

Review the individual image licenses and attribution details before redistributing or reusing the illustrations.

## Project layout

```text
src/
  components/       Profile, goal, body visualization, workout and dialog UI
  utils/
    exerciseApi.js  Exercise fetching, filtering and workout generation
    fitnessMath.js  Assessment and nutrition estimates
    planSchedule.js Four-week block and date calculations
  App.jsx           App state, persistence and dashboard
  index.css         Application styles
```
