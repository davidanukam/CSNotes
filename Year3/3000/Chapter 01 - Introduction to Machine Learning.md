# Chapter 01 - Introduction to Machine Learning

This lecture does two jobs. The first half maps the field: what the words mean, and how a project actually runs. The second half builds one model, completely, on five real days of electricity demand.

> [!IMPORTANT]
> If you remember one part, remember the workflow. Every model in this course drops into the same seven stages, and the two places marks usually go are how the data was split, and what the reported number is allowed to be.

## Tools

| Tool | What it is for | Where you meet it |
| --- | --- | --- |
| Python | The language everything else is written in | Every lab |
| Jupyter | A notebook: code, output and prose in one file | Lab submissions |
| NumPy | Arrays and the arithmetic on them | Behind every model |
| pandas | Tables, joins, missing values | Loading and cleaning |
| Matplotlib | Plots you can put in a report | Exploratory analysis |
| scikit-learn | The classical models, one interface | Most of this course |
| SciPy | Optimization, linear algebra, statistics | Under the models |
| seaborn | Statistical plots, in one line each | Exploratory analysis |
| PyTorch | Networks you define and train yourself | The deep learning weeks |
| TensorFlow | The same job, a different ecosystem | Named so you recognize it |

Anaconda installs the whole list. Lab 1 adds the habit that matters: one environment per project, so one project's package versions cannot break another's.

## The landscape

**Artificial intelligence**, **machine learning** and **deep learning** get used as if they meant the same thing. They nest.

1. **Artificial intelligence** is the effort to automate intellectual tasks normally performed by people. A chess engine that searches moves, or a tax program that runs rules an expert wrote by hand, is AI with no learning at all.
2. **Machine learning** is a program that finds the rules itself, from data, instead of being given them.
3. **Deep learning** is machine learning that builds its representation in successive layers. "Deep" counts layers, not insight. The literature also calls it layered or hierarchical representation learning: the model learns what to measure as well as what to conclude.

Machine learning waited because the mathematics was ready decades before the data and the hardware were. Most of the mathematics was published before 1980. What arrived later was enough stored data to fit a model, and machines fast enough to fit it. A technique does not become useful the moment it is correct.

### Why not just read the data

The running fraud example is 284,807 card transactions from two days. 492 of them are fraudulent: 0.172%, one row in 579.

| Approach | What you read | Time | Frauds found |
| --- | --- | --- | --- |
| Read all of it | 284,807 rows | 79 hours at one row a second | 492, if you never miss |
| A random sample | 492 rows | 8 minutes | about 0.8 |
| The biggest amounts | 492 rows | 8 minutes | 0 |
| What a model flags | 492 rows | 8 minutes | 368 |

Reading all of it is ten working days, and a pattern is a comparison between rows, so you would still be holding thousands of them in your head. A sample turns up fraud at the rate fraud occurs, so a bigger file does not help. "Flag the biggest amounts" is the rule every room proposes, and it is backwards: fraudulent amounts have a median of \$9.25 against \$22.00 for the rest, so the rule finds none. The model is shown rows already marked fraudulent or not, and it works out what separates them using all 30 columns at once.

### What every machine learning problem needs

Three ingredients. If any one is missing, no algorithm rescues you.

1. **Input data.** Something measurable about each case, in a form a program can read.
2. **Expected output.** The right answer for each of those cases, from someone or something you trust.
3. **A measure of wrong.** A number saying how far the answer is from that right answer, and that can be made smaller.

Speech recognition: a few thousand numbers describing one slice of sound, what a human typist heard, and how many characters the transcript got wrong.

Tomorrow's power demand, the example this lecture builds: the outside temperature in °C, the power actually drawn in MWh, and how far the prediction landed from the real demand.

The third one is the one people forget. Without a measure of wrong, the program has no way to prefer one answer over another, so it cannot get better at anything. Choosing that measure is a modeling decision.

### What a dataset actually is

A dataset is a table.

| | temp_c | weekday | holiday | demand_mwh |
| --- | --- | --- | --- | --- |
| 1 | −24.2 | Tue | no | 18,128 |
| 2 | −10.9 | Fri | no | 19,437 |
| 3 | −5.0 | Sun | no | 14,070 |
| 4 | 0.0 | Mon | yes | 13,955 |
| 5 | 3.0 | Wed | no | 14,974 |
| 6 | −8.0 | Thu | no | ? |

