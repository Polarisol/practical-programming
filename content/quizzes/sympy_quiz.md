# Quiz yourself!

Check what you know about SymPy: exact numbers, symbols, rearranging and solving, calculus, and turning formulas back into fast code. All the examples start with `import sympy as sp`.

## What does this code print?
```python
import sympy as sp

print(sp.Rational(1, 3) + sp.Rational(1, 6))
```
- [ ] 0.5
  > That's what plain Python division would give. `Rational` keeps exact fractions, so the result is a fraction too.
- [ ] 0.49999999999999994
  > This kind of rounding error is exactly what `Rational` avoids. There are no decimals here at all.
- [x] 1/2
  > Right! 1/3 + 1/6 = 2/6 + 1/6 = 3/6, and SymPy reduces it to exactly 1/2.
- [ ] 2/9
  > It looks like you added the tops (1 + 1) and the bottoms (3 + 6). Fractions need a common denominator first.
> SymPy keeps numbers **exact**: fractions stay fractions and `sqrt(2)` stays `sqrt(2)`. You only get a decimal when you ask for one.

## Why does this code stop with an error?
```python
import sympy as sp

expr = x**2 + 2*x + 1
print(sp.factor(expr))
```
- [ ] Because SymPy can't factor `x**2 + 2*x + 1`
  > It can: the answer is `(x + 1)**2`. The code never reaches `factor`.
- [x] Because `x` was never created with `sp.symbols`
  > Correct! Python sees `x` as an ordinary variable name that doesn't exist yet, so it raises a `NameError`. Add `x = sp.symbols('x')` first.
- [ ] Because powers in SymPy are written with `^`, not `**`
  > It's the other way around. Like in regular Python, powers are written with `**`.
- [ ] Because `factor` must be imported separately with `from sympy import factor`
  > With `import sympy as sp`, every SymPy function is available as `sp.something`, so `sp.factor` works.
> Before you use a letter as an unknown, tell SymPy it is a **symbol**: `x, y = sp.symbols('x y')`.

## What does this code print?
```python
x = sp.symbols('x')
print(sp.solve(x**2 - 5*x + 6, x))
```
- [ ] [-3, -2]
  > Check by substituting: (-2)² - 5·(-2) + 6 = 20, not 0. The factors are `(x - 2)(x - 3)`, so the roots are positive.
- [ ] x**2 - 5*x + 6 = 0
  > `solve` doesn't just repeat the equation. It returns a list of the values that make it true.
- [ ] (x - 3)*(x - 2)
  > That's what `sp.factor` returns. `solve` goes one step further and gives the values of `x`.
- [x] [2, 3]
  > Right! `solve` finds the values of `x` that make the expression equal to 0, and returns them as a list.
> `sp.solve(expr, x)` solves **`expr = 0`** and returns a list of solutions.

## Which lines correctly solve the equation 2x + 3 = 11?
- [x] `sp.solve(sp.Eq(2*x + 3, 11), x)`
  > Correct. `sp.Eq(left, right)` builds an equation with both sides.
- [ ] `sp.solve(2*x + 3 = 11, x)`
  > `=` is assignment in Python, so this is a `SyntaxError` before SymPy even runs.
- [ ] `sp.solve(2*x + 3 == 11, x)`
  > Sneaky! `==` checks whether the two expressions are identical. They aren't, so Python passes `False` to `solve`, and you get an empty list `[]`.
- [x] `sp.solve(2*x + 3 - 11, x)`
  > Correct. Move everything to one side: `solve` assumes the expression equals 0, and 2x + 3 - 11 = 0 is the same equation.
> To solve **`left = right`**, either use `sp.Eq(left, right)` or move everything to one side and solve `left - right`. Never use `=` or `==`.

## Which function turns `x**2 - 5*x + 6` into `(x - 3)*(x - 2)`?
- [ ] `sp.expand`
  > `expand` goes the other way: it opens brackets. `x**2 - 5*x + 6` has no brackets, so it stays the same.
- [ ] `sp.simplify`
  > `simplify` looks for the "simplest" form, and here SymPy decides the original is already simple enough, so it doesn't change it.
- [x] `sp.factor`
  > Right! `factor` writes the expression as a product of factors.
- [ ] `sp.solve`
  > `solve` gives the roots `[2, 3]`, not the factored expression.
> `expand`, `factor`, `simplify`, `cancel` and `apart` change the **form** of an expression without changing its value.

