# Pygame - Grid Elements

Many games and simulations are built on a **grid**: a board of cells in rows and columns. Chess, minesweeper, tic-tac-toe, a maze, a pixel-art editor, and also scientific simulations: heat spreading in a plate, a forest fire, or the Game of Life, where every cell is calculated from its neighbors.

In this item we build a grid of colored squares, each with a thin dark gray frame, and let the player click on a cell to change it. On the way we learn the 4 things every grid needs: how to **keep** it in memory, how to **initialize** it, how to **draw** it, and how to know **which cell was clicked**.

![A Pygame window with a grid of 6 rows and 8 columns of squares, each in a different random color with a thin dark gray frame. One cell, the one that was clicked last, has a thick white frame](content/images/pygame_grid_example.png)

## Keeping the Grid: A List of Lists

The grid is kept in one variable, `self.grid`: a **list of rows**, where every row is a **list of cells**. Here every cell holds a color.

![The grid as a list of rows. self.grid[0] to self.grid[5] are six rows, each a list of 8 colored squares numbered 0 to 7. Row self.grid[2] is marked, and in it the square number 4: self.grid[2][4] is the color (77, 250, 215)](content/images/pygame_grid_list.svg)

* `self.grid[2]` is the whole row number 2 (a list of 8 colors).
* `self.grid[2][4]` is the cell in row 2, column 4: **first the row, then the column**.

Rows and columns are numbered from 0, like any list. Row 0 is at the top, and column 0 is on the left.

> **Remember the order:** `grid[row][col]`, the row first. But on the screen it's the other way round: `x` (left and right) comes from the **column**, and `y` (up and down) comes from the **row**. Mixing them up is the most common grid bug.

## The Grid's Sizes

We keep the sizes in variables (in `__init__`), so that every other part of the code uses the same numbers, and changing the grid means changing only one line:

```python
        self.ROWS = 6
        self.COLS = 8
        self.CELL_SIZE = 40                   # every cell is 40 x 40 pixels
        self.GRID_X = 140                     # the top left corner of the whole grid
        self.GRID_Y = 80
        self.FRAME_COLOR = (64, 64, 64)       # dark gray
```

The whole grid is `COLS * CELL_SIZE = 320` pixels wide and `ROWS * CELL_SIZE = 240` high. `GRID_X` and `GRID_Y` place it in the window: here, (600 - 320) / 2 = 140 and (400 - 240) / 2 = 80 put it right in the middle.

## Initializing the Grid

We build the grid in `__init__` with two loops, one inside the other: the outer loop builds the rows, and the inner loop fills each row with cells.

```python
        self.grid = []
        for row in range(self.ROWS):
            new_row = []
            for col in range(self.COLS):
                new_row.append(self.random_color())
            self.grid.append(new_row)
```

`random_color` is a small method of our own that returns a random color:

```python
    def random_color(self):
        return (random.randint(0, 255), random.randint(0, 255), random.randint(0, 255))
```

