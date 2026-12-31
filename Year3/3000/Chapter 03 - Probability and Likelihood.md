# Chapter 03 - Probability and Likelihood

Chapter 2 minimized squared error because that was the usual choice. This lecture asks why that choice is justified. Probability is the language the question is answered in, and the principle is: **make the observed data as probable as possible**.

Three branches of mathematics, each with one job in training:

- **Linear algebra** holds the data. Chapter 2's rows stacked into a matrix.
- **Calculus** moves the parameters. Chapter 2's gradient step.
- **Probability** describes what was left over. Chapter 2's line left a residual on every row. A residual is a random quantity, and a probability model says how random.

## Surprise

An outcome that was given probability $p$ carries a **surprise**, also called its self-information:

$$
-\log p
$$

The log is the natural log. A certain outcome, $p = 1$, has surprise 0. A less probable outcome is more surprising.

Two forecasters call the same five days. **A** reads the weather map. **B** always says $0.6$, how often it rains.

| Day | What happened | A: $P(\text{rain})$ | B: $P(\text{rain})$ | A's surprise | B's surprise |
| --- | --- | --- | --- | --- | --- |
| 1 | rain | 0.7 | 0.6 | 0.36 | 0.51 |
| 2 | rain | 0.8 | 0.6 | 0.22 | 0.51 |
| 3 | dry | 0.2 | 0.6 | 0.22 | 0.92 |
| 4 | rain | 0.9 | 0.6 | 0.11 | 0.51 |
| 5 | dry | 0.2 | 0.6 | 0.22 | 0.92 |
| | | | | **1.13** | **3.37** |

On a dry day the forecaster is scored on the probability of dry, not of rain. A said rain with probability 0.2, so dry had probability 0.8, and $-\log 0.8 = 0.22$. B's dry probability is 0.4, and $-\log 0.4 = 0.92$.

The better model is the one less surprised by the data. Minus the total surprise is the **log-likelihood**. The average surprise of the true labels is the **log loss** of Chapter 4.

## Training as maximum likelihood

**Maximum likelihood estimation** chooses the parameters that make the observed data most probable. That is the same as making them least surprising.

The running example is a forecaster who says the same $\theta$ every day, on the five days above, three of which rained. The probability of the data is

$$
P(\text{data} \mid \theta) = \theta^3 (1 - \theta)^2
$$

and the cost being minimized is the total surprise, $J(\theta) = -\log P(\text{data} \mid \theta)$. Start at $\theta = 0.2$ and take Chapter 2's gradient step with $\alpha = 0.025$. The smallest surprise is $J = 3.37$, at $\theta = 0.6$: rain on 3 of the 5 days. The constant forecaster's best probability is the fraction of rainy days.

Least squares, later in this chapter, and logistic regression in Chapter 4, are trained the same way.

## Random variables

Every data point in this chapter is the value of a **random variable**. A roll of a die, a measured height, a review's label.

- A probability lies between 0 and 1.
- An **event** is a set of outcomes. For a fair die, $A = \{2, 4, 6\}$ and $P(A) = 3/6 = 0.5$.
- A continuous outcome lives on an interval. Event $B$: a height between 170 and 180 cm. The sample space is the interval the measurement can fall in, and its values cannot be listed.

$Y = 1$ if the roll is a six, else 0, is a random variable built from the roll.

### Two dice

Two fair dice. The sample space has 36 equally likely ordered pairs. The sum $X$ takes only the 11 values $2, 3, \ldots, 12$.

$$
P(X = 7) = \frac{6}{36} = 0.167
$$

In 360 rolls the slides record 61 sums of 7, a relative frequency of $61/360 = 0.169$. The **probability mass function** gives the probability of each value. Count the pairs that give each sum and divide by 36. The eleven probabilities add to 1, and the tallest bar is the sum 7.

![TwoDiceProbabilityMass](assets/TwoDiceProbabilityMass.png)

Six of the 36 pairs add to 7, so that bar is the tallest. The other sums have fewer pairs, and the bars get shorter toward 2 and 12.

### The cumulative distribution

The **cumulative distribution function** is the running total of the mass function: every bar at or below a value, added up.

$$
F(x) = P(X \le x)
$$

For two dice, $P(X = 8)$ is one bar. $P(X \le 8)$ is the bars for 2 through 8, added. Twenty coin flips are the same idea with a longer list of bars.

![PmfAndCumulativeDistribution](assets/PmfAndCumulativeDistribution.png)

The left chart is one bar per sum. The right chart adds those bars from the left, so the height at 8 is everything up to a sum of 8.

### Continuous heights

A height can land anywhere in an interval, so the probability of any single value is 0:

$$
P(X = x) = 0
$$

Probability belongs to intervals. It is the **area** under a **probability density function**. The normal model on the slides is $\mu = 174$ cm, $\sigma = 4$ cm. The interval from 170 to 178 cm is $\mu \pm \sigma$, and it holds about 68 in every 100 people.

