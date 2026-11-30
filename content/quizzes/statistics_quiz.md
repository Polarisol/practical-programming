# Statistics quiz: centers and spread

Check what you know about the mean, the median and the mode, and about variance and standard deviation.

## What is the mean of `[2, 3, 4, 11]`?
- [ ] 3.5
  > That's the median: the two middle values are 3 and 4, and (3 + 4) / 2 = 3.5. The mean uses all the values.
- [ ] 4
  > Close, but 4 is just one of the values. Add all four values and divide by how many there are.
- [x] 5
  > Right! 2 + 3 + 4 + 11 = 20, and 20 / 4 = 5.
- [ ] 20
  > That's the sum. To get the mean you still need to divide it by the number of values, 4.
> The **mean** is the sum of the values divided by how many there are. Notice how the 11 pulls the mean above most of the values.

## What is the median of `[9, 1, 7, 4]`?
- [ ] 4
  > It looks like you averaged the two middle values of the list as written (1 and 7). Sort the list first!
- [x] 5.5
  > Correct! Sorted, the list is `[1, 4, 7, 9]`. There are two middle values, 4 and 7, and (4 + 7) / 2 = 5.5.
- [ ] 5.25
  > That's the mean: 21 / 4 = 5.25. The median is the middle of the sorted list.
- [ ] 7
  > 7 is one of the two middle values. With an even number of values, the median is the mean of both middle values.
> To find the **median**, sort the values and take the middle one. If there is an even number of values, take the mean of the two middle values.

## What does this code print?
```python
import statistics

colors = ["red", "blue", "red", "green", "blue", "red"]
print(statistics.mode(colors))
```
- [ ] blue
  > Blue appears twice, but red appears three times.
- [ ] 3
  > 3 is how many times red appears. `mode` returns the most common value itself, not how often it appears.
- [ ] An error, because you can't do statistics on words
  > You can't compute a mean of words, but the mode only needs counting, so it works fine with words.
- [x] red
  > Right! "red" appears 3 times, more than any other color.
> The **mode** is the most common value. It is the only center that works for data that is not numbers, like favorite colors.

## A billionaire moves into a small town. What happens to the typical income numbers of the town?
- [ ] The median income jumps up a lot
  > The median only cares about the order of the values. One more person at the top moves the middle by at most one place, so it barely changes.
- [x] The mean income jumps up a lot
  > Yes. The one huge income is added to the sum, so it pulls the mean up, even though nobody else got richer.
- [ ] The mode becomes the billionaire's income
  > The mode is the most common value. Only one person has the billionaire's income, so it can't be the mode.
- [x] The median income stays about the same
  > Correct. The billionaire is just one more value at the top of the sorted list, so the middle hardly moves.
> An **outlier** pulls the mean but not the median. That's why news reports about salaries and house prices usually give the median.

## Class A's scores are `[6, 7, 7, 8]` and class B's scores are `[2, 7, 7, 12]`. Which measure shows that the classes are different?
- [x] The standard deviation
  > Correct! In class A the scores are close to 7, and in class B they are far from it. The standard deviation measures exactly this.
- [ ] The mean
  > Both classes have a mean of 7, so the mean can't tell them apart.
- [ ] The median
  > Both classes have a median of 7 too.
- [ ] The mode
  > The mode of both classes is 7.
> A center tells you what a typical value is, but not how far the values are from each other. For that you need a measure of **spread**, such as the standard deviation.

## What is the variance of `[2, 8, 2, 8]`?
- [ ] 0
  > That's the sum of the deviations (−3 + 3 − 3 + 3). They always add up to 0, which is why we square them first.
- [ ] 3
  > That's the standard deviation, the square root of the variance. You went one step too far!
- [x] 9
  > Right! The mean is 5, every value is 3 away from it, each squared deviation is 9, and the mean of four 9s is 9.
- [ ] 36
  > That's the sum of the squared deviations (9 + 9 + 9 + 9). You still need to divide by the number of values, 4.
> The **variance** is the mean of the squared deviations: find the mean, find each value's distance from it, square the distances, and average them.

## When we compute the variance, why do we square the deviations from the mean?
- [ ] To make the result bigger and easier to see
  > Making it bigger isn't the goal. In fact, the squared units are the reason we later take a square root.
- [ ] Because outliers should count less
  > It's the other way around: squaring makes big deviations count even more.
- [ ] Because the formula needs whole numbers
  > Deviations and variances can be decimal numbers. That's not the reason.
- [x] So that the negative and positive deviations don't cancel out
  > Exactly! Values below the mean give negative deviations and values above it give positive ones. Without squaring, they would always add up to 0.
> The deviations from the mean always add up to 0. Squaring makes all of them positive, so we can measure how far the values typically are from the mean.

## The variance of the students' heights is 49 cm². What is the standard deviation?
- [x] 7 cm
  > Correct! The standard deviation is the square root of the variance: √49 = 7, and it is back in centimeters.
- [ ] 49 cm
  > 49 is the variance, and it is in squared units (cm²). Take the square root to get the standard deviation.
- [ ] 24.5 cm
  > That's half of 49. The standard deviation is the square root of the variance, not half of it.
- [ ] 2401 cm
  > That's 49 squared. Go the other way: the standard deviation is the square root of the variance.
> The **variance** is in squared units, which are hard to picture. The **standard deviation** is its square root, so it is in the same units as the data: a typical student is about 7 cm from the mean height.
