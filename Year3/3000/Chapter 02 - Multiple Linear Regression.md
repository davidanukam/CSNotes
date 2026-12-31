# Chapter 02 - Multiple Linear Regression

Chapter 1 fitted a straight line to five days of electricity demand and scored $R^2 = 0.52$ on the rows it was fitted to. Three limits of that result are what this lecture takes in order.

1. **One feature.** Demand depends on more than temperature. Add another column and $\theta_1$ changes its meaning.
2. **The loss was never questioned.** Squared error was minimized because that is the usual choice. The loss decides the fitted model, and how much one wild point can drag it.
3. **The score was on the training rows.** A number computed on the data used for fitting does not say how the model does on a new day.

On those five days the flat line at the mean misses by a total sum of squares of $25{,}237{,}335$. The fitted line still misses by $12{,}032{,}906$, so it explains 52% of the variation about the mean and leaves 48%.

## From one feature to many

### Notation

The design matrix is $X$, with **one row per example** and a leading column of ones. Chapter 1 used $n$ for the number of rows and $p$ for the number of features. This lecture switches to $m$ rows and $n$ features, which is the convention from here on. The normal equation is

$$
\theta = (X^{\top} X)^{-1} X^{\top} y
$$

| Symbol | What it is |
| --- | --- |
| $m$ | number of rows. Here $m = 5$ |
| $n$ | number of features. Here $n = 2$: temperature, and business day |
| $x^{(i)}$ | one row, written as a column |
| $\theta$ | the weights, one per column plus the intercept |
| $x^{\top}\theta$ | multiply corresponding entries and sum |
| $y^{(i)}$ | the observed target of row $i$ |
| $\hat{y}^{(i)}$ | the prediction. A hat means an estimate |
| $X$ | every row stacked, each with a leading 1 |

$x^{(3)}$ is the entire third row. $x_2$ is the entire second feature column. $x_2^{(3)}$ is the second feature of the third row. None of these indices is an exponent.

### The five days, with a second column

Same five days as Chapter 1. The new column is whether the day was a business day. The predicted column still uses temperature alone, $\hat{y} = 14{,}860 - 168.85 \times \mathrm{temp}$.

| Day | Temp °C | Business day | Demand | Predicted | Miss |
| --- | --- | --- | --- | --- | --- |
| 1 | −24.2 | yes | 18,128 | 18,946 | −818 |
| 2 | −10.9 | yes | 19,437 | 16,700 | +2,737 |
| 3 | −5.0 | no | 14,070 | 15,704 | −1,634 |
| 4 | 0.0 | no | 13,955 | 14,860 | −905 |
| 5 | 3.0 | yes | 14,974 | 14,353 | +621 |

A yes/no column is stored as 1 and 0. Day 2 is where temperature alone fails: a mild day, the highest demand, and the line is 2,737 MWh low. The two coldest days are both business days. Five rows, and that is an accident, but a model with only temperature cannot tell "cold" apart from "people are at work".

### A prediction is a running total

Start from the intercept, then let each feature shift it. The picture in the slides uses a **guess**, $\theta = (14{,}000,\ -150,\ 2{,}000)$, not the Chapter 1 fit.

Day 2, with that guess:

- Start: $\theta_0 = 14{,}000$
- Temperature: $(-10.9) \times (-150) = +1{,}635$
- Business day: $1 \times 2{,}000 = +2{,}000$
- Prediction: $14{,}000 + 1{,}635 + 2{,}000 = 17{,}635$

Actual demand was 19,437, so this guess is short by 1,802.

$$
\hat{y} = \theta_0 + \sum_{j=1}^{n} \theta_j x_j
$$

### A coefficient belongs to the model it was fitted in

| Model | $\theta_1$ (MWh per °C) | What changed |
| --- | --- | --- |
| Temperature only | −168.85 | One line for both kinds of day. To reach the cold business days it has to tilt steeply. |
| Temperature + business day | −114.41 | One line per kind of day. The gap between them is $\theta_2 = 2{,}562$. |

About a third of the temperature slope was never temperature. It was the business days hiding inside the cold ones. Read every weight as the difference this feature makes, **holding the others fixed**. Expect it to move when you add or drop a column.

### One row as a dot product

Put a 1 in front so the intercept has something to multiply. Day 2, still with the guess:

$$
\begin{aligned}
(x^{(2)})^{\top}\theta
&= 1 \times 14{,}000 + (-10.9) \times (-150) + 1 \times 2{,}000 \\
&= 17{,}635
\end{aligned}
$$

So one row of the model is $y^{(i)} = (x^{(i)})^{\top}\theta + \varepsilon^{(i)}$.

### The design matrix

Stack every row, each with a leading 1. Every prediction at once is one product:

