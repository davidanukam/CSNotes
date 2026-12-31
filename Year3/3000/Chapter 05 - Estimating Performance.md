# Chapter 05 - Estimating Performance

Chapter 2 already said that a score on the training rows is not a result. This lecture names the three sources of error on new data, then spends the rest of the time on how to estimate that error and how to spend features without memorizing the training rows.

## Training error flatters the model

Polynomials of degree 1 to 9 are fitted to 11 training points and scored on 20 points held back from every fit.

| Degree | Training error | Test error |
| --- | --- | --- |
| 1, underfitting | 5.06 | 5.63 |
| 3, the lowest test error | 0.50 | 1.24 |
| 9, overfitting | 0.01 | 3.13 |

Training error keeps falling. Test error falls, then rises. Using the same data twice, once to fit the weights and once to score them, is **double dipping**. The weights were chosen to fit those points, noise included, so the score flatters the model. Hold a test set back from every fit.

![UnderfittingAndOverfitting](assets/UnderfittingAndOverfitting.png)

Degree 1 misses the curve. Degree 3 follows it. Degree 9 chases the training points and leaves the held-back points behind. Training error alone would pick the last one.

## Bias, variance, and noise

Each dart is one fit, trained on its own training set and aimed at the truth.

- **Bias** is the miss the fits share: the average fit, minus the truth. A straight line fitted to a curve has high bias. It **underfits**.
- **Variance** is how widely the darts scatter around their own average. A degree-9 polynomial has high variance. It **overfits**.
- **Irreducible noise** is the scatter in $y$ itself, with mean 0. No model, however well chosen, has an expected test error below that noise.

![ThreeSourcesOfError](assets/ThreeSourcesOfError.png)

The straight line is wrong on average: that miss is bias. The wiggly fit moves when the training set changes: that movement is variance. The points still scatter around the truth, and that scatter is the noise.

A more flexible model moves toward lower bias and higher variance at the same time. The expected test error is bias squared, plus variance, plus the noise variance. Stacked against complexity, that sum is a U. The bottom of the U is the best degree. Training error keeps falling, below the noise floor, so it always favors the most flexible model.

![BiasVarianceTradeoff](assets/BiasVarianceTradeoff.png)

Bias falls and variance rises as the model gets more flexible. Their sum is the U. Training error keeps falling past the bottom, so it cannot choose the degree.

More data cures variance, not bias. With 110 points per training set, the degree-1 bias squared is still 2.63.

## How much data to hold back

Moving rows from training into the test set changes the model, and it changes how precisely the error is measured.

| Held back for testing | What happens |
| --- | --- |
| too few training rows | the model gets worse. Test error rises from 0.254 to 0.279 while training error falls. |
| too few test rows | the measurement is noisy: $\pm 0.044$ at 100 test rows, $\pm 0.014$ at 1,000. The model is no better. |
| 400 test rows | the balance on this example: test error 0.258, measured to $\pm 0.022$. |

A 60 / 20 / 20 split of 2,000 rows is 1,200 training, 400 validation and 400 test. The **validation** set chooses the settings. The **test** set scores the chosen model once.

### Choose the metric first

Compare models by one number, chosen before you look. Then compare that number with the **base accuracy**: the accuracy of always predicting the most frequent class.

1,000 emails, 900 legitimate and 100 junk.

- Always call an email legitimate: 100 errors, accuracy $900/1{,}000 = 0.90$.
- The model: 80 errors, 60 junk mails missed and 20 legitimate emails flagged. Accuracy 0.92.

The model removed 20 of the base rule's 100 errors, one fifth. A classifier is worth something only if it beats the base accuracy. Regression has the same yardstick: always predicting the mean.

### Resample only the training rows

Nine legitimate emails per junk mail, so never flagging one scores 0.90. To balance the training set:

- **Undersampling** drops rows of the common class. 720 : 80 becomes 80 : 80, and 640 real emails are dropped.
- **Oversampling** repeats rows of the rare class. 80 : 80 becomes 720 : 720, and each junk mail is copied 9 times.

The held-out emails stay at the real mix, 180 : 20. New emails arrive nine to one, and that is the mix the model will meet.

> [!CAUTION]
> Resampling before the split is double dipping. Copies of one junk mail land in both sets, and the test set scores emails the model has already seen. Resample the training rows only.

### The test set scores the chosen model once

Candidates, say polynomials of degree 1 upward, are all fitted on the training set. The three strategies differ in which set chooses among them.

If you score 20 equally good models, each with true error 0.20, on the same 500 test rows and report the luckiest, the reported error is 0.162. The average of the 20 test errors is 0.167, still below 0.20. The **validation error** picks the model. The test set scores that one model once.