Here $n = 5$ rows to learn from, and $p = 3$ features. Row 6 is what deployment looks like: the features are there, the label is not.

- A **feature** column is also called an attribute, predictor, covariate, independent variable, or input.
- A **label** column is also called the target, response, outcome, dependent variable, or ground truth.
- A **row** is also called an instance, observation, example, sample, or record.

Nobody agrees on these words. Read whichever one an author uses as a column of the table and the confusion mostly goes away.

### A model is a mapping with numbers inside it

A model is a rule that turns one row of features into one answer. Inside it sits a fixed set of numbers, the **parameters** $\theta$. Fitting means searching for the setting of those numbers that makes the answers good.

| Shape you choose | Numbers inside | Count |
| --- | --- | --- |
| A straight line | one weight per feature, plus an offset | 2 |
| A decision tree of depth 3 | 7 thresholds and 8 answers | 15 |
| A small neural network | 30 inputs, 16 units in the middle, 1 output | 513 |
| A large language model | the same shape, at a size nobody can picture | 175 billion |

You choose the shape. The fitting chooses the numbers. Deciding to use a line rather than a tree is your judgment. What the line's two numbers turn out to be is not up to you.

## The three learning paradigms

### Supervised learning

Every training row arrives as a pair: the features $x$, and the answer $y$ that a person or a process already established. That filled-in column is the supervision. The model's job is to produce $y$ for a row where it is blank.

- **Regression.** The answer is a number, such as demand of 18,128 MWh. An error is a distance, and a small miss is nearly right.
- **Classification.** The answer is one of a fixed set of groups, such as dog or cat. An error is a mistake. There is no "nearly".

This lecture is regression. Classification arrives in Chapter 4.

### Unsupervised learning

The answer column is not blank for one row. It is gone. The question changes from "predict this" to "what is already in here?"

**Clustering** puts similar rows in the same group. Ask for three groups and you get three, whether or not three exist. Nothing in the output tells a real grouping from a forced one, which is why there is no accuracy number: a domain expert has to judge whether the groups mean anything.

**Dimensionality reduction** describes each row with fewer numbers. It is not the same as transforming a column. A log can make a skewed feature look more normal and the table keeps every column. Reduction changes how many columns there are.

### Reinforcement learning

There is no file and no answer column. There is a world you can act in, and every action comes back with a number saying how that went. The training data is experience, and you make it yourself: act, get paid or charged, write down what it was worth.

This course does not teach reinforcement learning. It is here so you can recognize one and rule it out. A project that needs a live environment to act in will not fit in a term.

![ReinforcementLearningGrid](assets/ReinforcementLearningGrid.png)

The agent only records what happened after it moved. Each row is a state, an action, and a reward, and the +20 at the exit is what the earlier steps were aiming at.

## From data to a result you trust

### Should this be machine learning at all?

Ask these in order. A "no" means the right move is the one on the right, not a model.

1. **Is there a pattern to find?** Would an expert, given enough time and exactly this data, do better than chance? If the outcome is genuinely random, stop.
2. **Does the rule have to be discovered?** A leap year, a tax bracket, a valid postal code: these are known rules. Write the rule. A rule you can read beats a model you have to maintain.
3. **Do you have the answers, not just the data?** If not, get the data first. Labeling is usually the expensive part of a project, not the modeling.

### The workflow

Seven stages, in three phases. Only the middle phase is allowed to repeat.

**Set up, once**

1. **Frame** the question, and say what number would count as good enough, before you touch the data.
2. **Gather** and explore.
3. **Split** three ways.

**Build, and this is the part you may repeat**

4. **Choose** a model.
5. **Train** and tune. A validation score may send you back, as often as you like.

**Commit, and there is no going back**

6. **Test** once. A test score may not send you back.
7. **Deploy** and watch.

The moment a test score changes what you do next, it stops being an estimate of performance on unseen data and becomes another validation score. There is no way to undo that except to find more data.

### Why three sets, and not two

Every time a set influences a decision, it spends some of its independence. A common starting point is 60 / 20 / 20.

| Set | How often you look | What it is for |
| --- | --- | --- |
| Training | Constantly | The model reads it. This is what the parameters are fitted to. |
| Validation | Often | Judges choices you make: which model, which settings, when to stop. |
| Test | Once | The number you report. Every extra look makes it a little less honest. |