$$
\hat{y} = X\theta
$$

One weight per column of $X$, not per feature. Two features give three columns and three weights. With the guess above, the five predictions are 19,630, 17,635, 14,750, 14,000 and 15,550. Against the real demand the errors are $-1{,}502$, $+1{,}802$, $-680$, $-45$ and $-576$.

### Residual sum of squares as one product

$$
\mathrm{RSS}(\theta) = (y - X\theta)^{\top}(y - X\theta)
$$

For the guess $\theta = (14{,}000,\ -150,\ 2{,}000)$ that product is $6{,}299{,}409$.

A smaller example, so the arithmetic fits on a page. Three days, and the guess is $\hat{y} = 2x$, so $\theta_0 = 0$ and $\theta_1 = 2$.

$$
X\theta =
\begin{bmatrix} 1 & 1 \\ 1 & 2 \\ 1 & 3 \end{bmatrix}
\begin{bmatrix} 0 \\ 2 \end{bmatrix}
=
\begin{bmatrix} 2 \\ 4 \\ 6 \end{bmatrix}
$$

Actual $y = (1,\ 5,\ 3)$, so $\varepsilon = (-1,\ 1,\ -3)$ and

$$
\varepsilon^{\top}\varepsilon = 1 + 1 + 9 = 11
$$

The best line on these three days is $\hat{y} = 1 + x$, with misses $-1,\ 2,\ -1$ and RSS 6.

## Solving for the weights

### The normal equation

On the three days, setting each slope of the RSS to zero produces two equations.

For $\theta_0$, the column is all 1s:

$$
9 = 3\theta_0 + 6\theta_1
$$

For $\theta_1$, the column is $x$:

$$
20 = 6\theta_0 + 14\theta_1
$$

The 14 is $x \cdot x$ added up. That is where the $x^2$ in the usual slope formula comes from. Every number in those equations is one data column times another, added over the days:

$$
X^{\top} X =
\begin{bmatrix} 3 & 6 \\ 6 & 14 \end{bmatrix},
\qquad
X^{\top} y =
\begin{bmatrix} 9 \\ 20 \end{bmatrix}
$$

$$
(X^{\top} X)\theta = X^{\top} y, \qquad \theta = (X^{\top} X)^{-1} X^{\top} y
$$

On the three days that returns $\theta_0 = 1$, $\theta_1 = 1$. On the five power days the same formula returns about $\theta_0 = 13{,}726$, $\theta_1 = -114$, $\theta_2 = 2{,}562$.

**Where it fails.** Inverting $X^{\top} X$ gets slow as the number of weights grows. It also fails when one column is a copy or a mix of the others, such as temperature stored in both °C and °F. The data cannot say how to split the effect between those two columns.

$X^{\top} X$ is $(n+1) \times (n+1)$, however many rows you have. Five days: $3 \times 3$. The housing data later is 506 rows and the block is still only about $14 \times 14$ once the unused column is set aside.

> [!TIP]
> Do not call `inv()` in real code. The inverse is the clearest way to write the formula. Use `np.linalg.solve`, or better `np.linalg.lstsq`, which never forms $X^{\top} X$ at all.

### The gradient

A function of several weights has one slope per weight, each taken with the others held fixed. The **gradient** is those slopes stacked. Descent moves the other way, which is why the update has a minus sign.

$$
\theta^{(\tau+1)} \leftarrow \theta^{(\tau)} - \alpha \, \nabla \mathrm{RSS}(\theta^{(\tau)})
$$

1. Initialize $\theta$ to anything. For this problem the start does not matter.
2. Compute the gradient at the current $\theta$.
3. Step against it. We set $\alpha$. The model does not.
4. Repeat until the gradient is small enough.

The steps get shorter on their own as the ground flattens, because the gradient itself shrinks.

![GradientOneSlopePerWeight](assets/GradientOneSlopePerWeight.png)

Each weight has its own slope through the current point. Stack those slopes and you have the gradient. Descent steps the opposite way, toward the bottom.

### Why iterate, and when to stop

Least squares has a formula. Three reasons to iterate anyway:

1. Most models have no formula. Logistic regression and neural networks do not.
2. The normal equation's work grows with the cube of the number of weights. One descent step is a single pass over the data.
3. A step can use a small batch of rows, so the table never has to fit in memory.

Stop once the cost is nearly flat in every direction:

$$
\|\nabla \mathrm{RSS}(\theta^{(\tau)})\| < \mathrm{tol}
$$

The left side is the square root of the sum of the squared slopes. `tol` is chosen before the run, often $0.001$. On the slide's example, $\mathrm{tol} = 0.20$ and the loop stops at step 7.

