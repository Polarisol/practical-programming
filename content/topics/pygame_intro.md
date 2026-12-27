# PyGame Introduction

## What Is PyGame?

**PyGame** is a free Python library for making 2D games and anything else that **moves on the screen**. It opens a window, lets you draw on it many times every second, and tells you what the user does with the keyboard and the mouse. It has been around for more than 20 years, so there are many examples, tutorials and answers online.

Install it with:

```bash
pip install pygame
```

PyGame is different from what we did in PySide6. PySide6 gives you ready widgets (buttons, text boxes, lists) and **waits** for the user to do something. PyGame gives you an empty window and **never waits**: your program redraws the whole window again and again, about 60 times a second, whether the user did something or not. That's what makes things move.

## What Can PyGame Do?

| Ability | What it means | For example |
|---|---|---|
| A window and drawing | Draw shapes, lines, points and text | `pygame.draw.circle`, `pygame.draw.line`, `pygame.draw.rect` |
| Images | Load pictures, move, rotate and resize them | `pygame.image.load`, `pygame.transform.rotate` |
| Keyboard and mouse | Know what was pressed, and what is held down right now | `pygame.KEYDOWN`, `pygame.key.get_pressed()` |
| Game controllers | Read joysticks and gamepads | `pygame.joystick` |
| Sound and music | Play sound effects and background music | `pygame.mixer.Sound`, `pygame.mixer.music` |
| Text | Write text in any font and size | `pygame.font.SysFont` |
| Time | Run at a steady speed and measure the time between frames | `pygame.time.Clock` |
| Collisions | Check if rectangles touch or overlap | `pygame.Rect.colliderect` |
| Saving the screen | Save the current frame as an image | `pygame.image.save` |

What PyGame does **not** have:

* **No 3D.** It is a 2D library.
* **No physics engine.** PyGame doesn't know about gravity, friction or bouncing. Nothing moves unless **you** calculate how it moves.
* **No widgets.** There are no ready buttons or text boxes. If you need those, PyGame can work together with a PySide6 window.

The second point sounds like a weakness, but for us it's the opposite.

## PyGame for Simulations

In this course we write programs for science and engineering, and many things in science and engineering **change over time**: a ball falls, a pendulum swings, a planet goes around the sun, heat spreads in a metal plate, a robot drives through a room. A graph from matplotlib shows the **result** at the end. A PyGame simulation shows the process **while it happens**, and lets you change things while it runs.

Since PyGame has no physics of its own, **you write the physics**, from the formulas you know. A simulation is built exactly like a game:

| In a game | In a simulation |
|---|---|
| The player's position and speed | The state of the system: positions, velocities, temperatures |
| Moving the player every frame | One small time step of the equations, every frame |
| Keys and mouse control the player | Keys and mouse change parameters: gravity, mass, friction, wind |
| Drawing the player | Drawing the system, arrows for forces, a live graph |

### The Main Idea: Small Time Steps

Every frame, a short time `dt` passes (about 1/60 of a second). In this short time, we can say that the velocity hardly changes, and use the simple formulas from physics:

* new velocity = velocity + acceleration × `dt`
* new position = position + velocity × `dt`

Doing this again and again, frame after frame, gives the whole motion. For example, a ball that falls and bounces off the floor:

```python
        # every frame:
        self.vy += self.g * self.delta_t          # gravity changes the velocity
        self.y += self.vy * self.delta_t          # the velocity changes the position
        if self.y > self.floor_y:                 # hit the floor
            self.y = self.floor_y
            self.vy = -self.vy * 0.8              # bounce back, losing 20% of the speed
```

No formula for the whole path was needed, only the rule for one small step. The same idea works for things that are hard or impossible to solve on paper: air resistance, several planets pulling each other, a chain of springs.

> **Units:** PyGame works in pixels, and physics works in meters. Choose a scale, e.g. `self.pixels_per_meter = 100`, do all the calculations in meters and seconds, and multiply by the scale only when you draw.

### Ideas for Simulations

* **Mechanics:** a thrown ball, with and without air resistance; a pendulum; masses on springs; collisions between balls.
* **Space:** planets and moons in orbit, a satellite launch.
* **Particles:** gas particles in a box, smoke, diffusion.
* **Fields and heat:** heat spreading in a plate, waves in water, drawn as colors on a grid.
* **Living systems:** predators and prey, an epidemic spreading in a crowd, traffic on a road.
* **Engineering:** a robot that finds its way in a maze (see the Graph Navigation unit), a car that keeps its distance from the car in front, a controller that keeps a drone at a fixed height.
* **Randomness:** watching a Monte Carlo simulation fill up, dart by dart (see the Monte Carlo unit).

### Tips for Simulations

* **Draw what you can't see.** Arrows for velocity and forces, a trail behind a planet, a number with the energy. They help you understand, and help you find bugs.
* **Let the user play with it.** Keys that change gravity or speed up time, a click that adds a ball, a key that pauses. A simulation you can play with teaches much more than one you only watch.
* **Check your physics.** In a bouncing ball without losses, the ball must come back to (almost) the same height. If it climbs higher and higher, or drops fast, something in the calculation is wrong (or `dt` is too big).
* **Save the data.** Add the values of every frame to a list, and after the simulation draw them with matplotlib or save them to a file.

In the next item, **The PyGame Skeleton Code**, you get the ready code that every game and simulation in this unit starts from.
