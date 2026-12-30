# Lecture 20 - Usability Testing and Heuristic Evaluation

Software can do everything in its specification and still be miserable to use. **Usability testing** evaluates how easily end users can use a system or interface to reach specific goals. The aim is software that is user-friendly, intuitive, and effective for the people it is built for.

Usability testing focuses on three things:

- **Effectiveness**: can users complete their goals correctly?
- **Efficiency**: how much time and effort does that take?
- **User satisfaction**: how do users feel about the experience?

Catching usability problems early finds design flaws while they are still cheap to fix. It also reduces user frustration and errors, improves the user experience (UX), and raises adoption, satisfaction, and overall system quality.

## Usability Testing

### Key Components

Every usability test needs three ingredients:

- **Tasks**: scenarios that describe what the user should accomplish, such as "Book a flight ticket."
- **Metrics**: the measurements you collect while users work.
- **Environment**: where the test happens, either in real-world conditions or in a simulated setting.

The usual metrics line up with the three focus areas:

| Metric | What it measures | Focus area |
| --- | --- | --- |
| Task completion rate | Share of users who finish the task | Effectiveness |
| Error rate | How often users make mistakes | Effectiveness |
| Time taken | How long users need to finish | Efficiency |
| User satisfaction score | Users' rating of the experience | Satisfaction |

### Process

1. **Plan**: identify the goals of the test, the target audience, and the tasks to test.
2. **Recruit**: select users who represent that audience.
3. **Conduct**: observe the users as they perform the tasks.
4. **Analyze**: collect and interpret the data.
5. **Refine**: fix the issues you found and improve the design.

### Common Methods

| Method | How it works | What you get |
| --- | --- | --- |
| Think-aloud protocol | Users say their thoughts out loud while completing tasks | Their reasoning and pain points |
| A/B testing | Two versions of a design are compared | Data showing which version performs better |
| Remote usability testing | Users test from their own location with tools like UserTesting or Lookback | Access to a diverse, global audience |
| Eye-tracking studies | A device tracks where users look as they navigate | Insight into visual hierarchy and attention |
| Task analysis | You observe users completing predefined tasks | Measures of efficiency, error rate, and satisfaction |
| Surveys and questionnaires | Users give feedback after testing, for example with the System Usability Scale (SUS) | Quantifiable usability metrics |
| Heuristic evaluation | Experts check the interface against usability principles | A quick, low-cost list of problems |

Heuristic evaluation stands apart from the others because experts inspect the interface themselves.

## Heuristic Evaluation

A **heuristic** is a rule of thumb or guideline. **Usability** is how easy an interface, product, or platform is to use. **Heuristic evaluation**, developed by Jakob Nielsen, finds usability problems in a UI design by checking it against a set of heuristics.

It works on a finished UI and on rough sketches, so you can use it long before anything is built.

### Nielsen's Ten Heuristics

| # | Heuristic | What it asks for |
| --- | --- | --- |
| 1 | Visibility of system status | Keep users informed about what is happening, with timely feedback |
| 2 | Match between system and the real world | Use words and concepts users know, in a natural order |
| 3 | User control and freedom | Give users a clear way out of mistakes, such as undo and cancel |
| 4 | Consistency and standards | Use the same words and actions for the same things, and follow platform conventions |
| 5 | Error prevention | Design so that errors are unlikely to happen in the first place |
| 6 | Recognition rather than recall | Keep options visible so users do not have to remember them |
| 7 | Flexibility and efficiency of use | Offer shortcuts that speed up experienced users |
| 8 | Aesthetic and minimalist design | Leave out irrelevant or rarely needed information |
| 9 | Error recovery | Write error messages in plain language that name the problem and suggest a fix |
| 10 | Help and documentation | Provide help that is easy to search and focused on the user's task |

### Why Use Several Evaluators

A heuristic evaluation uses a small group of **3 to 5 evaluators**. Each one inspects the UI independently. They only talk to each other afterward, when their findings are combined.

The reason for using more than one is that different evaluators find different problems. No single evaluator finds them all. Working independently keeps one person's opinion from steering the others, so the group covers more ground.

![HeuristicEvaluatorsProblemsFound|500](assets/HeuristicEvaluatorsProblemsFound.png)

Each row is one evaluator, each column is one usability problem, and each black square marks a problem that evaluator found.

- No row is full, so even the most successful evaluators miss some problems.
- The successful evaluators near the bottom find both easy and hard problems.
- Some hard problems on the left are found by less successful evaluators. Combining several people's findings picks these up.

### The Evaluation Process

Evaluators go through the UI several times. On each pass they:

- inspect the various dialogue elements (screens, menus, buttons, messages),
- compare them with the list of usability principles, and
- consider any other principles or results that come to mind.

The principles are usually Nielsen's heuristics. You can add a supplementary list of **category-specific heuristics** for the kind of product you are evaluating, drawn from competitive analysis and user testing of existing products. The violations found then guide the redesign.

### The Older H1 Heuristics