Split before you look. Standardizing on the mean of all the rows, dropping outliers you spotted across the whole file, or choosing features from a correlation table computed on everything: all of these put test information into the model, and none of them looks like cheating while you are doing it.

### Splitting in code

On 442 rows, a 60 / 20 / 20 split is 264 train, 89 validation, 89 test.

```python
from sklearn.datasets import load_diabetes
from sklearn.model_selection import train_test_split

X, y = load_diabetes(return_X_y=True)  # 442 rows

# Cut 1: put the test set away. Nothing below this line may look at it.
X_rest, X_test, y_rest, y_test = train_test_split(
    X, y, test_size=0.20, random_state=0)

# Cut 2: split what is LEFT, not the whole file.
# 0.25 of the remaining 80% is 20% of the original.
# Ask for 0.20 twice and you get 64 / 16 / 20 instead.
X_train, X_val, y_train, y_val = train_test_split(
    X_rest, y_rest, test_size=0.25, random_state=0)
```

`random_state` is the seed. `train_test_split` shuffles before it cuts, and a pseudo-random generator is a fixed sequence that starts at the seed. Same seed, same shuffle, same split. Leave it out and it defaults to `None`, which takes a fresh seed, so every run differs. Nothing is special about 0 or 42.

When one class is rare, a plain shuffle makes no promise about how evenly it deals that class. On 400 rows with 8% positives, a 20% test set has only about six positive rows to begin with, and a plain shuffle can land anywhere from 3.8% to 12.5%. Pass `stratify=y` so the rare class keeps the same share in train and test.

## Linear regression, your first model

A utility wants tomorrow's electricity demand. Five records are the whole of the rest of this lecture.

$$
\hat{y} = f(x) = \theta_0 + \theta_1 x
$$

The predicted demand is a starting value, plus so much per degree.

| Symbol | Name | In this example |
| --- | --- | --- |
| $x$ | the feature, also a covariate or predictor | temperature in °C |
| $y$ | the label, or response | power demand in MWh |
| $\hat{y}$ | the prediction. The hat means estimated, never observed | what the line says |
| $\theta_0$ | the intercept | demand at 0 °C |
| $\theta_1$ | the slope | MWh per degree |

| Day | Temp °C | Demand MWh |
| --- | --- | --- |
| 1 | −24.2 | 18,128 |
| 2 | −10.9 | 19,437 |
| 3 | −5.0 | 14,070 |
| 4 | 0.0 | 13,955 |
| 5 | 3.0 | 14,974 |

Demand is highest in the cold and falls as it warms, mostly. The reading at −10.9 °C is the highest of all five, which is the wrong way round, so no straight line passes through all five points. That is what the method assumes: a line, plus something it cannot explain.

![TemperatureAndDemand](assets/TemperatureAndDemand.png)

The five points fall as temperature rises, except the reading at −10.9 °C. A straight line can follow the trend. It cannot pass through every point.

### Residual sum of squares

Two numbers to choose. The **residual** on one row is what happened, minus what the line said. Square each residual, add them up, and that total is the **residual sum of squares**, RSS. It is the number that decides which line wins.

Raw residuals cancel: $+2{,}000$ and $-2{,}000$ would report a perfect fit, so squaring removes the sign. A candidate $\hat{y} = 16{,}000 - 100x$ scores an RSS of 16.21 million on these five days, 35% above the lowest possible. The line to beat is the flat one at the mean, and even the winner leaves about 12 million, so the best straight line is not a perfect description of the world.

### Reading the two numbers

The least-squares fit is

$$
\hat{y} = 14{,}860 - 168.85\, x
$$

At −15 °C:

$$
\hat{y} = 14{,}860 - 168.85 \times (-15.0) = 17{,}393 \text{ MWh}
$$

One degree warmer changes the prediction by exactly $\theta_1 = -168.85$ MWh, wherever you are on the line. Read the slope as a sentence: one degree warmer, about 169 megawatt hours less.

$\theta_0$ is a prediction, not a baseline. It is where the line crosses 0 °C, and it means something here only because zero sits inside the range of the data.

Press the units over to °F and both coefficients change. The prediction does not.

### The least-squares line, in code

The closed form needs no search:

$$
\theta_1 = \frac{\sum_j (x^{(j)} - \bar{x})(y^{(j)} - \bar{y})}{\sum_j (x^{(j)} - \bar{x})^2}, \qquad \theta_0 = \bar{y} - \theta_1 \bar{x}
$$