![GradientDescentStop](assets/GradientDescentStop.png)

The loop length keeps falling and crosses 0.20 at step 7. Descent gets closer on every step. The stop is a tolerance, not an exact landing.

### Local minima and saddle points

Descent stops where the gradient is zero.

- **Local minimum.** Every direction from there is uphill. The walk cannot tell whether this dip is the deepest.
- **Saddle point.** Both slopes are zero, and it is not a bottom.
- **One bowl.** Every slice curves up. That is what **convex** means.

Squared error with a linear model is convex. A neural network's loss is not. The practical check is to run descent from several random starts and compare the answers.

![LocalMinimaAndSaddle](assets/LocalMinimaAndSaddle.png)

A local minimum is a dip that is not the deepest. A saddle is flat and is still not a bottom. One bowl has only one place the walk can stop.

### Standardize before you descend

Put temperature (about −24 to 3) next to a 0/1 column and the cost surface becomes a long thin valley. On the slide, 26 steps on the raw columns are still 41% of the way from the minimum. The same 26 steps on standardized columns have already arrived, at step 7.

$$
z = \frac{x - \bar{x}}{s}
$$

On these five days, temperature has mean −7.4 and standard deviation 9.6, so −24.2 becomes −1.7. Business day has mean 0.6 and standard deviation 0.49, so a 1 becomes 0.82.

Scaling changes the search. The fitted model, the predictions, and $R^2$ stay the same. Fit the scaler on the **training rows only**.

### Which solver

| | Normal equation | Gradient descent |
| --- | --- | --- |
| How | Exact. One shot. No step size. | Approximate. Stops when you say so. |
| Work | grows with $mn^2 + n^3/3$ | $2mn$ per step |
| Breaks when | $X^{\top} X$ cannot be inverted | a duplicated column only costs time |

At $m = 1{,}000$ rows and $n = 10$ features the normal equation is about 100 thousand operations. Descent at 200 steps is about 4.0 million. The two cost the same at about 357 features, so with 10 features you solve it exactly. The normal equation's limit is wide data, not tall data.

## Choosing a loss

A **loss** takes one prediction and the true value and returns a number for that one row. The training error is that loss, averaged over the training rows. Fitting chooses the $\theta$ that makes the training error smallest.

- **L1, absolute error.** An error of 200 costs twice an error of 100. $L = |y - \hat{y}|$.
- **L2, squared error.** An error of 200 costs four times an error of 100. $L = (y - \hat{y})^2$.

**Huber** loss is a parabola near 0 and a straight line once the miss gets past a threshold $\delta$. With $\delta = 1$ and a miss of 2.4, squared error charges 5.76, absolute error charges 2.40, and Huber charges 1.90.

![SquaredAbsoluteHuberLoss](assets/SquaredAbsoluteHuberLoss.png)

Squared error bends up fastest, so a miss of 2.4 costs four times a miss of 1.2. Absolute error stays a straight line. Huber follows the parabola only inside $\delta$.

Eleven points stay put and one point is dragged off the cloud. Squared error follows the outlier: the slope moves from about the cloud's slope to 0.65. Absolute error stays put, slope 1.10. Squaring makes the fit solve for the **mean** of the errors. Absolute value makes it solve for the **median**.

| Name | What it averages | Outliers |
| --- | --- | --- |
| MSE | squared error | high |
| MAE | absolute error | low |
| Poisson | for counts: underestimating costs more than overestimating | low |
| Huber | squared within $\delta$, then absolute | moderate |

### From RSS to a number in megawatt hours

These figures are the **fitted** five-day model with both features, not the guess from earlier.

| | Value | What it means |
| --- | --- | --- |
| RSS | 5,526,706 | megawatt hours squared. Grows every time you add a row. |
| MSE | 1,105,341 | per row, still in squared units |
| RMSE | 1,051 | megawatt hours. Typically off by about 1,000 MWh. |

$$
\mathrm{MSE} = \frac{\mathrm{RSS}}{m}, \qquad \mathrm{RMSE} = \sqrt{\mathrm{MSE}}
$$

Dividing by a fixed number cannot move the minimum. The division is for interpretation.

## Judging generalization

Adding powers of temperature makes the equation more flexible. Flexible enough, and the curve passes through every training point.

| Model | $R^2$ on the five days | Average miss on three new days |
| --- | --- | --- |
| Line | 0.52 | 255 MWh |
| Quadratic | 0.57 | 1,128 MWh |
| Cubic | 0.97 | 6,206 MWh |
| Quartic | 1.00 | 9,308 MWh |

Five weights for five days, and training error is zero automatically. On three new days the quartic misses by 9,308 MWh on average. The straight line misses by 255. Score rows the model has not seen.

### R-squared

