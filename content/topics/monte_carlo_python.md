# Monte Carlo Simulations in Python

Every Monte Carlo simulation has the same three steps:

1. **Write one try**: one random experiment, like throwing dice once.
2. **Repeat it many times**: thousands or millions of tries.
3. **Count or average**: the results of all the tries together give the answer.

In this item we follow these steps in Python with NumPy, in two examples: a probability (matching dice) and an area (the area under a graph).

```python
import numpy as np
```

## Example 1: matching dice

Throw 4 dice. What is the chance that **at least two of them show the same number**?

Most people guess low, maybe 30%. Let's let Python throw the dice thousands of times and count. Then we check the answer against the exact math.

### Step 1: one throw

`np.random.randint(1, 7, n)` throws `n` dice. Remember that the upper limit is not included, so we write `7` to get numbers from 1 to 6.

```python
n = 4
rolls = np.random.randint(1, 7, n)
print(rolls)  # e.g. [3 6 3 1]
```

How do we know if two dice match? `np.unique` returns each value only once. If it returns fewer values than the number of dice, some value appeared more than once:

```python
print(np.unique(rolls))                 # [1 3 6]
has_match = len(np.unique(rolls)) < n
print(has_match)                        # True
```

### Step 2: repeat with a loop

Now we throw the dice many times and count how many throws had a match:

```python
n = 4
trials = 10_000
matches = 0

for i in range(trials):
    rolls = np.random.randint(1, 7, n)
    if len(np.unique(rolls)) < n:
        matches += 1

print(matches / trials)  # e.g. 0.7158
```

About **72%**! Much more than most people guess. (`10_000` is just `10000`. Python lets you put `_` inside a number to make it easier to read.)

### Step 3: the NumPy way, with no loop

Look at the loop again. Without NumPy we would need **two** loops: one over the throws, and one over the dice in each throw. The 1D array already removed the loop over the dice, because `np.random.randint(1, 7, n)` throws all `n` dice at once. A **2D array** removes the loop over the throws too. Each **row** is one throw, and each **column** is one die.

```python
n = 4
trials = 5
rolls = np.random.randint(1, 7, (trials, n))
print(rolls)
# e.g.
# [[4 3 4 1]
#  [2 5 6 5]
#  [1 2 6 2]
#  [3 3 2 5]
#  [5 4 1 3]]
```

To find a match in every row together, we use a nice trick: **sort each row**. After sorting, equal numbers sit next to each other, so a match is just two neighbors with a difference of 0.

```python
sorted_rolls = np.sort(rolls, axis=1)       # sort each row
# [[1 3 4 4]
#  [2 5 5 6]
#  [1 2 2 6]
#  [2 3 3 5]
#  [1 3 4 5]]

gaps = np.diff(sorted_rolls, axis=1)        # differences between neighbors
# [[2 1 0]
#  [3 0 1]
#  [1 0 4]
#  [1 0 2]
#  [2 1 1]]

has_match = np.any(gaps == 0, axis=1)       # is there a 0 in the row?
print(has_match)  # [ True  True  True  True False]
```

`axis=1` means "work along each row". Finally, the **mean of an array of True/False values** is the fraction of `True`s, because `True` counts as 1 and `False` as 0. So the probability is one line:

```python
print(np.mean(has_match))  # 0.8 (4 of the 5 throws had a match)
```

Putting it all together in a function:

```python
def match_probability(n, trials=100_000):
    """Estimate the chance that at least two of n dice show the same number."""
    rolls = np.random.randint(1, 7, (trials, n))
    sorted_rolls = np.sort(rolls, axis=1)
    has_match = np.any(np.diff(sorted_rolls, axis=1) == 0, axis=1)
    return np.mean(has_match)

for n in range(1, 8):
    print(n, match_probability(n))
```

This version runs 100,000 throws in about a hundredth of a second, around **50 times faster** than the loop. That is why we use NumPy for simulations.

### Checking against the exact answer

This question also has an exact answer, so we can check the simulation. It is easier to calculate the **opposite**: the chance that **all the dice are different**.

- The first die can be anything: 6/6.
- The second must be different from the first: 5/6.
- The third must be different from both: 4/6.
- And so on.

So for 4 dice: P(all different) = 6/6 × 5/6 × 4/6 × 3/6 ≈ 0.278, and P(a match) = 1 − 0.278 ≈ **0.722**.

```python
import math

def exact_probability(n):
    if n > 6:
        return 1.0
    all_different = math.perm(6, n) / 6 ** n   # 6 * 5 * 4 ... (n numbers), divided by 6^n
    return 1 - all_different
```

| Dice (n) | Monte Carlo (100,000 throws) | Exact |
|---|---|---|
| 1 | 0.000 | 0.000 |
| 2 | 0.168 | 0.167 |
| 3 | 0.445 | 0.444 |
| 4 | 0.723 | 0.722 |
| 5 | 0.908 | 0.907 |
| 6 | 0.985 | 0.985 |
| 7 | 1.000 | 1.000 |

