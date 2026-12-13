# שימוש ב-LLM (Gemini)

## למה לקרוא למודל שפה מתוך Python?

עד עכשיו, לדבר עם צ'אטבוט היה אומר לפתוח אתר ולהקליד. אבל אותם מודלי שפה גדולים (LLM) אפשר לקרוא גם **מתוך תוכניות Python שלנו**. הקוד שלנו שולח למודל הודעה, ומקבל בחזרה את התשובה שלו כמחרוזת, שאפשר להדפיס, לשמור או להשתמש בה.

זה פותח הרבה אפשרויות: תוכנית שמסכמת קובץ, בוט עם אישיות משלו, עוזר שמסתכל על תמונה, או עוזר שיכול להריץ פונקציות Python שכתבנו בעצמנו.

כאן נשתמש ב-**Google Gemini**, כי יש לו מסלול חינמי וספריית Python פשוטה. הרעיונות (client, צ'אט, הודעות ותשובות) נראים כמעט אותו דבר גם אצל ספקים אחרים.

## הכנה

**שלב ראשון:** ביקור ב-[aistudio.google.com](https://aistudio.google.com) ויצירת **מפתח API**.

**שלב שני:** יצירת קובץ בשם `.env` ובתוכו משתנה בשם `GEMINI_API_KEY` עם מפתח ה-API:

```
GEMINI_API_KEY=your-key-here
```

> המפתח הוא כמו סיסמה. אל תשתפו אותו ואל תכתבו אותו בתוך הקוד. אם אתם משתמשים ב-Git, הוסיפו את `.env` לקובץ `.gitignore`.

**שלב שלישי:** הוספת הספריות הנחוצות לפרויקט:

```bash
uv add google-genai python-dotenv
```

## הדוגמה הבסיסית ביותר

צ'אט פשוט (עם זיכרון אוטומטי לשיחה):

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

- `load_dotenv()` קורא את קובץ ה-`.env`, כדי שה-client ימצא את `GEMINI_API_KEY`.
- `client.chats.create(...)` פותח צ'אט עם מודל מסוים.
- כל `chat.send_message(...)` זוכר את ההודעות הקודמות באותו צ'אט.

## שימוש בהגדרות מערכת

שימוש בהגדרות בוט בסיסיות שאפשר לצרף לכל בוט בזמן היצירה:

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

## עבודה עם תמונה

מודלי שפה מודרניים הם **מולטימודליים**: הם מבינים תמונות, לא רק טקסט. אפשר לשלוח למודל תמונה יחד עם שאלה, והוא עונה על מה שהוא רואה. זה שימושי כדי לתאר תמונה, לקרוא טקסט או מספרים מצילום מסך, להסביר גרף ששרטטנו, או לבדוק מה יש בתמונה לפני שהתוכנית שלנו עושה איתה משהו.

כדי לשלוח תמונה, פותחים אותה עם הספרייה `PIL` ומעבירים ל-`send_message` **רשימה**: השאלה והתמונה יחד. הקוד הזה ממשיך את ה-`chat` שיצרנו למעלה.

הספרייה `PIL` מגיעה מהחבילה `pillow`, ולכן קודם מוסיפים אותה לפרויקט:

```bash
uv add pillow
```

```python
import PIL.Image
my_image = PIL.Image.open('test_image.png')
response = chat.send_message(["What is in this loaded image?", my_image])
```

## עבודה עם כלים

לבד, מודל שפה יודע רק לכתוב טקסט. הוא לא יכול לבדוק מה השעה, לקרוא את הקבצים שלנו או לשנות משהו בתוכנית שלנו. **כלים** (tools) פותרים את זה. כלי הוא פונקציית Python רגילה שאנחנו נותנים למודל. כשהמודל מחליט שהפונקציה תעזור לענות למשתמש, הוא מבקש לקרוא לה, הפונקציה רצה בתוכנית *שלנו*, והערך שהיא מחזירה חוזר למודל, ורק אז הוא כותב את התשובה.

כך צ'אטבוט הופך לעוזר שבאמת *עושה* דברים: מדליק אור, מחפש משהו במסד נתונים, שומר קובץ, או (בדוגמה למטה) בודק ומשנה את הטמפרטורה בחדר.

כמה דברים חשובים כאן:

- ה-**docstring** של הפונקציה הוא הדרך של המודל לדעת מה הכלי עושה ומתי להשתמש בו, אז כתבו אותו בבירור.
- **רמזי הטיפוס** (כמו `new_temperature: int` ו-`-> str`) אומרים למודל מה הפונקציה מקבלת ומה היא מחזירה.
- מעבירים את הפונקציות ב-`tools=[...]`, והספרייה מריצה אותן בשבילנו אוטומטית.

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