The curve is a **normal**, or Gaussian, distribution.

- $\mu$ is the center. Moving it slides the curve. Here 174 cm.
- $\sigma$ is the spread. Its square, $\sigma^2$, is the variance.
- $\mu \pm \sigma$ holds 68.3% of the area.
- The peak height is $1/(\sigma\sqrt{2\pi})$, which is 0.0997 per cm on this curve.

The area is always 1, so halving $\sigma$ doubles the peak. In meters the same curve peaks at 9.97 per meter. A density can be larger than 1. It is not itself a probability.

### Expected value and variance

The **expected value** is the balance point of a distribution. For the sum of two dice it is 7. The sum of the $x \cdot p$ row is 7.00, and the average of 1,000 rolls on the slide is also 7.00. For the heights, the expected value is 174 cm, the center of the curve.

The variance of the sum of two dice is 15.17, not $3.5^2 = 12.25$. The shortcut "square the mean" is not the variance.

## Joint, marginal, and conditional

A streaming service surveyed 500 subscribers. Each answer gives two random variables: the favorite show $S$, and the gender $G$.

| | female | male | total |
| --- | --- | --- | --- |
| Game of Thrones | 80 | 120 | 200 |
| Westworld | 100 | 25 | 125 |
| Other | 50 | 125 | 175 |
| total | 230 | 270 | 500 |

Each count divided by 500:

| | female | male | total |
| --- | --- | --- | --- |
| Game of Thrones | 0.16 | 0.24 | 0.40 |
| Westworld | 0.20 | 0.05 | 0.25 |
| Other | 0.10 | 0.25 | 0.35 |
| total | 0.46 | 0.54 | 1.00 |

- **Joint.** Both at once. $P(\text{GoT}, \text{male}) = 120/500 = 0.24$.
- **Marginal.** One variable alone. Add over the other. $P(\text{GoT}) = 0.16 + 0.24 = 0.40$.
- **Conditional.** Keep one group, then divide by its size. Knowing a subscriber is male, $P(\text{GoT} \mid \text{male}) = 120/270 = 0.444$.
- **Independence.** $P(s \mid g) = P(s)$ for every pair. Here $0.444 \neq 0.40$, so the show and the gender are dependent. Knowing one tells you something about the other.

The same four questions, asked of two continuous measurements on 500 students: hours studied, and the exam mark. A cloud of dots replaces the table.

- 2 to 4 hours and a mark of 40 to 60 holds 43 of the 500 students, a share of 0.086. The fitted density gives 0.087.
- The row from 70 to 75 marks holds 65 students. Across all students the mean mark is 65 and the standard deviation is 10.
- The 33 students who studied 8.5 to 9.5 hours have marks with mean 74.0 and standard deviation 7.9. Knowing the hours changed the distribution of the marks.

![JointMarginalConditional](assets/JointMarginalConditional.png)

The box is a joint slice of hours and marks. The strip on the right is the marks alone, the marginal. The tall strip keeps only the students in one band of hours, the conditional.

## The likelihood

The data stay fixed and the parameter varies. The **likelihood** scores each parameter value by how probable it makes the observed data. The best value is the one with the largest score.

The rolls are independent and identically distributed, so each roll's chance multiplies into the product.

### A die

A die is rolled 30 times and shows 10 sixes, twice what a fair die gives. The hidden die on the slide has $P(\text{six}) = 0.35$, and each other face has chance $(1 - 0.35)/5 = 0.13$.

Three guesses:

| Guess | $P(\text{six})$ | Sixes it expects in 30 rolls |
| --- | --- | --- |
| fair | $1/6$ | 5 |
| loaded | 0.3 | 9 |
| loaded | 0.5 | 15 |

The rolls showed 10 sixes. The die with $p = 0.3$ expects 9, close. The die with $p = 0.5$ expects 15, too many. The die with $p = 0.3$ explains the rolls best, and it is 11 times as likely as the fair die.

![LikelihoodOfADie](assets/LikelihoodOfADie.png)

The rolls stay fixed. Each guess about $p$ is scored by how probable those same 30 rolls are. The guess that expects about 9 sixes explains 10 sixes better than a fair die does.

Score every $p$ from 0 to 1 on the same 30 rolls. The scores rise, then fall. The top sits at

$$
\hat{p} = \frac{10}{30} = 0.33
$$

and that die is 11.8 times as likely as the fair die. The maximum likelihood estimate is the fraction of sixes, $k/m$. The hidden die at 0.35 scores 11.6. Thirty rolls cannot tell 0.33 and 0.35 apart.

![MaximumLikelihoodCurve](assets/MaximumLikelihoodCurve.png)

Score every $p$ on the same rolls. The curve rises to 0.33 and falls after that. Dies near the top are hard to tell apart from 30 rolls.

A coin is the same recipe with two outcomes. Seven heads in 10 flips gives $\hat{p} = 0.7$.

### Five heights

