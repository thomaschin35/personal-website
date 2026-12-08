---
# ─────────────────────────────────────────────────────────────────────────────
# How to edit this case study:
# • Write plain Markdown below. Each "## " heading is a section and shows up
#   in the side menu; "### " makes a sub-heading inside a section.
# • Images live in this folder. Add one with a caption like this:
#     ![What the image shows, for screen readers](./sketch-quiz.jpg)
#     *Caption under the image*
#   The caption is the italic line directly under the image, with no blank
#   line between them. Wrap images in <div class="gallery"> to show two across.
# • Video clips live in public/case-studies/linkedin-learning/ (an .mp4 plus a
#   .jpg of its first frame) and use the <figure class="clip"> block below.
#   They play while on screen, muted, on a loop.
# • A <div class="todo"> box shows as a dashed "To write" prompt.
# • draft: true keeps the page and its link out of the published site.
# ─────────────────────────────────────────────────────────────────────────────
title: LinkedIn Learning Redesign
kicker: UX case study
dek: How I redesigned LinkedIn Learning so busy career-changers have a reason to come back, using an adaptive challenge after each module and a dashboard that ties every lesson to the job they want.
facts:
  - { label: Course, value: "CS 6460 Educational Technology, Georgia Tech" }
  - { label: When, value: Fall 2026 }
  - { label: My role, value: Designed the Adaptive Challenge and the learner dashboard }
  - { label: Team, value: "Five of us: Josalyn Chow, Bella Yang, Pranav Nandakumar, Vinesh Balaji and me. Each redesigned one learning challenge, then we merged them into one prototype" }
  - { label: Tools, value: "Figma, HTML, paper" }
summary:
  problem: LinkedIn Learning is mostly passive video. Nothing brings learners back, a wrong quiz answer leads nowhere, and progress feels cut off from the job they're working towards.
  did: An Adaptive Challenge at the end of each module that starts easy, rewards on a variable schedule and turns mistakes into hints, plus a dashboard that maps every point and skill bar to a target role.
  outcome: "Testers found the career skill bars the most useful part. Each round of testing cut something: the daily streak became a flexible weekly goal, and the dashboard kept only the metrics that matter."
figma: https://www.figma.com/proto/uM9dLVH8uwWmIJBRlVE54j/Figma-Prototype-0?node-id=220-16342&scaling=scale-down&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=220%3A16342
poster: ./final-dashboard.jpg
draft: false
---

## Background and pain points

LinkedIn Learning is an online course platform people use to pick up skills for work. Most of its learners are there for one reason: to land a job, either in their field or in one they're trying to break into.

The platform is built around lecture videos. There's little to do besides watch, no social or game element to pull you back, and almost no feedback on how you're doing. Our class project asked each of us to redesign it around one learning challenge. I took **motivation**: why do people start a course and never finish it?

### Who we designed for

Most LinkedIn users are 25 to 35, so we focused on the younger end: people early in their careers who want to change direction. Our persona is Maria Bochkareva, a 25-year-old staff accountant in Atlanta. She's hit a plateau and wants to move into software, but she works full time, has a busy home life, and English is her second language. She learns in whatever spare minutes she finds, and stops to translate unfamiliar terms as she goes.

![Persona card for Maria Bochkareva: age 25, staff accountant in Atlanta, with her bio, core needs and behaviours](./persona.jpg)
*Our persona, Maria. "I feel stuck and I want to learn new technical skills to make a pivot."*

### Pain points

Our research boiled down to four reasons people like Maria lose motivation:

1. **Passive content.** Long lectures with nothing to do.
2. **Nothing to come back for.** No reward for showing up, and no sense of momentum.
3. **No way back after a mistake.** A wrong quiz answer says "incorrect" and moves on.
4. **Progress cut off from real goals.** Finishing a video doesn't feel like getting closer to a job.

## UX research

### Contextual inquiry

I interviewed three people about how they use online course platforms: what keeps them going, what makes them quit, and what they thought of my early ideas. Later, each prototype went back in front of users, so the research continued through every round of design.

### Key findings

> "I abandon a course if they're rambling, handwriting is bad, or there is no interaction."

- **Bad or passive content makes people tune out.** A rambling lecturer or no interaction was the fastest way to lose someone. One person said some courses "have no quizzes and it just feels like a tutorial."
- **Games pull people in.** Two people brought up LinkedIn's own games and Duolingo's mascot as things that make them want to come back.
- **Learning alone is harder.** One person said a lack of discussion makes learning difficult.
- **Mistakes should lead somewhere.** "When I get a question wrong, I want a quiz to lead me to a specific section in the video." Two of the three asked for this.
- **Multiple choice isn't enough.** People wanted question types that fit the course, like writing code in a programming course.

### Affinity diagram