## Cross-validation

When the data are too few to spare a validation set, $k$-fold cross-validation reuses the training rows.

1. Split the rows into $k$ folds.
2. Hold out one fold. Fit on the other $k - 1$.
3. Score the held-out fold.
4. Repeat, so every fold is held out once.
5. Average the $k$ scores.

On 24 points and 4 folds, each round fits a cubic to the other 18 points. The four mean squared errors are 85.2, 60.7, 43.6 and 95.7. With 6 folds, one fold alone tells a very different story: the six errors run from 9.6 to 153.2. The average uses every point once, so it moves far less than any one fold.

| Folds, on 1,000 rows | Rows each fit sees | Losses averaged |
| --- | --- | --- |
| 2 | 500 | 2 |
| 10 | 900 | 10 |
| 1,000 (leave one out) | 999 | 1,000 |

More folds means less bias and more fits. Five to ten folds is the usual range: a little bias, an affordable cost, and a lower variance than a single split.

On the diabetes data, 442 patients and ten measurements, a 5-fold score of a scaled linear model is

```text
fold R^2: [0.4701 0.5368 0.4111 0.4913 0.4925]
CV R^2 = 0.4804 +/- 0.0409
```

Hold 20 percent out first: 353 rows to train on, 89 kept for the test. Each fold has 70 or 71 of those 353.

## Building features

**Feature construction** builds new features from the raw columns. A lot's price follows its area. A lot 20 m wide and 30 m deep has area $20 \times 30 = 600$ m$^2$. Neither raw column measures the area alone.

A linear model on $x$ alone fits a straight line, $\hat{y} = -9.31 + 7.01x$. The data's steps grow: 2.7, 5.2, 6.7, 9.5, 10.8. Add the column $z = x^2$, whose steps grow the same way. Least squares returns

$$
\hat{y} = 0.31 - 0.20x + 1.03z
$$

and the error falls from 2.57 to 0.15. Least squares never looks inside a column. It fits the numbers 1, 4, 9, 16, 25, 36 like any other feature. Plotted against $x$, the same fit is a curve.

![BasisFunctionsCurve](assets/BasisFunctionsCurve.png)

The model is still linear in its weights. Because one column is $x^2$, the same fit drawn against $x$ is a curve, and it follows the growing steps.

### Reshaping a skewed column

A skewed column can be raised to a power $\lambda$, the **Box-Cox** transformation. The raw column is 300 delivery times, skewness 1.34, a long right tail. After the transform the skewness is $-0.01$. Box-Cox chooses $\lambda$ from the training data. Here $\lambda = 0.3$. The log over-corrects. The column must be positive. **Yeo-Johnson** does the same for columns with zeros or negative values.

Use a transform when a few very large values dominate a fit. Linear regression does not need normally distributed inputs.

### Polynomials, and the cost at the edges

A higher degree lets the fit bend more. Degree 3 captures the curve, and seven fits to different training sets agree, at the edge (spread 0.09) and in the middle (0.05). Degree 9 pays in variance, mostly at the edges: 3.95 at the edge, 0.09 in the middle, because no points lie beyond to hold the curve. Keep the degree low, or choose it by cross-validation, and do not trust a high-degree fit near or beyond the ends of the data.

With several inputs the new columns include products. With 3 inputs up to degree 3 the columns are $1 + 3 + 6 + 10 = 20$. Thirty inputs at degree 3 already give 5,456 columns, each with its own weight, from the same rows.

### Fourier features

A pattern that repeats every day can be built from waves. Harmonic 1 repeats every 24 hours. Harmonic 2 repeats every 12 hours. A cosine and a sine for each harmonic let the two weights place the peak at the right hour. Two harmonics, six columns: training MSE 2.0. A polynomial with six columns scores 22.8, because a polynomial cannot repeat.

## Choosing which features to keep

The target is a house price. The listing carries 30 features, and in this simulation only 6 affect the price. Fit on 60 listings, test on 2,000.

| Features kept | Training error | Test error |
| --- | --- | --- |
| all 30 | 2.0 | 7.0 |
| the 6 relevant | 3.2 | 4.7 |

More features always lower the training error, even pure noise. On new listings the noise columns cost more.

Three ways to respond:

- **Subset selection** keeps some features and fits least squares on those alone.
- **Shrinkage**, also called regularization, keeps every feature and shrinks the weights toward zero. Lasso can set a weight to exactly zero.
- **Dimension reduction**, such as PCA, builds a few new features from all 30. Chapter 8.