The same recipe, with a density in place of a table. Five heights: 168, 172, 174, 176, 180. Three candidate curves, each with spread 4 cm, centered at 168, 174 and 181.

Read the curve's height above each student and multiply the five densities.

| Center | Likelihood |
| --- | --- |
| $\mu = 168$ | $2.9 \times 10^{-9}$ |
| $\mu = 174$ | $8.1 \times 10^{-7}$ |
| $\mu = 181$ | $3.8 \times 10^{-10}$ |

At $\mu = 168$, the height 180 is 12 cm from the center and the density there is 0.0011. At $\mu = 181$, the height 168 is 13 cm from the center and the density there is 0.0005. The winner is $\mu = 174$, about 280 times the first product and about 2,100 times the third. And 174 is the average:

$$
\frac{168 + 172 + 174 + 176 + 180}{5} = 174
$$

No student is far from that center, so no density in the product is tiny.

### The log-likelihood

The likelihood multiplies small numbers. With five heights the product is already about $10^{-7}$. With 500 heights the product underflows to 0, and every guess ties at 0. Add the logs instead. The product becomes a sum, and the winner stays the same, because a bigger number always has a bigger log.

At $\mu = 174$ the five log-densities add to $-14.03$. With 500 heights the same kind of sum is $-1{,}402.6$, an ordinary number.

Moving the center also moves the sum of squared distances from the heights. That sum is 80 at $\mu = 174$ and 85 at $\mu = 173$. The center with the largest likelihood is the center with the smallest sum of squared distances.

### Both knobs of the normal

Hold $\sigma = 4$ and move $\mu$. The best center is the average, 174. Now let both move. The maximum likelihood estimates are

$$
\hat{\mu} = 174.0, \qquad \hat{\sigma}^2 = \frac{36 + 4 + 0 + 4 + 36}{5} = 16
$$

so $\hat{\sigma} = 4$. The variance estimate divides the sum of squared deviations by $m$, not by $m - 1$.

![NormalSampleEstimates](assets/NormalSampleEstimates.png)

Hold the spread and the best center is the average of the heights. Let both knobs move and the fitted curve sits on that same center, with the sample spread.

## Least squares is maximum likelihood

Chapter 2's line becomes a probability model by putting a normal error on every prediction. A real $y$ is the line plus noise, so each $y$ is one draw from a bell whose center is the line's prediction.

On the three days $(1, 1)$, $(2, 5)$, $(3, 3)$, the least-squares line is $\hat{y} = 1 + x$, which predicts 2, 3 and 4. With $\sigma = 1$, the three densities at the observed points are $0.242$, $0.054$ and $0.242$, and

$$
0.242 \times 0.054 \times 0.242 = 0.0032, \qquad \log 0.0032 = -5.76
$$

Written out, the log-likelihood is a constant minus the sum of squared misses. The constant is the same for every line, so the line with the largest log-likelihood is the line with the smallest residual sum of squares:

$$
\ell = -2.76 - \frac{\mathrm{RSS}}{2}
$$

The guess $\hat{y} = 2x$ has RSS $1 + 1 + 9 = 11$. The least-squares line has RSS $1 + 4 + 1 = 6$, the smallest, and log-likelihood $-5.76 = -2.76 - 6/2$, the largest.

That is the reason Chapter 2 used squared error. With independent normal errors of one shared $\sigma$, maximum likelihood is least squares.

```python
import numpy as np
from sklearn.linear_model import LinearRegression

X = np.array([[1], [2], [3]])      # one feature, one row per day
y = np.array([1, 5, 3])

model = LinearRegression().fit(X, y)
y_hat = model.predict(X)
residuals = y - y_hat

print('intercept', round(model.intercept_, 3),
      'slope', model.coef_.round(3))
print('predictions', y_hat.round(3))
print('residuals', residuals.round(3))
print('RSS', round((residuals ** 2).sum(), 3))
```

`LinearRegression` adds the ones column itself. The printed fit is intercept 1.0 and slope 1.0, predictions `[2. 3. 4.]`, residuals `[-1.  2. -1.]`, RSS 6.

> [!NOTE]
> A density can be larger than 1, and $P(X = x) = 0$ for a continuous measurement. The probability is the area over an interval, which is why the likelihood of the five heights multiplies densities and is itself a tiny number.

## What this chapter was for

Probability describes the data. A mass function gives the probabilities of a discrete value. A density gives the area of an interval. The expected value of the sum of two dice is 7.

Maximum likelihood chooses the parameters that make the observed data most probable. Ten sixes in 30 rolls give $10/30$. Seven heads in 10 flips give 0.7. Five heights give $\hat{\mu} = 174$ and $\hat{\sigma}^2 = 16$.

Least squares is maximum likelihood under independent normal errors. The line $\hat{y} = 1 + x$, with RSS 6, is the maximum likelihood line.

Chapter 4 uses the same recipe for labels. Each class label is a coin flip with its own probability, and maximum likelihood trains logistic regression.