With **7 dice or more** a match is certain: there are only 6 numbers, so at least two dice must share one. This is called the **pigeonhole principle**.

Let's draw both answers with Matplotlib:

```python
import matplotlib.pyplot as plt

ns = np.arange(1, 9)
simulated = [match_probability(n) for n in ns]
exact = [exact_probability(n) for n in ns]

fig, ax = plt.subplots(figsize=(9, 5))
ax.bar(ns, simulated, color='skyblue', label='Monte Carlo (100,000 throws)')
ax.plot(ns, exact, 'ro-', label='Exact answer')
ax.set_xlabel('Number of dice (n)')
ax.set_ylabel('Probability of a match')
ax.set_title('At least two dice show the same number')
ax.set_xticks(ns)
ax.legend()
plt.show()
```

![Blue bars for the simulated probability of a match with 1 to 8 dice, and a red line for the exact answer. They agree: about 17% for 2 dice, 72% for 4 dice, and 100% from 7 dice on](content/images/mc_dice_vs_exact.png)

The simulation and the math agree. So why simulate at all? Because for most real questions **there is no simple formula**. What is the chance of **three** matching dice? Of two pairs? Of a match between two players' hands? The formula gets hard fast, but the simulation only needs a small change in the counting line.

### How many throws are enough?

A Monte Carlo answer is only an **estimate**, and it gets better with more tries. Here is the estimate for 4 dice as the number of throws grows:

![The estimated probability for 4 dice jumps around between 0.58 and 0.92 with a few dozen throws, and settles on the exact answer, 0.722, after tens of thousands of throws](content/images/mc_dice_convergence.png)

With 10 throws the answer can be way off. With 100,000 it is right to about two decimal places. A rule of thumb: **to get 10 times more accurate, you need 100 times more tries**. That is why Monte Carlo loves fast computers and NumPy.

## Example 2: the area under a graph

Monte Carlo can also find **areas**. In the **Estimating π with darts** simulation we threw random points and counted how many landed inside a shape. Here we learn another way, the **sample mean method** (also called the **mean height method**), which is usually more accurate.

Our question: what is the area under the graph of f(x) = e^(−x²) between x = 0 and x = 2?

This is the famous **bell curve** from statistics. It looks simple, but there is no formula for its area made of the functions you know, so you can't find it with the rules from calculus class. A perfect job for Monte Carlo.

### The idea: a rectangle with the same area

The area of a rectangle is easy: **width × height**. Our graph is not flat, so it has no single height. But it does have an **average height** between a and b. A rectangle with that height and the same width has exactly the same area as the area under the graph: the parts of the graph that rise above the rectangle make up for the parts that fall below it.

How do we find the average height? With Monte Carlo! Pick many random x values between a and b, measure the height f(x) at each one, and take the mean:

