# The Supervised Learning Process

Every supervised learning project, whatever the data and whatever the model, goes through the same steps. Once you know them, a new problem is not scary anymore: you just walk through the list. Here they are:

1. **Look at the data** file: how is it built, which columns, which units, is there a header?
2. **Read it** into pandas.
3. **Examine it** with `head`, `info` and `describe`.
4. **Clean it**, if needed.
5. **Get the features X** and the **target y**.
6. **Split** it into a train set and a test set.
7. **Select a model** and its **hyperparameters**.
8. **Scale** the features, if needed.
9. **Train** the model.
10. **Use the test set** to get the metrics.

In this item we walk through all 10 steps on one real dataset, with a short piece of code for each step. All the pieces are one program, so put them one after the other in the same file. You need pandas and scikit-learn in your project:

```bash
uv add pandas scikit-learn
```

## The data: penguins

Download `penguins.csv` from the **Files** section of this unit, and put it in the same folder as your Python file. It holds measurements of 344 penguins from 3 islands in Antarctica, collected by Dr. Kristen Gorman and the Palmer Station research team. There are 3 species: **Adelie**, **Chinstrap** and **Gentoo**. Our goal: measure a penguin and let the model tell us its species. That is a **classification** problem.

## 1. Look at the data

Before writing any code, open the file and look at it. A CSV file is plain text, so you can open it in VS Code or any text editor. Here are its first lines:

```
species,island,bill_length_mm,bill_depth_mm,flipper_length_mm,body_mass_g,sex
Adelie,Torgersen,39.1,18.7,181,3750,MALE
Adelie,Torgersen,39.5,17.4,186,3800,FEMALE
Adelie,Torgersen,40.3,18,195,3250,FEMALE
Adelie,Torgersen,,,,,
Adelie,Torgersen,36.7,19.3,193,3450,FEMALE
```

Ask yourself a few questions:

- **Is there a header?** Yes: the first line holds the column names, not data.
- **What separates the values?** Commas. Some files use `;` or tabs instead.
- **Which columns, and what does each one mean?** The species, the island, 4 measurements and the sex.
- **What are the units?** Here they are written in the names: `_mm` is millimeters and `_g` is grams. So the body mass is in the thousands, and the bill depth is around 15 to 20. Remember this for step 8.
- **Anything strange?** The 4th penguin has no measurements at all: just two commas after another. Remember this for step 4.

If you can't find the meaning or the units in the file, look for a description of the data where you got it from. Guessing what a column means is a bad start for any model.

## 2. Read it into pandas

```python
import pandas as pd

penguins = pd.read_csv('penguins.csv')
```

`read_csv` assumes that the first line is a header and that the separator is a comma, which is exactly our file. If your file is different, tell it: `sep=';'` for another separator, and `header=None, names=[...]` for a file without a header line, where you give the column names yourself.

## 3. Examine it

Three commands give you a good first picture of any table. **head** shows the first rows:

```python
print(penguins.head())
```

```
  species     island  bill_length_mm  bill_depth_mm  flipper_length_mm  body_mass_g     sex
0  Adelie  Torgersen            39.1           18.7              181.0       3750.0    MALE
1  Adelie  Torgersen            39.5           17.4              186.0       3800.0  FEMALE
2  Adelie  Torgersen            40.3           18.0              195.0       3250.0  FEMALE
3  Adelie  Torgersen             NaN            NaN                NaN          NaN     NaN
4  Adelie  Torgersen            36.7           19.3              193.0       3450.0  FEMALE
```

The empty values became `NaN`, which is how pandas marks a missing value. (If the window is narrow, pandas hides the middle columns with `...`.)

**info** shows every column, how many values it really has, and its type:

```python
penguins.info()
```

