# Monte Carlo in Python: Project Schedule Risk

"How long will it take?" is the hardest question in any project. Nobody knows exactly how long each task will take, so a single number is almost always wrong. Monte Carlo lets us answer a better question: **what is the chance of finishing by a given day?**

The **Risk: will we make the deadline?** simulation on this page lets you play with a project of four tasks done one after the other. Here we build a simulation like it ourselves, in Python with NumPy, and add two things that real projects have: **tasks that run at the same time**, and finding **which task puts the deadline at risk**.

## The project

We are building a website for a client. There are four tasks:

| Task | Best case | Most likely | Worst case | Starts after |
|---|---|---|---|---|
| Design | 2 days | 3 days | 6 days | - |
| Backend (server) | 6 days | 10 days | 20 days | Design |
| Frontend (pages) | 5 days | 8 days | 14 days | Design |
| Testing | 2 days | 4 days | 10 days | Backend and Frontend |

Two programmers work on the backend and the frontend **at the same time**, and testing starts only when **both** are done.

The usual way to plan is to take the most likely time of each task: 3 + max(10, 8) + 4 = **17 days**. The client wants it in **20 days**, so we have 3 days to spare. Safe, right? Let's check.

## Step 1: a random length for each task

We need a random length for every task. A good simple choice is the **triangular distribution**: it never goes below the best case or above the worst case, and it is most likely to land near the most likely value.

```python
import numpy as np

runs = 100_000

# np.random.triangular(best, most_likely, worst, how_many)
design   = np.random.triangular(2, 3, 6, runs)
backend  = np.random.triangular(6, 10, 20, runs)
frontend = np.random.triangular(5, 8, 14, runs)
testing  = np.random.triangular(2, 4, 10, runs)

print(backend[:5])  # e.g. [12.4  9.1 15.8 10.6  8.3]
```

Notice that the worst cases are much further from the most likely value than the best cases are. That is how real tasks behave: a task rarely finishes much earlier than expected, but it can easily take twice as long.

Each variable is an array of 100,000 numbers. Place number `i` in all four arrays together is **one possible way the project could go**.

## Step 2: when does the project finish?

Tasks done one after the other are **added**. Tasks done at the same time take as long as the **slower** of them. `np.maximum` takes the larger value of two arrays, place by place:

```python
finish = design + np.maximum(backend, frontend) + testing

print(finish[:5].round(1))  # e.g. [27.6 28.9 20.3 20.2 21.8]
```

One line of NumPy, and we have 100,000 possible finish days.

## Step 3: the chance of making the deadline

`finish <= 20` gives an array of True/False values, one for each run. Its mean is the fraction of runs that made it:

```python
deadline = 20
print(np.mean(finish <= 17))        # e.g. 0.08
print(np.mean(finish <= deadline))  # e.g. 0.37
print(np.mean(finish))              # e.g. 21.4
```

The plan of 17 days has only about an **8%** chance of happening, and the "safe" deadline of 20 days only about **37%**. On average the project takes more than 21 days.

Why is the plan so wrong? Two reasons:

1. **Delays are bigger than early finishes.** Every task can run late by much more than it can finish early, so the average length of each task is longer than its most likely length.
2. **Tasks running at the same time make it worse.** The project waits for the slower of the backend and the frontend. If either one runs late, the whole project runs late. Two chances to be late are worse than one.

## Step 4: which day can we promise?

Instead of asking "what is the chance for day 20", we can turn the question around: **which day can we promise and be 90% sure?** That is what a **percentile** is. The 90th percentile is the day that 90% of the runs finished by:

```python
p50, p80, p90 = np.percentile(finish, [50, 80, 90])
print(p50, p80, p90)  # e.g. 21.1 24.2 25.8
```

| Promise | Day |
|---|---|
| 50% sure (a coin toss) | about 21 |
| 80% sure | about 24 |
| 90% sure | about 26 |

Project managers often call these **P50**, **P80** and **P90**. If we want to be 90% sure, we should promise about **26 days**, not 17.

## Step 5: draw it

A histogram shows all the possible finish days at once:

```python
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(9, 5))
ax.hist(finish, bins=60, color='skyblue', edgecolor='white')
ax.axvline(17, color='gray', linestyle='--', label='Plan from the likely times (17)')
ax.axvline(deadline, color='red', label=f'Deadline ({deadline}): {np.mean(finish <= deadline):.0%} chance')
ax.axvline(p90, color='green', linestyle=':', linewidth=2, label=f'90% sure by day {p90:.1f}')
ax.set_xlabel('Finish day')
ax.set_ylabel('Number of runs')
ax.set_title('100,000 possible ways the project could go')
ax.legend()
plt.show()
```

![A histogram of 100,000 project finish days, from about 13 to 33 days, peaking near day 20. A gray dashed line marks the plan at day 17, far on the left. A red line marks the deadline at day 20 with a 37% chance. A green dotted line marks day 25.8, the day we can be 90% sure of](content/images/mc_schedule_hist.png)

The plan sits on the left side of the hill: most of the possible projects finish after it.

## Step 6: which task is the risk?

We have 20 days and only a 37% chance. Where should we put extra effort? Monte Carlo can tell us that too.

First, how often is the backend the slower of the two tasks that run at the same time (the **critical path**)?

```python
print(np.mean(backend > frontend))  # e.g. 0.80
```

In about **80%** of the runs the project is waiting for the backend, not the frontend. Adding a programmer to the frontend would hardly help.

Second, we can ask "**what if**?". Let's put the simulation in a function, so we can change one task and run it again:

```python
def simulate(backend_worst=20, testing_worst=10, runs=100_000):
    design   = np.random.triangular(2, 3, 6, runs)
    backend  = np.random.triangular(6, 10, backend_worst, runs)
    frontend = np.random.triangular(5, 8, 14, runs)
    testing  = np.random.triangular(2, 4, testing_worst, runs)
    return design + np.maximum(backend, frontend) + testing

for name, finish in [('As planned', simulate()),
                     ('Backend worst case 14', simulate(backend_worst=14)),
                     ('Testing worst case 6', simulate(testing_worst=6))]:
    print(f'{name:22} chance: {np.mean(finish <= 20):.0%}   P90: {np.percentile(finish, 90):.1f}')
```

```text
As planned             chance: 37%   P90: 25.8
Backend worst case 14  chance: 57%   P90: 22.8
Testing worst case 6   chance: 54%   P90: 24.1
```

(Your numbers will be a little different each time, because the runs are random.)

Lowering the worst case of the backend, for example by building a simple version first or getting help from an experienced programmer, raises the chance from 37% to about 57%. That is the kind of decision a single number like "17 days" could never help with.

## Try it yourself

1. What deadline should we ask the client for, if we want to be **95%** sure? Hint: `np.percentile(finish, 95)`.
2. The backend and frontend programmers are sick, so **one** programmer does both, one after the other. Change the `finish` line. What is the chance of making 20 days now? Of 25?
3. Add a fifth task, **Deployment** (1, 1, 3 days), after testing. How much does such a short task change P90?
4. A delay costs the company 1,000 ₪ for each day after day 20. Find the **average cost** of delays. Hint: `np.maximum(finish - 20, 0)` is the number of late days in each run.
