# Quiz yourself!

Test your understanding of the ideas behind Monte Carlo: why random tries work, the darts and π example, how accuracy grows, and using simulations to measure risk. No code here, just ideas.

## What is the main idea of the Monte Carlo method?
- [ ] Find the exact answer with a clever formula, then check it with a computer.
  > That's the opposite. Monte Carlo is used exactly when the formula is too hard or doesn't exist.
- [x] Repeat a random experiment many times, count what happened, and let the counts give the answer.
  > Right! Many random tries plus counting gives an answer, even when nobody knows the formula.
- [ ] Try every possible case one by one until you find the right one.
  > Trying every case is brute force, not Monte Carlo. Monte Carlo picks cases at random and only needs a sample of them.
- [ ] Guess an answer once and hope it is close.
  > One random try tells you almost nothing. The power comes from many tries.
> **Don't calculate, just try**: run the random experiment many times and count. The answer comes from the counts.

## In the darts example, a circle sits inside a square and just touches its sides. Why does counting darts in the circle give π?
- [ ] Because each dart that lands in the circle adds a little bit of π to the total.
  > A dart is just "inside" or "outside". It doesn't carry any part of π by itself.
- [ ] Because random numbers are secretly computed from π.
  > The random numbers know nothing about π. The π comes from the shapes.
- [x] Because the circle covers π/4 of the square, so about π/4 of the random darts land inside it.
  > Yes! The fraction of darts inside the circle estimates the fraction of area, π/4. Multiply by 4 and you get π.
- [ ] Because the darts are aimed at the center of the circle.
  > The darts must **not** be aimed. They have to land evenly all over the square, or the fraction would be wrong.
> The share of random points that land in a shape is about the share of the area that shape covers. That is why **π ≈ 4 × (darts inside) / (all darts)**.

## You throw 100 random darts and 79 land inside the circle. What is your estimate of π?
- [ ] 0.79
  > That's the fraction of darts inside the circle. You still need to multiply by 4.
- [ ] 79
  > That's just the count of darts inside. Divide by all the darts and multiply by 4.
- [ ] 3.14, exactly, because the formula always gives π.
  > The estimate depends on where the random darts happened to land. It will rarely be exactly 3.14.
- [x] 3.16
  > Right! 4 × 79 / 100 = 3.16, close to π but not exact.
> 79 out of 100 is 0.79, and 4 × 0.79 = 3.16. With only 100 darts the estimate is rough.

## What must be true about the darts for the π estimate to be correct?
- [x] Every dart lands at a random spot, and every spot in the square is equally likely.
  > Yes. If some areas got more darts, their share of the darts wouldn't match their share of the area.
- [ ] The darts must all land inside the circle.
  > Then 100% would be inside and the estimate would be 4. The misses in the corners are just as important as the hits.
- [ ] The darts must be thrown in order, from left to right.
  > Thrown in order, they wouldn't be random. They would cover the square in a fixed pattern, not a random one.
- [ ] Some darts must land outside the square, to compare.
  > A dart that misses the square tells us nothing. Only darts inside the square are counted.
> Monte Carlo only works when the random tries are fair: every possibility gets the chance it really has.

## You run the π simulation twice with the same number of darts and get two different answers. What does that mean?
- [ ] There is a bug in the simulation.
  > No bug. Different random darts give a slightly different count each time.
- [x] It's normal. Each run uses different random darts, so each estimate is a bit different.
  > Right! A Monte Carlo answer is an estimate with some random error, not an exact value.
- [ ] One of the two answers is exactly π and the other is wrong.
  > Most likely neither is exactly π. Both are estimates, and both are a little off.
- [ ] The computer ran out of random numbers.
  > Random numbers don't run out. The difference is just chance.
> Every Monte Carlo result is an **estimate** with some randomness in it. More tries make the estimates of different runs closer to each other, and closer to the real answer.

## With 1,000 darts the error in π is about 0.05. Roughly how many darts do you need to make the error about 10 times smaller?
- [ ] 10,000 (10 times more darts)
  > 10 times more darts only makes the error about √10 ≈ 3 times smaller.
- [ ] 2,000 (twice as many darts)
  > Doubling the darts helps only a little: the error shrinks by about √2 ≈ 1.4.
- [x] 100,000 (100 times more darts)
  > Right! The error shrinks like 1 over the square root of the number of tries, so 10 times smaller costs 100 times more darts.
- [ ] You can't make it smaller. Monte Carlo always has the same error.
  > The error does keep shrinking with more darts, just slowly.
> The error of a Monte Carlo estimate shrinks like **1/√N**. Each extra correct digit costs about 100 times more tries. That's why Monte Carlo needs so many tries, and why it needs a computer.

