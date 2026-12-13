# Using an LLM (Gemini)

## Why call an LLM from Python?

Until now, talking to a chatbot meant opening a website and typing. But the same large language models (LLMs) can also be called **from our own Python programs**. Our code sends the model a message, and gets its answer back as a string that we can print, save or use.

This opens a lot of doors: a program that summarises a file, a bot with its own personality, a helper that looks at a picture, or an assistant that can run our own Python functions.

Here we use **Google Gemini**, because it has a free tier and a simple Python library. The ideas (a client, a chat, messages and responses) look almost the same with other providers.

## Setup

**Step 1:** Go to [aistudio.google.com](https://aistudio.google.com) and create an **API key**.

**Step 2:** In your project folder, create a file named `.env`, and put in it a variable named `GEMINI_API_KEY` with your API key:

```
GEMINI_API_KEY=your-key-here
```

> The key is like a password. Never share it and never put it inside your code. If you use Git, add `.env` to your `.gitignore`.

**Step 3:** Add the libraries we need to the project:

```bash
uv add google-genai python-dotenv
```

## The most basic example

A simple chat, with automatic memory of the conversation:

```python
from dotenv import load_dotenv
from google import genai

load_dotenv()
client = genai.Client()
chat = client.chats.create(model="gemini-3.5-flash-lite")
response = chat.send_message("Hello, how are you?")
print(response.text)
```

```
>> Hi, I'm great! How can I help you today?
```

- `load_dotenv()` reads the `.env` file, so the client can find `GEMINI_API_KEY`.
- `client.chats.create(...)` opens a chat with a specific model.
- Every `chat.send_message(...)` remembers the earlier messages in the same chat.

## Using a system instruction

Basic bot settings, which let us give the bot a character when we create it:

```python
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()
client = genai.Client()
config = types.GenerateContentConfig(
        system_instruction="You are a helpful assistant that translates English to French.")
chat = client.chats.create(
        model="gemini-3.5-flash-lite",
        config=config)

response = chat.send_message("Hello, how are you?")
print(response.text)
```

```
>> Ciao, come stai?
```

## Working with an image

Modern LLMs are **multimodal**: they understand pictures, not only text. We can send the model an image together with a question, and it answers about what it sees. This is helpful for describing a photo, reading text or numbers from a screenshot, explaining a graph we plotted, or checking what is in an image before our program does something with it.

To send an image, we open it with the `PIL` library and pass a **list** to `send_message`: the question and the image together. This continues the `chat` we created above.

`PIL` comes from the `pillow` package, so add it to the project first:

```bash
uv add pillow
```

```python
import PIL.Image
my_image = PIL.Image.open('test_image.png')
response = chat.send_message(["What is in this loaded image?", my_image])
```

## Working with tools

On its own, an LLM can only write text. It can't check the time, read our files or change anything in our program. **Tools** solve this. A tool is a regular Python function that we hand to the model. When the model decides the function would help answer the user, it asks to call it, the function runs in *our* program, and its return value goes back to the model, which then writes its answer.

This is how a chatbot becomes an assistant that actually *does* things: turns on a light, looks something up in a database, saves a file, or (in the example below) checks and changes the room temperature.

A few things matter here:

- The **docstring** of the function is how the model knows what the tool does and when to use it, so write it clearly.
- The **type hints** (like `new_temperature: int` and `-> str`) tell the model what the function receives and returns.
- We pass the functions in `tools=[...]`, and the library runs them for us automatically.

```python
temperature = 20
def change_temperature(new_temperature: int) -> str:
    ''' This tool changes the temperature in the room. Use this tool when the user wants to adjust the room temperature.
    
    Args:
        new_temperature (int): The desired new temperature for the room.

    Returns:
        str: A message indicating the new temperature.
    '''
    global temperature
    temperature = new_temperature
    print('change_temperature called with new_temperature:', new_temperature)
    return f"The temperature is now set to {temperature} degrees." # this goes to the LLM

def check_temperature() -> str:
    ''' This tool checks the current temperature in the room.

    Returns:
        str: A message indicating the current temperature.
    '''
    print('check_temperature called, current temperature:', temperature)
    return f"The current temperature is {temperature} degrees." # this goes to the LLM

config = types.GenerateContentConfig(
    system_instruction="You are a helpful assistant",
    tools = [change_temperature, check_temperature]
)

chat = client.chats.create(
        model="gemini-3.5-flash-lite",
        config=config)
response = chat.send_message("Hi, I'm a bit cold")
print(response.text)
```
