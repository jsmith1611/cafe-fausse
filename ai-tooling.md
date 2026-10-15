# AI Tooling

## Tools used

- **Claude Code** (Anthropic), running in the VS Code extension on Windows, using the Claude Opus model. It was the main development tool. It read the SRS and rubric, wrote the code, ran commands in the terminal (git, npm, pip, Docker, pytest), drove a headless browser to test the site, and opened pull requests on GitHub.
- No other AI code-generation tools were used. Two of the four course-supplied images are AI-generated; the extra photos are royalty-free Unsplash images (see the README).

## How I used it

**1. Planning from the requirements.** I loaded the SRS PDF and asked for a plan before any code was written. Claude proposed:

- the stack details (Vite, React Router, Flask with SQLAlchemy and Alembic, PostgreSQL)
- the database schema
- the API endpoints
- a phased build order
- a requirements-traceability table

It also flagged decisions the SRS leaves open. I made those calls: run PostgreSQL in Docker, and use 30-minute reservation slots. When I later gave it the grading rubric, it adjusted the plan:

- a private GitHub repo with the grader as collaborator
- this `ai-tooling.md` file
- a demo script that shows the database directly rather than through an admin page
- helper commands to fill a time slot for the "fully booked" demo

**2. Building in phases with reviewable pull requests.** The work was split into six phases:

1. scaffold
2. database and booking logic
3. layout and home page
4. content pages
5. reservations page
6. polish and documentation

Each phase was developed on its own feature branch and submitted as a GitHub pull request with a summary and test notes, which I reviewed and merged. Claude wrote the code, and I reviewed the running site in my browser after each phase and gave feedback.

**3. Testing.** I asked Claude to verify its work rather than just write it. Besides 39 pytest tests, it:

- wrote browser automation scripts (Puppeteer) that loaded every page in Chrome, Edge and Firefox at phone, tablet and desktop sizes
- took screenshots and reviewed them
- checked for console errors and horizontal scrolling
- filled in and submitted the forms
- compared what the confirmation screen showed with the rows in PostgreSQL

It also ran a concurrency test: 35 simultaneous bookings for one slot gave exactly 30 reservations on 30 different tables.

**4. Content and assets.** It wrote the founder biographies and supporting copy around the SRS text (the SRS wording itself is used verbatim). It searched Unsplash for extra food and kitchen photos, and checked each photo's license and photographer on its Unsplash page before using it. It also compressed all images, cutting about 3.6 MB to 1.2 MB.

**5. Documentation.** It drafted the README, the demo script and this file, which I then edited.

## What worked well

- **Turning the SRS into a complete plan quickly.** Mapping each functional requirement to a specific file made it easy to confirm nothing was missed.
- **Back-end design.** The reservation logic came out more robust than I would have written on a first pass: a database lock per time slot, a unique constraint as a safety net, and all-or-nothing transactions. Claude also explained the reasoning, which helped me understand it well enough to present it.
- **Self-checking with evidence.** Running the app and looking at real output (screenshots, test results, database rows) caught real bugs before I saw them:
  - after submitting an empty reservation form, focus didn't move to the first error
  - a confirmation message promised an email that the app never sends
  - the first gallery layout left gaps in the grid
- **Speed on repetitive work.** Responsive CSS, form validation in both browser and server, and documentation would have taken much longer by hand.
- **Git hygiene.** Feature branches, descriptive commits and pull request write-ups for every phase.

## What didn't work as well

- **It missed a bug that I caught by looking at the site.** After phase 3, the home page showed for a second and then went blank in my browser. Its own checks had only loaded each page once, so they missed a React effect that crashed the whole page. Once I described the symptom, it found and fixed the cause within minutes. It then added an error boundary, and from then on its checks included navigating between pages. **Lesson:** automated checks are only as good as what they test; I still need to click through the site myself.
- **Environment surprises.** My machine already had two PostgreSQL installations, on ports 5432 and 5433, so the first database connections failed with confusing password errors. It took a few rounds of diagnosis to find this and move the project's database to port 5544.
- **Tooling quirks on Windows.** Some shell commands with complex quoting failed in the Windows terminal, and it had to switch to writing files directly. A few browser-automation failures were problems in its test scripts, not the website. It handled these by investigating before changing any site code, but they cost time.
- **Web search summaries weren't fully reliable.** Photo IDs and photographer names from search results had to be confirmed on each photo's own page before being credited.
- **Guardrails needed my input.** Creating the GitHub repository and merging pull requests required my explicit approval, which was the right call, since those actions are visible to others.

## My takeaways

AI tooling was most valuable when I treated it like a fast collaborator whose work I review, not an oracle. I got the best results by:

- giving it the full requirements and rubric up front
- making the product decisions myself
- asking it to prove that things work (tests, screenshots, database queries)
- checking the running site with my own eyes

## Other prompts after testing myself

- The category buttons on the menu page were cut off in mobile in portrait orientation, the styling had to be updated to fix this

- The lightbox arrows were not centered in the circles they were in, also I moved them to a fixed bottom so they didn't move when navigating through the photos

- The AI agent originally had greyed out time slots that were already fully booked so a user couldn't even select them. I allowed them to be selected to properly demonstrate the error message that was one of the requirements

- A few more styling changes were needed after checking the layout for other devices sizes in landscape

- I asked the AI to update the documentation