## Which of these questions are a good fit for Monte Carlo?
- [x] What is the chance of winning a game of solitaire?
  > Yes! This is exactly the question that gave Stanislaw Ulam the idea: play many games and count the wins.
- [ ] What is 17 × 23?
  > This has an exact, easy answer. There is no randomness or uncertainty here.
- [x] What is the chance it will rain tomorrow?
  > Yes. Weather forecasts run many slightly different simulations and count how many bring rain.
- [x] What is the area of a strange shape with no simple formula?
  > Yes. Throw random points over a box that contains the shape, and the share that land inside gives its area, just like the circle and π.
- [ ] What is the name of the capital of France?
  > That's a fact to look up. Simulating with random numbers won't help.
> Monte Carlo fits questions with **uncertainty** or with a formula that's too hard: chances, risk, and areas or volumes of complicated shapes.

## In the deadline simulation, each task has a best guess for how long it will take. Why can't we just add up the best guesses and use that as the deadline?
- [ ] Because adding up the guesses is always too long. Projects usually finish early.
  > It's the other way around. Tasks rarely finish much early, but they often run late.
- [x] Because tasks can run late more than they can finish early, so the real project usually takes longer than the plan.
  > Right! The delays pile up, and the plan alone gives a low chance of making the deadline.
- [ ] Because the computer can't add numbers that are uncertain.
  > The computer adds numbers just fine. The problem is that the sum of the best guesses is only one way the project could go.
- [ ] Because the best guesses are always wrong.
  > Each best guess is the most likely length of one task. The trouble is the uncertainty around the guesses, not the guesses themselves.
> The plan is just one possible future. Since a task can run over by a lot but can finish early only by a little, most runs finish **after** the plan.

## In the deadline simulation, what does one "run" of the project represent?
- [ ] The average length of all the tasks.
  > The average comes from many runs, not from one.
- [ ] The worst case, where every task takes as long as it possibly can.
  > A run picks a random length for every task, which is usually not the worst one.
- [ ] The plan, with the best guess for every task.
  > The plan is fixed. Runs are random, so each one is different.
- [x] One possible way the project could go, with a random length for each task.
  > Yes! Thousands of runs show thousands of possible futures, and we count how they turn out.
> Each run is one imagined future. Run the project thousands of times and the histogram shows which finish days are likely and which are rare.

## The simulation ran the project 10,000 times, and 7,000 runs finished on or before the deadline. What does that tell us?
- [ ] The project will finish exactly 70% of the way to the deadline.
  > The 70% is a chance of making the deadline, not a point in time.
- [x] There is about a 70% chance of making the deadline.
  > Right! The share of runs that made it estimates the real chance.
- [ ] The project will definitely be late, because 3,000 runs were late.
  > No single outcome is certain. 30% of runs were late, so lateness is possible but not guaranteed.
- [ ] Nothing, because the runs are random.
  > Each run is random, but counting thousands of them gives a reliable estimate.
> The chance of something ≈ (runs where it happened) / (all runs). Here 7,000 / 10,000 = 70%.

## A manager wants to be 90% sure the project finishes on time. How does the simulation help?
- [ ] Set the deadline to the plan, the sum of the best guesses.
  > The plan usually gives much less than a 90% chance, because tasks tend to run late.
- [ ] Set the deadline to the day of the slowest run ever seen.
  > That would make you almost 100% sure, but it's usually much later than needed for 90%.
- [x] Find the day by which 90% of the runs had finished, and set the deadline there.
  > Yes! If 90% of the simulated futures finished by that day, the real project has about a 90% chance too.
- [ ] Add 90% to the plan.
  > There's no fixed rule like that. The right safety margin depends on how uncertain the tasks are, and the simulation measures it.
> Monte Carlo turns uncertainty into numbers you can act on: "to be 90% sure, set the deadline to day X".

## In the deadline simulation, you make one task much more uncertain (it can run over by a lot more). What usually happens?
- [ ] Nothing, because its best guess stayed the same.
  > The best guess is only part of the story. More room to run late moves many runs to later days.
- [x] The histogram spreads to later days and the chance of making the deadline drops.
  > Right! More uncertainty means more runs that finish late.
- [ ] The project gets shorter, because some runs now finish much earlier.
  > The task can now run over by more, but it can't finish much earlier than before. So the runs move later, not earlier.
- [ ] The chance of making the deadline goes up.
  > More uncertainty about delays makes lateness more likely, not less.
> Uncertainty has a cost even when the best guess stays the same. A simulation lets you see that cost and decide where reducing risk matters most.
