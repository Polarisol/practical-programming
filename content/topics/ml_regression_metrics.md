# How Good Is My Model? - Regression

A classification model picks a category, so each answer is simply right or wrong. A **regression** model predicts a **number**: tomorrow's temperature, the price of a flat, how many ice creams we will sell. Here "right or wrong" makes no sense. If we sold 200 ice creams and the model said 199, it was not "wrong" in the same way as when it said 50.

So instead of counting mistakes, we measure **how far** the predictions are from the truth. This item covers the four measures everyone uses: **MAE**, **MSE**, **RMSE** and **R²**.

## The error

Everything starts with the **error** (also called the **residual**) of each prediction: the real value minus the predicted value.

```math
\text{error} = y - \hat{y}
```

Here **y** is the real value and **ŷ** ("y hat") is what the model predicted. A positive error means the model guessed too low, and a negative error means it guessed too high.

Our running example: a model predicts how many ice creams a kiosk will sell each day. Here are five days:

![A chart of five days, Sunday to Thursday. Green dots are the real sales and blue squares are the model's predictions. Red dashed lines between them are the errors: +10 on Sunday, −10 on Monday, 0 on Tuesday, +30 on Wednesday and −10 on Thursday. Below: MAE = 12, RMSE ≈ 15.5, R² ≈ 0.82](content/images/ml_regression_errors.svg)

| Day | Actual (y) | Predicted (ŷ) | Error (y − ŷ) |
|-----|-----------:|--------------:|--------------:|
| Sun | 120 | 110 | +10 |
| Mon | 90 | 100 | −10 |
| Tue | 150 | 150 | 0 |
| Wed | 200 | 170 | +30 |
| Thu | 140 | 150 | −10 |

Why not just average the errors? Because positive and negative errors cancel out. Here they sum to 10 − 10 + 0 + 30 − 10 = 20, an average of only 4, even though the model was off by 30 on Wednesday. A model that is off by +100 one day and −100 the next would get an average error of 0! We need to get rid of the sign first, and there are two ways to do it: take the absolute value, or square.

## MAE: Mean Absolute Error

**MAE** is the average size of the errors, ignoring their sign.

```math
\text{MAE} = \frac{1}{n} \sum_{i=1}^{n} |y_i - \hat{y}_i|
```

For our five days: (10 + 10 + 0 + 30 + 10) / 5 = 60 / 5 = **12**.

MAE is the easiest measure to explain: "on average, the model is off by 12 ice creams a day". It is in the **same units** as what we predict, and every error counts in proportion to its size, so one big miss doesn't take over.

## MSE: Mean Squared Error

**MSE** squares each error before averaging.

```math
\text{MSE} = \frac{1}{n} \sum_{i=1}^{n} (y_i - \hat{y}_i)^2
```

For our five days: (100 + 100 + 0 + 900 + 100) / 5 = 1200 / 5 = **240**.

Squaring does two things:

- **It punishes big errors much more.** An error of 30 is 3 times an error of 10, but its square, 900, is 9 times bigger. In our example Wednesday alone gives 900 of the 1200. Use MSE when one big mistake is much worse than several small ones.
- **The units are squared.** 240 is in "ice creams squared", which is hard to imagine. That is why we usually look at the next measure.

MSE is also what most models (like linear regression) try to make as small as possible while they learn, because squares are easy to work with mathematically.

## RMSE: Root Mean Squared Error

**RMSE** is simply the square root of MSE.

```math
\text{RMSE} = \sqrt{\text{MSE}} = \sqrt{\frac{1}{n} \sum_{i=1}^{n} (y_i - \hat{y}_i)^2}
```

For our five days: √240 ≈ **15.5**.

The square root brings us back to the **original units** (ice creams), but big errors still weigh more, like in MSE. So RMSE is a bit like MAE that is extra strict about big misses.

**RMSE is always at least as big as MAE.** They are equal only when all the errors are the same size. The bigger the gap between them, the more the errors vary: a few big misses among many small ones. Here RMSE (15.5) is above MAE (12) mainly because of Wednesday.

## R²: the coefficient of determination

MAE, MSE and RMSE have one problem: is "off by 12" good or bad? It depends on the problem. For ice creams it may be fine, but for the number of patients in an emergency room it may be terrible. **R²** (read "R squared") gives a score without units, by comparing the model to the laziest possible "model": one that always predicts the **average** of the real values.

```math
R^2 = 1 - \frac{\sum (y_i - \hat{y}_i)^2}{\sum (y_i - \bar{y})^2}
```

Here **ȳ** ("y bar") is the average of the real values. The top of the fraction is the model's squared errors, and the bottom is the squared errors of the lazy "always say the average" model.

For our five days, the average is (120 + 90 + 150 + 200 + 140) / 5 = 140:

- The model's squared errors: 100 + 100 + 0 + 900 + 100 = 1200
- The lazy model's squared errors: (−20)² + (−50)² + 10² + 60² + 0² = 400 + 2500 + 100 + 3600 + 0 = 6600
- R² = 1 − 1200 / 6600 ≈ 1 − 0.18 = **0.82**

How to read R²:

- **R² = 1**: perfect predictions, no errors at all.
- **R² = 0.82**: the model removed 82% of the errors the lazy model makes. We often say it "explains 82% of the variation" in sales.
- **R² = 0**: no better than always guessing the average.
- **R² < 0**: worse than always guessing the average! Yes, R² can be negative, and it means something is badly wrong.

R² is great for comparing how well models do on different problems. But a high R² doesn't tell you how big the errors are in real units, so report it together with MAE or RMSE.

## A simple example

Let's compare our model with the lazy model that always says 140:

| Measure | Our model | Always 140 |
|---------|----------:|-----------:|
| MAE | 12 | 28 |
| MSE | 240 | 1320 |
| RMSE | 15.5 | 36.3 |
| R² | 0.82 | 0 |

This example shows how each measure gives a different view of the model:

- **MAE** says how far off the model is on a typical day: 12 ice creams, compared with 28 for the lazy model.
- **MSE** is dominated by Wednesday's big miss: 900 of its 1200.
- **RMSE** is in ice creams like MAE, but bigger because of that one big miss.
- **R²** tells us without any units that the model is much better than guessing the average.

## Computing it in Python

The math is simple enough to do yourself. Here are the real sales and the model's predictions for the five days:

```python
actual    = [120, 90, 150, 200, 140]
predicted = [110, 100, 150, 170, 150]

n = len(actual)
errors = [a - p for a, p in zip(actual, predicted)]

mae = sum(abs(e) for e in errors) / n
mse = sum(e ** 2 for e in errors) / n
rmse = mse ** 0.5

mean = sum(actual) / n
ss_res = sum(e ** 2 for e in errors)
ss_tot = sum((a - mean) ** 2 for a in actual)
r2 = 1 - ss_res / ss_tot

print(f"Errors: {errors}")
print(f"MAE:  {mae:.1f}")
print(f"MSE:  {mse:.1f}")
print(f"RMSE: {rmse:.1f}")
print(f"R²:   {r2:.2f}")
```

```
Errors: [10, -10, 0, 30, -10]
MAE:  12.0
MSE:  240.0
RMSE: 15.5
R²:   0.82
```

In real projects you will usually let the **scikit-learn** library do it (`uv add scikit-learn`). Its `metrics` module has a function for each measure:

```python
from sklearn.metrics import mean_absolute_error, mean_squared_error, root_mean_squared_error, r2_score

print(mean_absolute_error(actual, predicted))      # 12.0
print(mean_squared_error(actual, predicted))       # 240.0
print(root_mean_squared_error(actual, predicted))  # 15.49...
print(r2_score(actual, predicted))                 # 0.818...
```

Every scikit-learn regression model also has a `score(X, y)` method, and for regression it returns R².

## Summary

| Measure | Question it answers | Formula | Units |
|---------|---------------------|---------|-------|
| MAE | How far off is a typical prediction? | average of the absolute errors | Same as y |
| MSE | How big are the errors, with big ones counted extra? | average of (y − ŷ)² | y squared |
| RMSE | Like MSE, but back in the original units | √MSE | Same as y |
| R² | How much better than always guessing the average? | 1 − (model's squared errors) / (average's squared errors) | None (1 is perfect) |

- In regression there is no "right or wrong", only "how far off".
- Use **MAE** when every unit of error costs the same, and **RMSE** when big misses are much worse than small ones.
- Report **R²** together with MAE or RMSE: R² says how good the model is compared with guessing, and MAE or RMSE say how big the errors are in real units.