```
<class 'pandas.DataFrame'>
RangeIndex: 344 entries, 0 to 343
Data columns (total 7 columns):
 #   Column             Non-Null Count  Dtype  
---  ------             --------------  -----  
 0   species            344 non-null    str    
 1   island             344 non-null    str    
 2   bill_length_mm     342 non-null    float64
 3   bill_depth_mm      342 non-null    float64
 4   flipper_length_mm  342 non-null    float64
 5   body_mass_g        342 non-null    float64
 6   sex                333 non-null    str    
dtypes: float64(4), str(3)
memory usage: 18.9 KB
```

There are 344 penguins, but only 342 have measurements and only 333 have a sex. The 4 measurements are numbers (`float64`), and species, island and sex are text (`str`).

**describe** gives the statistics of every number column:

```python
print(penguins.describe().round(1))
```

```
       bill_length_mm  bill_depth_mm  flipper_length_mm  body_mass_g
count           342.0          342.0              342.0        342.0
mean             43.9           17.2              200.9       4201.8
std               5.5            2.0               14.1        802.0
min              32.1           13.1              172.0       2700.0
25%              39.2           15.6              190.0       3550.0
50%              44.4           17.3              197.0       4050.0
75%              48.5           18.7              213.0       4750.0
max              59.6           21.5              231.0       6300.0
```

Look at the min and max of every column: do they make sense? A penguin of -5 grams or 60,000 grams would mean a mistake in the data. Here everything looks reasonable. But see how different the columns are: the body mass is in the thousands, and the bill depth is between 13 and 22.

## 4. Clean it

Let's see exactly which rows have missing measurements:

```python
print(penguins[penguins['bill_length_mm'].isna()])
```

```
    species     island  bill_length_mm  bill_depth_mm  flipper_length_mm  body_mass_g  sex
3    Adelie  Torgersen             NaN            NaN                NaN          NaN  NaN
339  Gentoo     Biscoe             NaN            NaN                NaN          NaN  NaN
```

Two penguins have no measurements at all, so there is nothing to learn from them, and we drop them. We won't use the sex column, so its missing values don't bother us, and we only drop rows that miss one of the columns we need:

```python
features = ['bill_length_mm', 'bill_depth_mm', 'flipper_length_mm', 'body_mass_g']
penguins = penguins.dropna(subset=features)

print(len(penguins), "penguins left")
```

```
342 penguins left
```

Cleaning can mean more than this: fixing typos in text ("Male" and "MALE"), removing duplicated rows, fixing impossible values, or filling in missing values instead of dropping the rows. Every dataset needs its own cleaning, and steps 1 and 3 tell you what it needs.

## 5. Get the features X and the target y

**X** is the table of features the model learns from, and **y** is the column of answers:

```python
X = penguins[features]
y = penguins['species']

print(X.shape, y.shape)
print(y.value_counts())
```

```
(342, 4) (342,)
species
Adelie       151
Gentoo       123
Chinstrap     68
Name: count, dtype: int64
```

342 penguins, 4 features each. `value_counts` shows how many penguins there are of each species. The species are not balanced: there are more than twice as many Adelie as Chinstrap. Good to know when we read the metrics.

We left out the island, which is text and would have to be turned into numbers first, and the sex. Choosing which columns go into X is part of your job, and the target must never be one of them.

## 6. Split

We hide a quarter of the penguins as a test set. The model will not see them until the very end:

```python
from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, stratify=y, random_state=42)

print(len(X_train), "to train on,", len(X_test), "to test on")
```

```
256 to train on, 86 to test on
```

`stratify=y` keeps the same mix of species in both parts, which matters when the classes are not balanced, and `random_state=42` makes the shuffle the same in every run, so you get the same numbers as here. Why we split at all is explained in the scikit-learn item.

## 7. Select a model and its hyperparameters

Which model fits the problem? We need a **classifier**, because the answer is a category, and we have a small table of numbers. A simple model is a good start, so we take **k-nearest neighbors** (explained in detail in the next item), and choose its hyperparameter: look at the 5 nearest neighbors.

```python
from sklearn.neighbors import KNeighborsClassifier

model = KNeighborsClassifier(n_neighbors=5)
```