$$
R^2 = 1 - \frac{\mathrm{RSS}}{\mathrm{TSS}}
$$

**TSS** is how far the points sit from the flat line at the mean. **RSS** is how far they sit from your line. On the five days, TSS is $25{,}237{,}335$, RSS is $12{,}032{,}906$, and $R^2 = 0.523$.

A flat line scores 0. Tilt the line the wrong way and $R^2$ goes **negative**. The "between 0 and 1" rule holds for a fitted line on its training rows. Training $R^2$ can only stay the same or rise when you add a weight, which is why it cannot choose between models with different numbers of features.

### Adjusted R-squared

$$
R^2_{\mathrm{adj}} = 1 - (1 - R^2)\frac{m - 1}{m - p - 1}
$$

| Model | $p$ | $R^2$ | Adjusted $R^2$ |
| --- | --- | --- | --- |
| Temperature only | 1 | 0.523 | 0.364 |
| Temperature + business day | 2 | 0.781 | 0.562 |

Both go up, so the second feature is justified even after the penalty. Use adjusted $R^2$ to compare models fitted on the same training data. Use a test set to find out whether any of them work.

### Metrics for a regression report

| Name | What you are reporting | Outliers |
| --- | --- | --- |
| RMSE | typical miss, in the units of $y$ | high |
| $R^2$ | share of the variation in $y$ that the model removes | through the residuals |
| Adjusted $R^2$ | $R^2$ with a penalty for how many predictors you used | same as $R^2$ |
| MAE | average absolute miss | low |
| MAPE | those misses as a percent of the actual value | high |

$$
\mathrm{MAPE} = \frac{100}{m}\sum_{i=1}^{m}\left|\frac{y_i - \hat{y}_i}{y_i}\right|
$$

MAPE blows up when $y_i$ is small.

## Exploring a real dataset

Each row is one town near Boston in 1978, not one house. Thirteen columns describe the town. The last one, **MEDV**, is median home value in thousands of dollars.

| Column | What it measures |
| --- | --- |
| CRIM | per capita crime rate |
| ZN | share of land zoned for large residential lots |
| INDUS | share of land used by non-retail business |
| CHAS | 1 if the town borders the Charles River, else 0 |
| NOX | nitric oxides in the air |
| RM | average number of rooms per home |
| AGE | share of homes built before 1940 |
| DIS | distance to five employment centers |
| RAD | index of access to radial highways |
| TAX | property-tax rate per \$10,000 |
| PTRATIO | pupil-teacher ratio |
| B | a function of the proportion of Black residents. Left out of the model. |
| LSTAT | percent of residents with lower socioeconomic status |
| MEDV | the target |

scikit-learn shipped this file as `load_boston()` until version 1.2, then removed it because of the B column.

```python
import pandas as pd

URL = ('https://raw.githubusercontent.com/rasbt/'
       'python-machine-learning-book-2nd-edition/'
       'master/code/ch10/housing.data.txt')
cols = ['CRIM', 'ZN', 'INDUS', 'CHAS', 'NOX', 'RM', 'AGE',
        'DIS', 'RAD', 'TAX', 'PTRATIO', 'B', 'LSTAT', 'MEDV']
df = pd.read_csv(URL, header=None, sep=r'\s+', names=cols)
print(df.shape)                       # (506, 14)
print(df['MEDV'].describe().round(1))
```

MEDV runs from 5.0 to 50.0 and averages 22.5. The value 50 is a **cap**: sixteen towns are recorded at exactly 50. A model trained on this file can never learn a price above that cap.

Read the MEDV row of the correlation matrix.

- **LSTAT, −0.74.** The strongest. More residents of lower socioeconomic status, lower prices.
- **RM, +0.70.** More rooms, higher prices.
- **INDUS and NOX, 0.76 with each other.** They carry overlapping information.
- **The diagonal is 1.00.**

LSTAT correlates more strongly, and the cloud is curved. A straight line misfits both ends of the range. RM is closer to a straight line. The correlation ranks the features. Only the plot shows whether a line is the right shape.

## What this chapter was for

1. Stack the rows into $X$, put the weights in $\theta$, and one multiplication predicts every row.
2. Temperature was −168.85 alone and −114.41 next to business day. Read a weight with the others held fixed.
3. The normal equation is exact and costs the cube of the column count. Descent scales to more columns, and works where no closed form exists.
4. Squaring the error fits a mean rather than a median.
5. A score on the training rows is not a result you can report.

The four-step recipe is unchanged: a form for the function, a loss, minimize on the training rows, evaluate on rows the model has not seen.

Chapter 3 keeps every column and asks where the squared loss came from. Chapter 5 keeps every column and shrinks the weights instead.
