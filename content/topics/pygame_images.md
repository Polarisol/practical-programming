# PyGame - Images

Shapes are nice, but most games use **pictures**: a background, a spaceship, a ball, a tree. In this item we learn how to load an image, change its size and draw it in the right place, both for the **background** and for the **objects** of the game. Here we use **static** images, pictures that don't change. Animated characters made of many small pictures (sprite sheets) come in a different item.

You can download the full example, with its two images, from the **Files** section of this unit.

## Which Image Files?

* **PNG** - the best choice for objects. A PNG can have a **transparent** background, so only the object itself is drawn, without a white box around it.
* **JPG** - fine for backgrounds and photos. A JPG has no transparency.

Put the image files in the **same folder** as your Python file, so that you can load them by their name only.

> **Tip:** if you get `FileNotFoundError` even though the file is there, VS Code is probably running your program from a different folder. Open the folder of the project itself in VS Code (**File → Open Folder**), or put the full path of the file.

## Step 1: Loading an Image

```python
        self.ufo_image = pygame.image.load("ufo.png")
```

`pygame.image.load` reads the file and returns a **Surface**: a picture in memory that PyGame can draw. Notice that `self.screen` is also a Surface: drawing an image means copying one Surface onto another.

Load every image **once**, in `load_and_initialize_resources`, and save it with `self.`. Never load images in `draw`: that would read the file from the disk 60 times a second.

An image knows its own size:

```python
        print(self.ufo_image.get_size())     # (200, 120)
        print(self.ufo_image.get_width())    # 200
        print(self.ufo_image.get_height())   # 120
```

## Step 2: Scaling an Image

Images rarely come in exactly the size we need. `pygame.transform` can make a new image in another size:

![The UFO image in different sizes. The original ufo.png is 200 by 120 pixels. scale(ufo, (100, 60)) makes it 100 by 60. scale_by(ufo, 0.25) makes it a quarter of the size, 50 by 30. scale(ufo, (200, 50)) changes the width and the height differently, so the UFO looks squashed](content/images/pygame_image_scaling.svg)

```python
        ufo = pygame.image.load("ufo.png")                           # 200 x 120
        self.ufo_image = pygame.transform.scale(ufo, (100, 60))      # exactly 100 x 60
        self.small_ufo_image = pygame.transform.scale_by(ufo, 0.25)  # a quarter of the size: 50 x 30
```

* `pygame.transform.scale(image, (width, height))` - gives the new image an exact size.
* `pygame.transform.scale_by(image, factor)` - multiplies the size by a number. `0.5` is half the size, `2` is twice the size. The shape stays the same.

`scale` does **not** keep the proportions by itself. If you change the width and the height by different amounts, the image gets stretched or squashed. To keep the proportions, use `scale_by`, or calculate the height from the width.

> Scaling also returns a **new** image, and the original stays as it was. Scale once, when loading, and keep the result. Scaling in `draw` every frame is slow.

## Step 3: Drawing an Image with `blit`

Images are drawn with the **`blit`** method of the surface we draw on:

```python
        self.screen.blit(image, position)
```

"Blit" means copying a block of pixels from one picture to another. The `position` says where the image goes, and it can be given in **two different ways**:

![A window with a faded background and two UFOs. The left UFO is placed by its top left corner: an orange dot marks its corner at (80, 150), and the code is screen.blit(ufo_image, (80, 150)). The right UFO is placed by a rectangle: a green dashed rectangle around it is the image's box, a green dot marks the rectangle's center at (430, 220), and its top left corner is at (380, 190). The code is ufo_rect = ufo_image.get_rect(center=(430, 220)) and then screen.blit(ufo_image, ufo_rect)](content/images/pygame_blit_positions.svg)

### Way 1: By the Top Left Corner

```python
        self.screen.blit(self.ufo_image, (80, 150))
```

The position is a tuple `(x, y)`: where the **top left corner** of the image goes, exactly like a rectangle in `pygame.draw.rect`. This is simple, and good for things that stay in one place.

### Way 2: By a Rectangle from `get_rect`

Often we don't think about an object's corner, but about its **center**: "the UFO is at (430, 220)". For this, we first prepare a **`pygame.Rect`**, a rectangle in the size of the image, with the method `get_rect`:

```python
        self.ufo_rect = self.ufo_image.get_rect(center=(430, 220))
```

`get_rect` returns a rectangle in exactly the image's size (here 100 × 60), and `center=(430, 220)` places that rectangle so that its center is at `(430, 220)`. PyGame calculates the corner by itself: `(380, 190)`.

Then we give `blit` the rectangle instead of a point:

```python
        self.screen.blit(self.ufo_image, self.ufo_rect)
```

`blit` draws the image inside the rectangle. Instead of `center` you can place the rectangle by any of its points, for example:

```python
        rect = image.get_rect(topleft=(80, 150))     # like way 1
        rect = image.get_rect(midbottom=(300, 400))  # standing on the bottom of the window
        rect = image.get_rect(topright=(600, 0))     # in the top right corner
```

Why bother with a rectangle?

* **Easy to move.** Change the rectangle, and the image moves with it: `self.ufo_rect.center = (self.x, self.y)`.
* **It knows its edges.** `self.ufo_rect.left`, `.right`, `.top`, `.bottom`, `.centerx`, `.centery`. Useful for checking if the object reached a wall.
* **Collisions.** Two rectangles can check if they touch: `self.ufo_rect.colliderect(self.rock_rect)`. We'll use this a lot.

> **Note:** a `Rect` keeps whole numbers only. For smooth movement, keep the position in your own variables (`self.x`, `self.y`, which can be `150.37`), and copy them into the rectangle every frame. The example below does exactly this.

## A Background Image

A background is just an image that covers the whole window. Scale it to the window's size once, and draw it at `(0, 0)` **at the beginning** of `draw`, instead of `fill`:

```python
    def load_and_initialize_resources(self):
        background = pygame.image.load("background.png")             # 900 x 600
        self.background_image = pygame.transform.scale(background, self.window_size)

    def draw(self):
        self.screen.blit(self.background_image, (0, 0))   # instead of fill: covers the whole window
        # ... then all the objects, on top of it ...
        pygame.display.flip()
```

Since the background covers the whole window, it also erases the previous frame, just like `fill` did. Draw it **first**: whatever is drawn after it appears on top of it.

## The Full Example

The background is scaled to the window, a small UFO stays in the corner (drawn by its top left corner), and a bigger UFO moves with the arrow keys (drawn by its rectangle).

![The example running: a sky with clouds and a sun, green hills and brown ground. A small UFO in the top left corner and a bigger UFO in the middle of the sky](content/images/pygame_images_example.png)

```python
import pygame
import sys

class Game:
    def __init__(self, main_window=None):
        self.main_window = main_window # for combining with PySide6 application
        self.window_size = (600, 400)
        self.FPS = 60
        self.delta_t = 1.0 / self.FPS
        # Initialize all game related variables here ------------------
        self.load_and_initialize_resources()
        self.x = 300                                          # the UFO's center
        self.y = 150
        self.ufo_rect = self.ufo_image.get_rect(center=(self.x, self.y))
        self.speed = 200                                      # pixels per second
        self.dx = 0
        self.dy = 0
        # -------------------------------------------------------------


    def load_and_initialize_resources(self):
        '''
        This method loads and initializes all resources such as images, sounds, etc.
        '''
        # Add resource loading code here ------------------------------
        background = pygame.image.load("background.png")             # 900 x 600
        self.background_image = pygame.transform.scale(background, self.window_size)
        ufo = pygame.image.load("ufo.png")                           # 200 x 120
        self.ufo_image = pygame.transform.scale(ufo, (100, 60))
        self.small_ufo_image = pygame.transform.scale_by(ufo, 0.25)  # 50 x 30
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



            # ---------------------------------------------------------
        # Add current state related code here ----------------------------
        keys = pygame.key.get_pressed()
        self.dx = 0
        self.dy = 0
        if keys[pygame.K_LEFT]:
            self.dx = -1
        if keys[pygame.K_RIGHT]:
            self.dx = 1
        if keys[pygame.K_UP]:
            self.dy = -1
        if keys[pygame.K_DOWN]:
            self.dy = 1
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
        self.x += self.dx * self.speed * self.delta_t
        self.y += self.dy * self.speed * self.delta_t
        self.ufo_rect.center = (self.x, self.y)           # move the rectangle, and the image with it
        # -------------------------------------------------------------
 

    def draw(self):
        '''
        This method draws a new frame of the game on the screen.
        '''
        self.screen.blit(self.background_image, (0, 0))   # instead of fill: covers the whole window
        # Add drawing code here ----------------------------------
        self.screen.blit(self.small_ufo_image, (40, 30))   # by its top left corner
        self.screen.blit(self.ufo_image, self.ufo_rect)    # by its rectangle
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
| Load an image (once, in `load_and_initialize_resources`) | `img = pygame.image.load("ufo.png")` |
| Its size | `img.get_size()`, `img.get_width()`, `img.get_height()` |
| Scale to an exact size | `pygame.transform.scale(img, (100, 60))` |
| Scale by a factor | `pygame.transform.scale_by(img, 0.5)` |
| Draw by the top left corner | `self.screen.blit(img, (x, y))` |
| Prepare a rectangle | `rect = img.get_rect(center=(x, y))` |
| Draw by the rectangle | `self.screen.blit(img, rect)` |
| Background | scale to `self.window_size`, blit at `(0, 0)` first, instead of `fill` |