You will also see an earlier version of the heuristics, numbered H1-1 to H1-10. The ideas are the same, but the numbering is different.

| Older heuristic | Closest heuristic in Nielsen's ten |
| --- | --- |
| H1-1: Simple and natural dialog | 8. Aesthetic and minimalist design |
| H1-2: Speak the users' language | 2. Match between system and the real world |
| H1-3: Minimize users' memory load | 6. Recognition rather than recall |
| H1-4: Consistency | 4. Consistency and standards |
| H1-5: Feedback | 1. Visibility of system status |
| H1-6: Clearly marked exits | 3. User control and freedom |
| H1-7: Shortcuts | 7. Flexibility and efficiency of use |
| H1-8: Precise and constructive error messages | 9. Error recovery |
| H1-9: Prevent errors | 5. Error prevention |
| H1-10: Help and documentation | 10. Help and documentation |

## Conducting a Heuristic Evaluation

### Phases

A heuristic evaluation has five phases:

- **Pre-evaluation training**: give evaluators the domain knowledge and scenario information they need.
- **Evaluation**: each evaluator inspects the UI and lists the problems.
- **Severity rating**: decide how severe each problem is.
- **Aggregation**: the group meets and combines the problems and their ratings.
- **Debriefing**: discuss the outcome with the design team.

The order of rating and aggregation varies. In the version above, evaluators rate their own problems before the group combines them. In the procedure below, the group agrees on one list first and then everyone rates every problem on it. The second order is the one generally recommended, because each problem gets a rating from every evaluator.

### Steps

1. **Inspect independently.** Each evaluator examines the interface alone, without communicating with the others. Tasks or scenarios can guide the inspection.
2. **Make at least two passes.** The first pass gives a feel for the flow and scope of the UI. The second focuses on specifics.
3. **Record the problems.** Each evaluator produces a list of problems and the heuristics they violate.
4. **Meet as a group.** The evaluators discuss each issue and the violated heuristic, agree on a final list with duplicates removed, and brainstorm recommendations.
5. **Rate independently.** Each evaluator assigns a severity rating to every issue on the final list.
6. **Combine the ratings.** One evaluator merges all the ratings, usually by averaging them.

### Severity Ratings

A **severity rating** helps the team prioritize. It guides where to spend resources on fixes and gives an estimate of whether more usability work is needed.

Severity combines three factors:

- **Frequency**: is the problem common or rare?
- **Impact**: when it happens, is it easy or difficult for users to overcome?
- **Persistence**: is it a one-time problem that users get past once they know about it, or will it bother them again and again?

Ratings should be assigned after all the evaluations are in, and each judge should assign them independently.

Nielsen's scale runs from 0 to 4:

| Rating | Meaning | Priority |
| --- | --- | --- |
| 0 | I don't agree that this is a usability problem at all | None |
| 1 | Cosmetic problem only | Fix only if extra time is available |
| 2 | Minor usability problem | Low priority |
| 3 | Major usability problem | High priority |
| 4 | Usability catastrophe | Must be fixed |

### Example Problem Report

A reported problem names the violated heuristic, gives the severity, and explains what is wrong and why it matters to users:

```text
1. [H1-4 Consistency] [Severity 3]

The interface used the string "Save" on the first screen for saving
the user's file, but used the string "Write file" on the second
screen. Users may be confused by this different terminology for
the same function.
```

Two labels for the same function break consistency, and the evaluators judged it a major problem. The fix is to pick one label and use it on both screens.

### Debriefing

The debriefing brings together the evaluators, observers, and members of the development team. The group discusses the general characteristics of the UI and suggests improvements for the major problems. The developers rate how hard each fix would be.

Run it as a brainstorming session, holding back criticism until the end so that ideas come out freely.

## Decreasing Returns

Adding evaluators finds more problems, but each extra evaluator adds fewer new ones.

![HeuristicEvaluatorsDecreasingReturns](assets/HeuristicEvaluatorsDecreasingReturns.png)

On the left, the share of problems found rises quickly and then flattens. On the right, the ratio of benefits to cost peaks at around four evaluators.

- One evaluator finds only about 35% of the problems.
- Five evaluators find about 75%.
- Going all the way to fifteen gets a little over 90%, at three times the cost.

That is why 3 to 5 evaluators is the usual recommendation. These curves come from one specific example, so treat the exact numbers as an illustration.

## Research-Based Guidelines

Beyond Nielsen's heuristics, there are larger collections of research-based design guidelines for websites. Each guideline in one such collection carries two ratings, so you know how much weight to give it.

**Relative importance** says how important the guideline is to the overall success of a website. It is based on the opinions of 16 experts.

**Strength of evidence** says how well the guideline is supported. A team of researchers reviewed the existing evidence for each guideline and rated it from 5 (strongest) down to 1 (weakest):

| Rating | Strength of evidence |
| --- | --- |
| 5 | Strong research support |
| 4 | Moderate research support |
| 3 | Weak research support |
| 2 | Strong expert opinion support |
| 1 | Weak expert opinion support |