The team pooled every observation onto sticky notes, one colour per person, and sorted them into groups until themes appeared: **learning quality**, **wanting more social interaction**, **the content experience**, and **the user experience**. Under them sat smaller clusters such as gamification and reinforcement, the course quiz experience, career relevance, and confusion about where to go next. Those clusters became the four pain points above.

![Affinity diagram: rows of coloured sticky notes sorted under four themes](./affinity.jpg)
*Our affinity diagram. Each colour is one teammate's notes; the orange notes along the top are the themes.*

## Design inspirations

### Learning theory: Skinner and behaviorism

I approached motivation through B.F. Skinner's behaviorism: behaviour is shaped by its consequences. His idea of operant conditioning says behaviour that's reinforced gets repeated. That gave me three tools:

- **Secondary reinforcers.** Points that add up to a public learner level and badges, plus skill bars that fill as you learn.
- **Variable reinforcement.** Correct answers earn points *sometimes*, not every time, which keeps people engaged longer than a fixed reward.
- **Immediate feedback.** Skinner valued reinforcement that comes right after the action, so every answer gets a response straight away, and the dashboard shows progress over time.

### Motivation: value and self-efficacy

Rewards only go so far: behaviorism is good at extrinsic motivation and weak at intrinsic motivation. From our course's lectures on motivation, I designed for its two pillars, **value** (this matters to my goals) and **self-efficacy** (I can do this):

- **Competence through an optimal challenge.** Questions start easy so learners get early wins, then step up in difficulty.
- **Autonomy through choice.** Learners pick their settings before a challenge and can skip or retry a question without penalty.
- **Value through career goals.** Every challenge feeds a skill bar mapped to the learner's target role, so practice visibly moves them towards a job.
- **A growth mindset.** A wrong answer gets a strategy and a hint instead of a flat "incorrect".

### Design principles

- **Ed tech affordances:** adaptivity, feedback, choice and non-linear access. The challenge adapts to the learner's settings, and you can jump to a lesson and come back.
- **Mayer's principles:** segmenting (one question per screen) and spatial contiguity (a term's definition appears right above the word).
- **Nielsen's heuristics:** visibility of system status through progress bars and running points, and user control through exit, skip and back at every step.
- **Colour with meaning:** green for correct, amber for "not quite".
- **Built for non-native speakers:** optional term hints in the learner's language, so the challenge tests knowledge rather than English vocabulary.

## Low and mid fidelity prototypes

### First sketches

My first idea was the **Adaptive Mastery Quiz**: five to ten questions that launch at the end of each module, get harder as you go, and give points on a variable schedule. Points roll up into a learner level, and a dashboard replaces the home page with your streak, points and career skills.

<div class="gallery">

![Hand-drawn quiz screen with a question about version control, and two outcomes: a correct answer with +10 points, and a correct answer with no reward](./sketch-quiz.jpg)
*Variable reinforcement: sometimes a correct answer earns points, sometimes just praise*

![Hand-drawn wrong-answer card that says "Not quite" with a hint and a Try again button](./sketch-wrong-answer.jpg)
*A wrong answer gets a hint, not just "incorrect"*

![Hand-drawn results screen with accuracy, learning streak and points](./sketch-results.jpg)
*The results screen*

![Hand-drawn dashboard with a daily streak, points ring, skill bars and a progress chart](./sketch-dashboard.jpg)
*The first dashboard, meant to replace the home page*

</div>

My teammates' feedback shaped the next round. They suggested adjusting difficulty to each learner's performance, rewarding real improvement rather than only at random, and adding a **pre-quiz confidence check** with a reflection afterwards. They also pointed out that guessing someone's culture to personalise questions risks stereotyping, so learners should choose their own context instead.

### Storyboards

The Hollywood storyboard follows Maria on a weeknight: exhausted after work, she finishes a video, is handed an Adaptive Quiz that starts easy, gets a hard question wrong but receives useful feedback, sees what she has mastered, and checks her dashboard before logging off, motivated to come back tomorrow. The interface storyboard maps the same flow screen by screen, from dashboard to pre-quiz, question, correct and wrong answers, and results.

![Six-panel pencil storyboard of Maria taking an adaptive quiz after work and checking her dashboard](./storyboard-hollywood.jpg)
*Hollywood storyboard: Maria after a long workday*

![Pencil interface storyboard linking dashboard, course video, pre-quiz, quiz question, correct and wrong answers, and results](./storyboard-interface.jpg)
*Interface storyboard: the full flow*

### What changed before the mid-fi

The TAs raised a problem with my streak. Losing a streak is a punishment, and for someone as busy as Maria it could kill motivation instead of building it. I added a **streak freeze** and **weekly goals**. They also asked for more metacognition, so the results screen would compare the learner's pre-quiz confidence with how they actually did. Instead of tailoring questions to a learner's culture, I chose questions set in varied, global business, finance and software scenarios.