### All subsets, and the shortcuts

**All subsets** tries every group, scores each by cross-validation, and keeps the lowest. Four features give $2^4 = 16$ groups. The winner on the slide has CV error 0.46. The best single feature scores 0.99, and the best group leaves it out. Thirty features give $2^{30} = 1{,}073{,}741{,}824$ groups, 12 days at 1,000 fits a second.

**Forward stepwise** starts with no features, CV error 2.08, and adds the feature that lowers the CV error most. The steps fit 4, 3, 2 and 1 candidates, so 11 models rather than 16. It stops at 0.52. It took the best single feature first and never let it go, so it missed the group that scores 0.46. Thirty features need 466 fits, not over a billion.

**Backward elimination** starts with every feature, CV error 0.67, and removes the feature whose removal helps most. It reaches 0.46, the best of all 16. Same cost as forward. Both are greedy: no step is undone, so neither is sure to find the best group. Prefer forward when few features matter, and backward when most of them do.

## Ridge, lasso, and the elastic net

Least squares on nine polynomial features passes through all ten noisy points, and the weights explode. Regularization keeps every feature and constrains the weights.

- **Ridge** adds an L2 penalty, the sum of the squared weights. Every weight shrinks. None is set to zero.
- **Lasso** adds an L1 penalty, the sum of the absolute weights. A weight can reach exactly zero, so lasso selects features.
- **Elastic net** mixes the two. In scikit-learn the mix is `l1_ratio`: 0 is ridge, 1 is lasso. The penalty strength is `alpha`.

Ridge's pull fades as a weight approaches 0, so the weight stops short of zero. Lasso's pull stays constant, so the weight can land on zero. Drawn as a budget, ridge's allowed region is a circle and lasso's is a diamond. The lasso solution often sits on a corner, where one weight is 0.

![LassoGeometryZero](assets/LassoGeometryZero.png)

The error ellipses grow until they touch the budget. Ridge touches the round edge, so both weights stay. Lasso touches a corner, so one weight is exactly 0.

On 30 simulated house sales and eight standardized features, four features affect the price and four do not. Ridge leaves all 8 weights non-zero. Lasso leaves the 4 that matter. Use lasso when only a few features matter. Use ridge when many features each matter a little. For both, a larger penalty lowers the variance and raises the bias.

### Scale before the penalty

A penalty is sensitive to units. A lot's area recorded in m$^2$ has weight \$457 per m$^2$, and ridge keeps 100% of the slope. The same area in km$^2$ has weight $4.57 \times 10^8$ per km$^2$, and ridge keeps 0.0% of the slope. Standardized, the weight is \$92,243 per standard deviation, and ridge keeps 80% of the slope.

A feature stored in small numbers needs a large weight, so an unscaled penalty punishes it regardless of its importance. Scale first, with the statistics of the training rows only.

### Let cross-validation choose the penalty

The training error cannot choose $\lambda$, because a smaller penalty always fits the training rows at least as well. Try values of the penalty, score each by cross-validation, refit on all the training rows, and score the test set once. On the slide's example the refit test error is 0.379, and at the chosen penalty 4 of 8 weights are non-zero, the 4 that matter.

## The diabetes pipeline

Ten columns become 65: the 10 columns, 10 squares, and 45 products of two different columns. Sex is encoded as one 0/1 column. Twenty blood-pressure readings are blanked only to show the missing-value step. With 65 weights and about 282 rows per fit, plain least squares overfits.

| Fit on the 65 columns | CV $R^2$ | Weights equal to 0 |
| --- | --- | --- |
| least squares | 0.3415 | 0 of 65 |
| ridge, alpha 10 | 0.4788 | 0 of 65 |
| lasso, alpha 1 | 0.4708 | 51 of 65 |

The 10 plain columns scored 0.4804. Ridge on the 65 columns recovers that. Lasso recovers it and drops 51 weights.

`RidgeCV` and `LassoCV` try nine values of alpha, from 0.1 to 1,000, on the same five folds.

```text
ridge: alpha 31.62, CV RMSE 55.50
lasso: alpha 0.3162, CV RMSE 55.84
chosen: ridge; test R^2 0.4726
```

Ridge's cross-validation error is lower, so ridge is the model reported. The test $R^2$, 0.4726, is close to the 0.48 that cross-validation estimated on the plain columns.

## What this chapter was for

Training error flatters the model. New-data error is bias, plus variance, plus noise. Choose the model on validation rows or by cross-validation, and score the test set once. Build the features the target depends on, and do not keep a column just because it lowers the training error. Scale before a penalty, and let cross-validation choose the penalty.
