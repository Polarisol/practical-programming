# Pygame - Drawing Basic Shapes

Before we draw anything, we need to know how to tell Pygame **where** to draw it and **how big** it should be. In this item we learn how positions work in the window, and then how to draw the two shapes we'll use the most: rectangles and circles.

All the drawing code goes in the `draw` method of the skeleton, between `fill` and `flip`, and draws on `self.screen`.

## Where Is Everything? The Window's Coordinates

Every point in the window has two numbers, `(x, y)`, measured in **pixels**:

![A Pygame window of 600 by 400 pixels with a light grid every 100 pixels. The point (0, 0) is marked in the top left corner. An arrow along the top edge points right and says x grows to the right. An arrow along the left edge points down and says y grows down. The other corners are (600, 0) at the top right, (0, 400) at the bottom left and (600, 400) at the bottom right. A blue point is marked at (450, 100): 450 pixels from the left edge and 100 pixels down from the top edge](content/images/pygame_coordinates.svg)

* `(0, 0)` is the **top left** corner of the window.
* `x` is the distance from the **left** edge. It grows to the right.
* `y` is the distance from the **top** edge. It grows **down**.

> **Careful:** this is **not** like the graphs in math, where `y` grows up. In Pygame, a bigger `y` means **lower** on the screen. So to make something go up, you **subtract** from its `y`.

In a 600 × 400 window, `x` goes from 0 to 599 and `y` from 0 to 399. The center of the window is `(300, 200)`. A point outside these numbers, like `(-50, 100)` or `(700, 100)`, is simply not seen. That's not an error, which is useful for things that fly in from outside the window.

## Colors

Every drawing function gets a color, as 3 numbers: `(red, green, blue)`. Each one is between 0 (none of this color) and 255 (as much as possible):

| Color | Value |
|---|---|
| Black | `(0, 0, 0)` |
| White | `(255, 255, 255)` |
| Red | `(255, 0, 0)` |
| Green | `(0, 255, 0)` |
| Blue | `(0, 0, 255)` |
| Yellow | `(255, 255, 0)` |
| Gray | `(128, 128, 128)` |

It's a good idea to keep the colors you use in variables, e.g. `self.BLUE = (50, 120, 220)`, so that you can change a color in one place.

## Rectangles and Circles: How They Are Placed

The most important thing to remember: a **rectangle** and a **circle** are placed in **different** ways.

![Two shapes in a Pygame window. A blue rectangle: its top left corner is marked at (x, y) = (100, 80), an arrow along its bottom shows width = 200, and an arrow along its side shows height = 120. Below: pygame.draw.rect(screen, color, (100, 80, 200, 120)). A green circle: its center is marked at (450, 150), and an arrow from the center to the edge shows radius = 80. A dashed square around the circle says that the circle is not placed by its corner. Below: pygame.draw.circle(screen, color, (450, 150), 80)](content/images/pygame_rect_circle.svg)

| Shape | Its position is | Its size is |
|---|---|---|
| Rectangle | the **top left corner** `(x, y)` | `width` and `height` |
| Circle | the **center** `(x, y)` | `radius` |

## Drawing a Rectangle

```python
pygame.draw.rect(surface, color, (x, y, width, height))
```

* `surface` - where to draw. In the skeleton it's always `self.screen`.
* `color` - e.g. `(50, 120, 220)`.
* `(x, y, width, height)` - **one** tuple with 4 numbers: the top left corner, then the size.

```python
        pygame.draw.rect(self.screen, (50, 120, 220), (100, 80, 200, 120))
```

This draws a blue rectangle whose top left corner is at `(100, 80)`, 200 pixels wide and 120 pixels high. So its right edge is at `x = 100 + 200 = 300` and its bottom edge is at `y = 80 + 120 = 200`.

## Drawing a Circle

```python
pygame.draw.circle(surface, color, (x, y), radius)
```

* `(x, y)` - the **center** of the circle.
* `radius` - in pixels. The circle is `2 * radius` wide.

```python
        pygame.draw.circle(self.screen, (230, 120, 40), (450, 150), 80)
```