(Don't forget `import random` at the top of the file.)

A cell doesn't have to hold a color. In minesweeper it could hold `True` or `False` (a mine or not), in a heat simulation a temperature, and in tic-tac-toe `""`, `"X"` or `"O"`. The way we build, draw and click the grid stays exactly the same.

## Drawing the Grid

In `draw` we go over all the cells with two loops, and draw each one as a rectangle. Where does the cell in row `row` and column `col` go?

![The grid in the window. The cell in row 2, column 4 is marked. Its x is GRID_X = 140, plus 4 cells of 40 pixels = 160, so x = 300. Its y is GRID_Y = 80, plus 2 cells of 40 pixels = 80, so y = 160. Every cell is CELL_SIZE = 40 wide. Below: x = GRID_X + col * CELL_SIZE = 140 + 4 * 40 = 300, y = GRID_Y + row * CELL_SIZE = 80 + 2 * 40 = 160, and pygame.draw.rect(self.screen, self.grid[2][4], (300, 160, 40, 40))](content/images/pygame_grid_to_pixels.svg)

* `x = GRID_X + col * CELL_SIZE` - start at the grid's left edge, and skip `col` cells to the right.
* `y = GRID_Y + row * CELL_SIZE` - start at the grid's top edge, and skip `row` cells down.

```python
        for row in range(self.ROWS):
            for col in range(self.COLS):
                x = self.GRID_X + col * self.CELL_SIZE
                y = self.GRID_Y + row * self.CELL_SIZE
                cell = (x, y, self.CELL_SIZE, self.CELL_SIZE)
                pygame.draw.rect(self.screen, self.grid[row][col], cell)      # the color
                pygame.draw.rect(self.screen, self.FRAME_COLOR, cell, 1)      # the 1 pixel frame
```

Every cell is drawn **twice**, in the same place:

1. A **filled** rectangle in the cell's color.
2. On top of it, the **outline** only, 1 pixel thick (the last argument, `1`), in dark gray. This is the frame that separates the cells.

The order matters: if the frame were drawn first, the filled rectangle would cover it.

## Which Cell Was Clicked?

Now the other direction: the player clicked at some point `(x, y)` on the screen, and we want to know the **row and column** of the cell there.

A click is an **event** (it happens once), so it goes inside the `for` loop of `handle_events`. `event.pos` tells where the mouse was, and `event.button` which button was pressed (1 = left, 3 = right):

```python
            if event.type == pygame.MOUSEBUTTONDOWN and event.button == 1:   # left click
                mouse_x, mouse_y = event.pos
                col = (mouse_x - self.GRID_X) // self.CELL_SIZE
                row = (mouse_y - self.GRID_Y) // self.CELL_SIZE
```

![The same grid with a mouse click at (318, 175). Dashed lines from the edges of the window meet at the click, inside the cell of row 2, column 4. Below: col = (mouse_x - GRID_X) // CELL_SIZE = (318 - 140) // 40 = 178 // 40 = 4, row = (mouse_y - GRID_Y) // CELL_SIZE = (175 - 80) // 40 = 95 // 40 = 2, so the clicked cell is self.grid[2][4]](content/images/pygame_grid_click.svg)

This is the drawing formula, backwards:

1. `mouse_x - GRID_X` - how far the click is from the grid's left edge: 318 - 140 = 178 pixels.
2. `// CELL_SIZE` - how many **whole** cells fit in that distance: 178 // 40 = 4 (4 cells are 160 pixels, and the remaining 18 pixels are inside cell number 4).

`//` is integer division: it divides and throws away what's after the decimal point. That's exactly what we need, because every point inside a cell, from its left edge to its right edge, must give the same column.

### Is the Click Inside the Grid?

The player can also click **outside** the grid. Then the formula gives numbers that are not real cells: a click left of the grid gives a negative column, and a click right of it gives column 8 or more. So before using `row` and `col`, we check them:

```python
                if 0 <= row < self.ROWS and 0 <= col < self.COLS:          # inside the grid?
                    print("clicked row", row, "column", col)
                    self.grid[row][col] = self.random_color()              # react: a new color
                    self.selected = (row, col)
```

> **Why is this so important?** Column 8 would crash the program with `IndexError`. But column `-1` would **not** crash: in Python, `my_list[-1]` is the **last** item of the list. So a click just left of the grid would quietly change a cell on the right side of the grid. The `if` prevents both.

### Reacting to the Click

Inside the `if` we do whatever the game needs with the cell. Here we give it a new random color, and remember it in `self.selected` (which starts as `None` in `__init__`), so that `draw` can mark it with a white frame, **after** the grid, on top of it:

```python
        if self.selected is not None:                                         # mark the last click
            row, col = self.selected
            x = self.GRID_X + col * self.CELL_SIZE
            y = self.GRID_Y + row * self.CELL_SIZE
            pygame.draw.rect(self.screen, (255, 255, 255), (x, y, self.CELL_SIZE, self.CELL_SIZE), 3)
```

In other games, the reaction could be to put an `"X"` in the cell, open a minesweeper cell, or switch a cell between "alive" and "dead".

## Updating the Grid by Itself

Clicks are not the only way a grid changes. In a simulation, the cells change **by themselves**, in `calculations`. For example, with a `general_counter` (like in **Pygame - Sprites**), one random cell changes its color every half a second:

```python
        self.general_counter += 1
        if self.general_counter % 30 == 0:                 # every 30 loops = half a second
            row = random.randint(0, self.ROWS - 1)
            col = random.randint(0, self.COLS - 1)
            self.grid[row][col] = self.random_color()
```

Remember the split from the skeleton: `handle_events` and `calculations` **change** `self.grid`, and `draw` only **draws** whatever is in it.

## The Full Example

```python
import pygame
import sys
import random

class Game:
    def __init__(self, main_window=None):
        self.main_window = main_window # for combining with PySide6 application
        self.window_size = (600, 400)
        self.FPS = 60
        self.delta_t = 1.0 / self.FPS
        # Initialize all game related variables here ------------------
        self.load_and_initialize_resources()
        self.ROWS = 6
        self.COLS = 8
        self.CELL_SIZE = 40                   # every cell is 40 x 40 pixels
        self.GRID_X = 140                     # the top left corner of the whole grid
        self.GRID_Y = 80
        self.FRAME_COLOR = (64, 64, 64)       # dark gray
        self.selected = None                  # the last clicked cell: (row, col), or None

        # the grid: a list of rows, every row is a list of colors
        self.grid = []
        for row in range(self.ROWS):
            new_row = []
            for col in range(self.COLS):
                new_row.append(self.random_color())
            self.grid.append(new_row)
        # -------------------------------------------------------------


    def random_color(self):
        return (random.randint(0, 255), random.randint(0, 255), random.randint(0, 255))


    def load_and_initialize_resources(self):
        '''
        This method loads and initializes all resources such as images, sounds, etc.
        '''
        # Add resource loading code here ------------------------------



        # -------------------------------------------------------------


    def handle_events(self):
        '''
        This method handles all events such as key presses, mouse clicks, etc.
        '''
        events = pygame.event.get()
        for event in events:
            if event.type == pygame.QUIT:
                pygame.quit()
                if __name__ == "__main__":
                    sys.exit()
                else: 
                    return False
            # Add more event handling code here ----------------------
            if event.type == pygame.MOUSEBUTTONDOWN and event.button == 1:   # left click
                mouse_x, mouse_y = event.pos
                col = (mouse_x - self.GRID_X) // self.CELL_SIZE
                row = (mouse_y - self.GRID_Y) // self.CELL_SIZE
                if 0 <= row < self.ROWS and 0 <= col < self.COLS:          # inside the grid?
                    print("clicked row", row, "column", col)
                    self.grid[row][col] = self.random_color()              # react: a new color
                    self.selected = (row, col)
            # ---------------------------------------------------------
        # Add current state related code here ----------------------------



        # -------------------------------------------------------------
        return True


    def calculations(self):
        '''
        This method performs calculations such as 
        updating the position of objects, checking for
        collisions, etc.

        make sure all game related variables are updated here
        use self.delta_t for time related calculations
        '''
        # Add calculations code here ----------------------------------



        # -------------------------------------------------------------
 

    def draw(self):
        '''
        This method draws a new frame of the game on the screen.
        '''
        self.screen.fill((255, 255, 255)) # replace with background image if needed
        # Add drawing code here ----------------------------------
        for row in range(self.ROWS):
            for col in range(self.COLS):
                x = self.GRID_X + col * self.CELL_SIZE
                y = self.GRID_Y + row * self.CELL_SIZE
                cell = (x, y, self.CELL_SIZE, self.CELL_SIZE)
                pygame.draw.rect(self.screen, self.grid[row][col], cell)      # the color
                pygame.draw.rect(self.screen, self.FRAME_COLOR, cell, 1)      # the 1 pixel frame
        if self.selected is not None:                                         # mark the last click
            row, col = self.selected
            x = self.GRID_X + col * self.CELL_SIZE
            y = self.GRID_Y + row * self.CELL_SIZE
            pygame.draw.rect(self.screen, (255, 255, 255), (x, y, self.CELL_SIZE, self.CELL_SIZE), 3)
        # ---------------------------------------------------------
        pygame.display.flip() # draw the final frame on the screen


    def run(self):
        '''
        This method is the main game loop. It creates the screen and runs the game.
        '''
        pygame.init()
        self.screen = pygame.display.set_mode(self.window_size)
        self.clock = pygame.time.Clock()
        while True:
            self.delta_t = self.clock.tick(self.FPS) / 1000
            if self.handle_events() == False: break
            self.calculations()
            self.draw()            
            
        # final things to do before quitting the game ------------------



        # ---------------------------------------------------------------


if __name__ == "__main__":
    game = Game()
    game.run()
```

## In Short

| What | How |
|---|---|
| Keep the grid | A list of rows: `self.grid[row][col]` |
| Initialize (in `__init__`) | Two loops: build each `new_row`, then `self.grid.append(new_row)` |
| Cell → pixels (to draw) | `x = GRID_X + col * CELL_SIZE`, `y = GRID_Y + row * CELL_SIZE` |
| Draw a cell with a frame | `pygame.draw.rect(screen, color, cell)`, then `pygame.draw.rect(screen, FRAME_COLOR, cell, 1)` |
| Pixels → cell (a click) | `col = (mouse_x - GRID_X) // CELL_SIZE`, `row = (mouse_y - GRID_Y) // CELL_SIZE` |
| Check the click | `if 0 <= row < ROWS and 0 <= col < COLS:` |
| React | Change `self.grid[row][col]` |