Then I built a mid-fidelity prototype in HTML: the dashboard (streak, points and learner level, career skills, course progress), the challenge with its step-ups and variable points, and a results page with accuracy, points, mastered vs practice-next topics, and an in-progress LinkedIn badge.

![Mid-fidelity HTML screens: the dashboard, quiz results, and two adaptive quiz questions](./midfi-screens.jpg)
*Mid-fidelity screens, built in HTML*

<figure class="clip">
  <video src="/case-studies/linkedin-learning/midfi.mp4" width="1280" height="800" poster="/case-studies/linkedin-learning/midfi.jpg" muted loop playsinline preload="none" aria-label="The mid-fidelity prototype: pre-quiz settings, a correct answer earning points, a wrong answer with a hint and a link to the lesson video, then the next question"></video>
  <figcaption>The mid-fi in use, at double speed</figcaption>
</figure>

## User testing and final prototype

### Testing the mid-fi

Testers found the flow smooth and the graphs easy to read. Three things tripped them up:

- **The lesson checkboxes looked clickable.** A tester kept clicking them, and nothing happened. They became plain progress markers.
- **The streak didn't belong on the results page.** It has nothing to do with the quiz, so it moved to the dashboard only.
- **The dashboard felt cluttered.** I kept only the metrics that drive motivation, shrank the oversized course progress ring, and leaned on bold type and colour for the numbers that matter.

I took these into a high-fidelity Figma prototype styled after LinkedIn Learning itself. The results page gained the confidence check, and the Adaptive Mastery Quiz became the **Adaptive Challenge**, a less intimidating name.

![First high-fidelity dashboard in Figma, with a daily streak, points and level, and career skill bars](./hifi-dashboard-v1.jpg)
*The first high-fidelity dashboard, still with a daily streak*

### Testing the hi-fi

We ran a contextual inquiry on the whole team's merged redesign. For my features, testers found the metrics useful, especially the **career skill bars**. They had three complaints:

- **The daily streak still felt rigid**, even with a freeze. I replaced it with an editable **weekly goal**: learners choose how many days a week and how much counts as a learning day.
- **The dashboard was hard to find**, because it wasn't the first page you see.
- **The challenge got confused with a teammate's feature.** One tester thought they had already done it, which showed the challenge needed clearer directions into it, and that our team's features needed to stay distinct.

The rest was small visual inconsistencies, which I cleaned up along with the icons and colours.

### The final prototype

Try it yourself in the prototype at the top of this page, or watch the main moments below.

<figure class="clip">
  <video src="/case-studies/linkedin-learning/weekly-goal.mp4" width="1280" height="830" poster="/case-studies/linkedin-learning/weekly-goal.jpg" muted loop playsinline preload="none" aria-label="Maria opens her weekly goal, picks four days a week and a regular learning day, and saves it"></video>
  <figcaption>A weekly goal the learner sets, in place of the daily streak</figcaption>
</figure>

<figure class="clip">
  <video src="/case-studies/linkedin-learning/challenge-start.mp4" width="1280" height="830" poster="/case-studies/linkedin-learning/challenge-start.jpg" muted loop playsinline preload="none" aria-label="Challenge settings for real-world scenarios, language support and confidence, then two easy questions answered correctly"></video>
  <figcaption>Settings and a confidence check first, then warm-up questions</figcaption>
</figure>

<figure class="clip">
  <video src="/case-studies/linkedin-learning/wrong-answer.mp4" width="1280" height="830" poster="/case-studies/linkedin-learning/wrong-answer.jpg" muted loop playsinline preload="none" aria-label="A wrong answer shows a strategy hint and a link to the lesson; the lesson video opens, then Maria returns and answers correctly"></video>
  <figcaption>A wrong answer leads back to the exact lesson, then straight back to the question</figcaption>
</figure>

<figure class="clip">
  <video src="/case-studies/linkedin-learning/results.mp4" width="1280" height="830" poster="/case-studies/linkedin-learning/results.jpg" muted loop playsinline preload="none" aria-label="The results page with points, Git skill growth, weekly goal, mastered and practice-next topics and a confidence check, then the dashboard's challenge score trend"></video>
  <figcaption>Results: points, skill growth, confidence vs actual score, and the trend on the dashboard</figcaption>
</figure>

![Final dashboard: Welcome back Maria, a weekly goal of 2 of 3 days, points and level, career skills, and the Software Version Control course](./final-dashboard.jpg)
*The final dashboard, with the weekly goal in place of the streak*

### What I learned

User testing caught things I couldn't see in my own design, like checkboxes that begged to be clicked. Testing early and after every iteration made each change smaller and easier to get right.