This draws an orange circle with its center at `(450, 150)` and a radius of 80. It reaches from `x = 370` to `x = 530`, and from `y = 70` to `y = 230`.

> **A common mistake:** giving a circle the corner where you want it to start. If you want a circle with radius `r` to touch the top left corner of the window, its center must be at `(r, r)`, not at `(0, 0)`. With center `(0, 0)` you only see a quarter of the circle.

## Filled or Outline?

Both functions have one more optional number, `width`: the thickness of the line around the shape.

* Without it (or with `0`), the shape is **filled**.
* With a number bigger than 0, only the **outline** is drawn, that many pixels thick.

A rectangle can also get `border_radius` for rounded corners.

![Six shapes drawn by Pygame on a white window. Top row: a filled blue rectangle, a blue rectangle outline and a filled blue rectangle with rounded corners. Bottom row: a filled orange circle, an orange circle outline and a red and white target made of three circles drawn one on top of the other](content/images/pygame_shapes_demo.png)

This is the code that drew the picture above (it's inside `draw`):

```python
        BLUE = (50, 120, 220)
        ORANGE = (230, 120, 40)
        RED = (220, 50, 50)
        WHITE = (255, 255, 255)

        # top row: rectangles
        pygame.draw.rect(self.screen, BLUE, (40, 40, 160, 100))                     # filled
        pygame.draw.rect(self.screen, BLUE, (240, 40, 160, 100), 4)                 # outline, 4 pixels thick
        pygame.draw.rect(self.screen, BLUE, (440, 40, 120, 100), border_radius=20)  # rounded corners

        # bottom row: circles
        pygame.draw.circle(self.screen, ORANGE, (120, 280), 70)                     # filled
        pygame.draw.circle(self.screen, ORANGE, (320, 280), 70, 6)                  # outline, 6 pixels thick
        pygame.draw.circle(self.screen, RED, (500, 280), 70)                        # a target:
        pygame.draw.circle(self.screen, WHITE, (500, 280), 45)                      # each circle is drawn
        pygame.draw.circle(self.screen, RED, (500, 280), 20)                        # on top of the last one
```

Look at the target: it is 3 filled circles with the same center. Each new shape is drawn **on top** of what was drawn before it, so the **order** of the lines matters. Draw the big one first and the small one last. In the same way, draw the background first and the player last.

## Shapes That Move

In a game, the numbers are not fixed. They come from the game's variables, which `calculations` changes every frame. `draw` just draws the shapes wherever the variables say:

```python
        pygame.draw.circle(self.screen, self.ball_color, (self.ball_x, self.ball_y), self.ball_radius)
        pygame.draw.rect(self.screen, (0, 0, 0), (self.paddle_x, self.paddle_y, 100, 15))
```

Remember what each position means. For the ball, `(self.ball_x, self.ball_y)` is its **center**, so it touches the right wall when `self.ball_x + self.ball_radius` reaches the window's width. For the paddle, `(self.paddle_x, self.paddle_y)` is its **top left corner**, so its right edge is at `self.paddle_x + 100`.

### Bonus: A Rectangle by Its Center

Sometimes it's easier to think about a rectangle by its center, like a circle. `pygame.Rect` can do the math for you:

```python
        box = pygame.Rect(0, 0, 100, 60)     # x, y, width, height
        box.center = (300, 200)              # move it so its center is at (300, 200)
        pygame.draw.rect(self.screen, (0, 150, 0), box)
        print(box.topleft)                   # (250, 170)
```

A `Rect` also knows its edges: `box.left`, `box.right`, `box.top`, `box.bottom`. That's very useful later, for checking collisions.

## In Short

| | Rectangle | Circle |
|---|---|---|
| Function | `pygame.draw.rect` | `pygame.draw.circle` |
| Position | Top left corner `(x, y)` | Center `(x, y)` |
| Size | `width`, `height` | `radius` |
| Example | `(self.screen, color, (100, 80, 200, 120))` | `(self.screen, color, (450, 150), 80)` |
| Outline only | add a width: `..., 4)` | add a width: `..., 6)` |

And always: `(0, 0)` is the top left corner, and `y` grows **down**.