$\theta_1$ is the covariance of $x$ and $y$, over the variance of $x$.

```python
import numpy as np
from sklearn.linear_model import LinearRegression

x = np.array([-24.2, -10.9, -5.0, 0.0, 3.0])
y = np.array([18128, 19437, 14070, 13955, 14974], dtype=float)

dx, dy = x - x.mean(), y - y.mean()
theta1 = (dx * dy).sum() / (dx ** 2).sum()
theta0 = y.mean() - theta1 * x.mean()

fit = LinearRegression().fit(x.reshape(-1, 1), y)
# sklearn wants X as rows-by-features, so reshape stands x up as a column
```

Both routes agree to every printed digit. Change the second demand from 19,437 to 15,400 and one row out of five moves the whole model. That is what a small dataset means.

## Finding the best line

### The cost is a surface

RSS, built one piece at a time:

1. The miss on one row: $y^{(j)} - \hat{y}^{(j)}$
2. Square it. A miss of −600 is as bad as +600.
3. Put the line in place of the prediction, so the weights are visible inside the miss.
4. Add it up over every row.

$$
\mathrm{RSS}(\theta_0, \theta_1) = \sum_{j=1}^{n} \left(y^{(j)} - (\theta_0 + \theta_1 x^{(j)})\right)^2
$$

Once the file is loaded, only $\theta_0$ and $\theta_1$ can move, so RSS is a function of two numbers and its graph is a surface. Each point on the floor is one candidate line. The height is the RSS that line scores. The best line is the bottom.

### Convex, concave, neither

Join any two points on the curve with a straight line.

- **Convex.** Every such line lies above the curve. One stationary point, and it is a minimum.
- **Concave.** Every line lies below the curve. One stationary point, and it is a maximum.
- **Neither.** Above for one pair, below for another. Several stationary points, and solving does not say which one you found.

The usable test is the second derivative: $f''(x) \ge 0$ everywhere means convex. The RSS of a linear model is convex, so today's search cannot get stuck. A neural network's cost is the third case in millions of dimensions.

![ConvexConcaveNeither](assets/ConvexConcaveNeither.png)

On the convex curve every chord lies above the curve, so its one stationary point is a minimum. The third curve has chords above it and below it, so finding a flat slope does not say which valley you landed in.

### Set each slope to zero

The bottom of the bowl is the one place where the slope is zero. With two coefficients there are two slopes, each taken with the other held still.

$$
\frac{\partial \mathrm{RSS}}{\partial \theta_0} = -2 \sum_{j=1}^{5} \left(y^{(j)} - \theta_0 - \theta_1 x^{(j)}\right)
$$

$$
\frac{\partial \mathrm{RSS}}{\partial \theta_1} = -2 \sum_{j=1}^{5} x^{(j)} \left(y^{(j)} - \theta_0 - \theta_1 x^{(j)}\right)
$$

Set both to zero and tidy up. The five rows give two normal equations:

$$
80{,}564 = 5\theta_0 + (-37.1)\theta_1
$$

$$
-675{,}988.9 = (-37.1)\theta_0 + 738.45\theta_1
$$

Every symbol except the two unknowns is a number from the table: $\sum y = 80{,}564$, $\sum x = -37.1$, $\sum x^2 = 738.45$, $\sum xy = -675{,}988.9$.

Solving them:

$$
\bar{x} = -7.42, \qquad \bar{y} = 16{,}112.8
$$

$$
\theta_1 = -168.85, \qquad \theta_0 = 14{,}859.96
$$

$$
\hat{y} = 14{,}859.96 - 168.85\, x, \qquad \mathrm{RSS} = 12{,}032{,}906
$$

Check it is a bottom. The second derivatives are $\partial^2 \mathrm{RSS} / \partial \theta_0^2 = 10$ and $\partial^2 \mathrm{RSS} / \partial \theta_1^2 = 1{,}476.90$, both positive, and the mixed term is not large enough to make a diagonal cut curve down:

$$
10 \times 1{,}476.90 - (-74.2)^2 = 9{,}263.4 > 0
$$

None of those numbers contains $\theta_0$ or $\theta_1$, so the bowl curves up wherever you stand.

### Three reasons the exact solution runs out

Setting the derivative to zero worked here because every step it needed was available. In general one of three things fails.