![Two panels. Left: the bell curve between a = 0 and b = 2, with the area under it shaded blue. Red lines rise from 8 random x values up to the curve, showing the height f(x) at each one. Right: the same curve, with an orange rectangle from a to b whose height is the average of the 8 heights, 0.44. The rectangle's area, 0.44 × 2 = 0.88, equals the true area under the curve, 0.88](content/images/mc_area_method.png)

So the whole method is one formula:

**Area ≈ (b − a) × (the mean of f(x) at N random points between a and b)**

### In Python

First, the function. Write it with NumPy's `np.exp` (not `math.exp`), so it works on a whole array at once:

```python
def f(x):
    return np.exp(-x ** 2)

a, b = 0, 2
```

Let's start with just 5 random points, to see what happens:

```python
x = np.random.uniform(a, b, 5)   # 5 random x values between a and b
heights = f(x)                   # the height of the graph at each one
print(x)                         # e.g. [1.93 1.09 1.95 1.43 1.4 ]
print(heights)                   # e.g. [0.02 0.3  0.02 0.13 0.14]
print((b - a) * np.mean(heights))  # e.g. 0.25
```

0.25 is far from the real answer: by bad luck, all 5 points landed on the right side, where the graph is low. 5 points are much too few. Now 100,000:

```python
n = 100_000
x = np.random.uniform(a, b, n)
area = (b - a) * np.mean(f(x))
print(area)  # e.g. 0.8826
```

### Checking against the exact answer

Mathematicians gave this area its own special function, the **error function** `erf`, and Python's `math` module has it:

```python
import math

exact = math.sqrt(math.pi) / 2 * math.erf(2)
print(exact)  # 0.8820813907624215
```

With 100,000 points the estimate is right to about two or three decimal places. Just like with the dice, more points give a better answer: 100 points give something like 0.93, and 1,000,000 points give something like 0.8821.

### How sure are we? The mean and the standard deviation

Each run gives a slightly different area. So how much can we trust one run? Let's find out the Monte Carlo way: repeat the **whole estimate** many times and look at the spread of the answers.

The simplest way is a loop. Each time around the loop is one run: it makes a 1D array of `n` random points, computes one area and keeps it in a list:

```python
runs = 1000
n = 1000

areas = []
for i in range(runs):
    x = np.random.uniform(a, b, n)            # one run: a 1D array of n points
    areas.append((b - a) * np.mean(f(x)))     # one area for this run

areas = np.array(areas)
print(np.mean(areas))  # e.g. 0.8811
print(np.std(areas))   # e.g. 0.0221
```

Notice that there are really two loops here. The loop over the `n` points of each run is already gone: NumPy handles the whole 1D array at once. Only the loop over the runs is left.

A **2D array** removes that second loop too. Each **row** is one run with its own `n` random points, so all 1,000 runs are made together. `axis=1` takes the mean of each row, giving one area for each run:

```python
runs = 1000
n = 1000

x = np.random.uniform(a, b, (runs, n))        # 1,000 runs, 1,000 points each
areas = (b - a) * np.mean(f(x), axis=1)       # one area for each run

print(np.mean(areas))  # e.g. 0.8820
print(np.std(areas))   # e.g. 0.0227
```

- The **mean** of the areas is very close to the exact answer, 0.8821. The method has no bias: it doesn't tend to come out too high or too low.
- The **standard deviation** tells us how far one run usually lands from that mean. With 1,000 points, a single estimate is usually off by about ±0.02.

Here is the same experiment with different numbers of points:

| Points in each run (n) | Mean of 1,000 areas | Standard deviation |
|---|---|---|
| 100 | 0.884 | 0.071 |
| 1,000 | 0.882 | 0.023 |
| 10,000 | 0.882 | 0.007 |

Each time the points grow 10 times, the standard deviation shrinks about 3 times (√10 ≈ 3.16). This is the same rule we saw with the dice: **10 times more accurate needs 100 times more points**.

You don't even need to repeat the run to know its spread. One run is enough: take the standard deviation of the **heights**, and divide by √n. This is called the **standard error**:

```python
n = 100_000
x = np.random.uniform(a, b, n)
heights = f(x)

area = (b - a) * np.mean(heights)
error = (b - a) * np.std(heights) / np.sqrt(n)
print(f'Area = {area:.4f} ± {error:.4f}')  # e.g. Area = 0.8832 ± 0.0022
```

A good habit: always report a Monte Carlo answer **with its ± error**, so whoever reads it knows how many digits to trust.

### Drawing it

Let's draw the graph and fill the area we computed. `fill_between` fills the space between the x axis and the graph, and we give it only the x values from a to b:

```python
import matplotlib.pyplot as plt

x_all = np.linspace(-3, 3, 400)   # the whole graph
x_area = np.linspace(a, b, 200)   # only the part whose area we want

fig, ax = plt.subplots(figsize=(9, 5))
ax.plot(x_all, f(x_all), color='black', label='f(x) = e^(-x²)')
ax.fill_between(x_area, f(x_area), color='skyblue', label=f'Area from {a} to {b}')
ax.set_xlabel('x')
ax.set_ylabel('f(x)')
ax.set_title(f'Monte Carlo estimate: {area:.4f}   Exact: {exact:.4f}')
ax.legend()
ax.grid(alpha=0.3)
plt.show()
```

![The bell curve f(x) = e^(−x²) from x = −3 to 3, with the area under it from x = 0 to x = 2 filled in blue. The title shows the Monte Carlo estimate, 0.8826, next to the exact answer, 0.8821](content/images/mc_area_example.png)

The same few lines work for **any** function: change `f`, `a` and `b`, and you get its area.

## Try it yourself

1. Change the code to find the chance that **at least three** dice show the same number when throwing 6 dice. Hint: after sorting, three equal numbers means two zeros in a row in `gaps`, or you can count each value with `np.unique(row, return_counts=True)`.
2. Throw 4 dice and find the chance that their **sum is 14 or more**. Hint: `np.sum(rolls, axis=1)`.
3. **The birthday problem**: a year has 365 days instead of 6 sides. How many people need to be in a room for the chance that two of them share a birthday to pass 50%? Change `match_probability` to take the number of sides too, and try n = 10, 20, 23, 30. The answer surprises almost everyone.
4. Use the sample mean method to find the area under **sin(x)** between 0 and π. The exact answer is 2. How many points do you need to get 2.00?
5. Find the area under f(x) = x² between 0 and 3 (the exact answer is 9). Then estimate the same area with the **darts method**: throw random points in the box 0 ≤ x ≤ 3, 0 ≤ y ≤ 9, and count those under the graph. With the same number of points, which method is usually closer to 9?