## What does this code print?
```python
x = sp.symbols('x')
print(sp.diff(x**3, x).subs(x, 2))
```
- [ ] 8
  > That's the value of x³ at 2. Here we first take the derivative, and only then put in 2.
- [ ] 3*x**2
  > That's the derivative, but `.subs(x, 2)` then replaces `x` with 2.
- [x] 12
  > Correct! The derivative of x³ is 3x², and 3·2² = 12. That's the slope of x³ at x = 2.
- [ ] 0
  > You'd get 0 if you put in 2 first: x³ becomes the number 8, and the derivative of a number is 0. The order matters!
> To find the **slope at a point**, differentiate first with `diff`, then substitute the point with `subs`.

## If `x` is a symbol, what does `print(sp.integrate(x**2, x))` print?
- [ ] x**3/3 + C
  > On paper we add `+ C`, but SymPy leaves it out. It gives one antiderivative.
- [x] x**3/3
  > Right! It's the antiderivative, without the `+ C`.
- [ ] 2*x
  > That's the derivative of x². `integrate` goes the other way.
- [ ] 1/3
  > That would be a definite integral from 0 to 1, written `sp.integrate(x**2, (x, 0, 1))`. Without limits you get a formula, not a number.
> `sp.integrate(e, x)` gives the antiderivative (with no `+ C`). `sp.integrate(e, (x, a, b))` gives the definite integral from `a` to `b`.

## Given `r = sp.sqrt(2)`, which of these print a decimal number?
- [x] `print(r.evalf())`
  > Correct. `evalf` turns an exact value into a decimal: 1.41421356237310.
- [ ] `print(r)`
  > SymPy keeps it exact, so this prints `sqrt(2)`.
- [x] `print(sp.N(r, 5))`
  > Correct. `sp.N` does the same as `evalf`, here with 5 digits: 1.4142.
- [ ] `print(r**2)`
  > SymPy knows that √2 · √2 is exactly 2, so it prints the whole number `2`, not `2.0000000000000004`.
> SymPy answers are exact. When you need a decimal, ask for it with **`evalf()`** or **`sp.N(value, digits)`**.

## What does this code print?
```python
x, y = sp.symbols('x y')
print(sp.solve([x + y - 10, x - y - 2], [x, y]))
```
- [ ] [6, 4]
  > Close, but for a system SymPy returns a dictionary, so you can see which value belongs to which symbol.
- [x] {x: 6, y: 4}
  > Right! x + y = 10 and x - y = 2 give x = 6 and y = 4, returned as a dictionary.
- [ ] {x: 4, y: 6}
  > Check it: 4 - 6 = -2, not 2. The values are swapped.
- [ ] [10, 2]
  > Those are the numbers on the right side of the equations, not the solution.
> For a **system of equations**, pass a list of equations and a list of unknowns. The answer is a dictionary like `{x: 6, y: 4}`.

## Why would you use `sp.lambdify`?
- [ ] To get exact answers instead of decimals
  > That's what SymPy itself does. `lambdify` goes the other way, from exact symbols to fast numbers.
- [ ] To show the formula as LaTeX for a report
  > That's `sp.latex`.
- [ ] To solve a differential equation
  > That's `sp.dsolve`.
- [x] To turn a formula into a fast Python function that works on NumPy arrays
  > Correct! SymPy finds the formula, and `lambdify` turns it into a regular function that can calculate thousands of values quickly, for example to draw a graph.
> The usual workflow: **find** the formula with SymPy, **`lambdify`** it, then **calculate** with NumPy. This is how robots use SymPy: the algebra is done once, and the fast function runs many times a second.

## In the robot arm example, SymPy found that `det J = L1·L2·sin(θ2)`. What happens when `sin(θ2) = 0`?
- [ ] The arm moves fastest
  > The opposite: a zero determinant means the arm loses the ability to move its hand in some direction.
- [x] The arm is fully stretched or fully folded, and it can't move its hand in every direction
  > Right! This is a **singularity**, and robot programmers must avoid it.
- [ ] The robot's program crashes because of division by zero
  > A determinant of 0 is not a crash. It is information about the arm's position that the programmer can check for.
- [ ] The motors stop because they are out of power
  > The determinant is about the geometry of the arm, not about power.
> The **Jacobian** tells how the hand moves when the motors turn a little. Where its determinant is 0, the arm is at a **singularity**, and SymPy finds these positions for us.