1. **No formula.** Logistic regression and a neural network give equations that algebra cannot isolate.
2. **No ranking.** Several points can have slope zero, and solving returns all of them without saying which is lowest.
3. **No time.** With many features the exact solution is a matrix inverse, whose cost grows with the cube of the number of features.

Route 1, solve it exactly, is what `LinearRegression` does, and after linear regression almost nothing else qualifies. Route 2 is to walk downhill.

### Gradient descent

$$
\theta^{(t+1)} \leftarrow \theta^{(t)} - \alpha \frac{dh}{d\theta}
$$

$\alpha$ is the **learning rate**. You choose it. The minus sign is the whole idea: subtracting moves against the slope.

On the plain bowl $h(\theta) = (\theta - 5)^2$, the derivative is $2(\theta - 5)$. Start at $\theta = 0$ with $\alpha = 0.2$:

| Step | $\theta$ | Slope | Move | Next $\theta$ |
| --- | --- | --- | --- | --- |
| 0 | 0.00 | −10.00 | −2.00 | 2.00 |
| 1 | 2.00 | −6.00 | −1.20 | 3.20 |
| 2 | 3.20 | −3.60 | −0.72 | 3.92 |
| 3 | 3.92 | −2.16 | −0.43 | 4.35 |
| 12 | 4.99 | −0.02 | ≈ 0 | 4.99 |

Each move is 0.6 of the one before it. Nobody scheduled that: the slope shrinks as the bottom approaches, so the same $\alpha$ buys a smaller step.

On this bowl, each step multiplies the distance to $\theta^* = 5$ by $|1 - 2\alpha|$. Below 1 the distance shrinks. Above 1 it grows, and no number of steps will save it. $\alpha = 0.50$ lands in a single step. $\alpha = 0.98$ converges but staggers from side to side. $\alpha = 1.02$ walks away.

With several parameters there is no single slope. The **gradient** is one slope per weight, stacked, and it points in the direction of steepest increase. Descent moves the other way.

### On the lecture's own data

Temperature is in tens and demand is in tens of thousands, so no single learning rate suits both directions. Standardize first, descend, and convert back.

| $\alpha$ | After 400 steps | Verdict |
| --- | --- | --- |
| 0.001 | $\theta_1 = -55.69$, still 67% short | far too small |
| 0.05 | $\theta_1 = -168.85$ | arrives |
| 0.30 | $\theta_1 = -168.85$, in fewer steps | arrives |
| 2.10 | no answer, the error grows without bound | runs away |

Both working rates land on the closed-form answer. Too small, and training is still running when the deadline arrives. Too large, and the cost rises or becomes `nan`.

### A real dataset, start to finish

442 patients, ten measurements each, and how far the disease progressed a year later. Rank every column by how tightly it tracks the target. `bmi` wins, at correlation 0.586.

On a 20% test split with `random_state=0`:

- $\theta_0 = 152.3$, the prediction at average body mass
- $\theta_1 = 981.7$: one unit more of bmi adds about 982 points of progression
- $R^2 = 0.376$ on the rows it was fitted to, and $0.191$ on the 89 it was not

Two parameters cannot memorize 353 rows, so the gap is a small test set, not a model that memorized the training rows. The score you report is the second one.

![SameFitThreePictures](assets/SameFitThreePictures.png)

`bmi` wins the ranking at 0.59. The line is drawn through rows it was not fitted to, and predicted against actual the cloud is wide: $R^2$ is 0.191. Both the fit and that held-out score belong in the report.

## Take these away

1. A fitted line $\hat{y} = 14{,}860 - 168.85x$ predicts demand at −15 °C as $17{,}393$ MWh.
2. For points $(1, 4)$ and $(3, 10)$ and the line $\hat{y} = 1 + 3x$, the residuals are $4 - 4 = 0$ and $10 - 10 = 0$, so the RSS is 0. Change nothing else and the arithmetic stays this short: write the prediction, subtract, square, add.
3. For $g(\theta) = (\theta - 3)^2 + 2$, the derivative is $2(\theta - 3)$. Set it to zero and $\theta = 3$. From $\theta = 0$ with $\alpha = 0.25$, the slope is $2(0 - 3) = -6$, so the step is $\theta \leftarrow 0 - 0.25 \times (-6) = 1.5$.
4. A 60 / 20 / 20 split of 1,000 rows needs `test_size=0.20` first, then `test_size=0.25` on what remains.

See [the linear regression notebook](examples/LinearRegression/linear_regression.ipynb) for a short coded fit of the same kind of line.