In scikit-learn every model is used the same way, so trying another model later means changing only this line, for example to `DecisionTreeClassifier(max_depth=3)` from `sklearn.tree`. To compare settings fairly, without peeking at the test set, use cross-validation, as in the KNN item.

## 8. Scale, if needed

Some models measure **distances** between samples, like KNN, or are sensitive to the size of the numbers. For them, a column in the thousands (body mass) drowns out a column around 17 (bill depth). So we bring all the columns to the same scale. Other models, like decision trees, look at one column at a time and don't need this step. When in doubt, scaling rarely hurts.

```python
from sklearn.preprocessing import StandardScaler

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)
```

The scaler **learns** the average and spread of every column only from the train set (`fit_transform`), and then uses what it learned on the test set too (`transform` only). Never fit anything on the test set: it is the exam, and nothing about it may leak into the training.

## 9. Train

```python
model.fit(X_train_scaled, y_train)
```

One line. The model gets the train features and their answers and learns from them.

## 10. Use the test set to get the metrics

Now the exam: the model predicts the species of the test penguins, without seeing the answers, and we compare its predictions to the real species:

```python
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report

y_pred = model.predict(X_test_scaled)

print("Accuracy:", round(accuracy_score(y_test, y_pred), 3))
print(confusion_matrix(y_test, y_pred))
print(classification_report(y_test, y_pred))
```

```
Accuracy: 1.0
[[38  0  0]
 [ 0 17  0]
 [ 0  0 31]]
              precision    recall  f1-score   support

      Adelie       1.00      1.00      1.00        38
   Chinstrap       1.00      1.00      1.00        17
      Gentoo       1.00      1.00      1.00        31

    accuracy                           1.00        86
   macro avg       1.00      1.00      1.00        86
weighted avg       1.00      1.00      1.00        86
```

All 86 test penguins were classified correctly! In the confusion matrix every number is on the diagonal: no Adelie was called a Chinstrap, and so on. Penguin species are easy to tell apart from these 4 measurements. On most real data you will not get a perfect score, and you should be a bit suspicious when you do. What accuracy, precision, recall and F1 mean, and how to read the confusion matrix, is explained in "How Good Is My Model? - Classification". If your target is a number and not a category, you are doing regression, and the metrics are in "How Good Is My Model? - Regression".

### Was step 8 worth it?

Let's skip the scaling and train the same model on the raw numbers:

```python
raw_model = KNeighborsClassifier(n_neighbors=5)
raw_model.fit(X_train, y_train)
print("Accuracy without scaling:", round(accuracy_score(y_test, raw_model.predict(X_test)), 3))
```

```
Accuracy without scaling: 0.791
```

From 100% down to 79%. Without scaling, the distances are almost only the body mass, and KNN practically ignores the bills and the flippers. One line of preparation made a big difference.

## And then: use it

The whole point of the model is to answer about new penguins. A new penguin goes through the same preparation as the training data, with the same scaler, and then to the model:

```python
new_penguins = pd.DataFrame([[50.0, 15.5, 220, 5300],
                             [48.0, 18.5, 195, 3700]], columns=features)

print(model.predict(scaler.transform(new_penguins)))
```

```
['Gentoo' 'Chinstrap']
```

## Summary

- Look at the file before you code: header, separator, columns, **units**, and anything strange.
- Read it with `pd.read_csv`, and examine it with `head`, `info` (types and missing values) and `describe` (ranges that make sense?).
- Clean what needs cleaning, for example with `dropna`.
- **X** is the table of features, **y** is the column of answers.
- **Split** with `train_test_split` before any learning, and keep the test set for the end.
- Pick a model and its hyperparameters. Changing the model is one line.
- **Scale** for models that use distances: `fit_transform` on the train set, only `transform` on the test set and on new data.
- `fit` on the train set, `predict` on the test set, and judge with `accuracy_score`, `confusion_matrix` and `classification_report`.
