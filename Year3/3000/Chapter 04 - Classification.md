# Chapter 04 - Classification

Chapter 3 trained a model by maximum likelihood: choose the parameters that make the observed labels most probable. This lecture uses that recipe when the target is a class label rather than a number.

**Classification** assigns a new observation to one of a fixed set of categories. A classifier takes features and outputs a label. Turning pixels or words into features is a separate step. A convolutional network, later, learns its own features.

## What kind of problem

In regression the target is a real number. In classification it is one of a small, fixed set of classes. Both are supervised: they learn from labeled examples.

| Problem | Labels |
| --- | --- |
| Binary | two classes. The **positive** class is the one we detect, written 1. Everything else is the negative class, written 0. |
| Multi-class | more than two. Which digit, 0 to 9. One of three flower species. |

Four families, on the same 14 labeled points:

- A **linear** classifier draws a straight boundary and takes the side the new point falls on.
- A **probability** classifier returns $P(y = 1 \mid x)$ and labels the point 1 when that probability is above a threshold. The slide's example is 0.51, so class 1.
- A **tree** asks questions in order. The slide's path is $x_1 > 0.43$, then $x_2 \le 0.74$, and the leaf says class 1.
- **$k$-nearest neighbors** lets the nearest stored points vote. The 3 nearest vote 2 to 1 for class 1.

![ClassifierFamilies](assets/ClassifierFamilies.png)

The same 14 points, four decisions. Nearest neighbors vote, a probability model returns a number, a margin keeps the widest street, and a tree asks yes-or-no questions.

## A score from word counts

Each word is a feature, valued by its count in the review. A weight is learned from labeled reviews: positive for praise, negative for complaints, 0 for a word like "the". The score is the weighted sum of the counts, the same running total as a Chapter 2 prediction.

Review: "Chicken shawarma was <hl-green>awesome</hl-green>, the food was <hl-blue>good</hl-blue>, but the service was <hl-red>terrible</hl-red>."

$$
z = \colorbox{green}{2.1} + \colorbox{blue}{1.0} - \colorbox{red}{2.7} = 0.40 > 0
$$

so the predicted label is 1. A second "terrible" adds another $-2.7$, and the score becomes $-2.30$, which is below 0, so the predicted label flips to 0.

Nobody sets the weights by hand. Training adjusts them until the true labels of the training reviews are as probable as the weights can make them. A word-weight classifier trained this way is **logistic regression**.

### Two words, so the review is a point

A smaller model reads only "awesome" and "terrible". Each review is a point: awesome count across, terrible count up. The weights on the slide are $\theta_0 = 0$, $\theta_1 = 1.0$, $\theta_2 = -1.5$.

$$
z = \theta_0 + \theta_1 x_1 + \theta_2 x_2
$$

The review with 2 awesomes and 1 terrible scores

$$
z = 0 + 1.0 \cdot 2 + (-1.5) \cdot 1 = 0.50
$$

The **decision boundary** is the line $z = 0$. Changing $\theta_0$ shifts the line. Changing a word weight rotates it. On the slide, moving $\theta_0$ from 0 to 0.8 flips 2 reviews, and moving $\theta_2$ from $-1.5$ to $-0.8$ flips 4. More words turn the line into a plane, then a hyperplane. A classifier whose boundary is flat in this sense is a **linear classifier**.

## Logistic regression

The **sigmoid** turns any score into a probability between 0 and 1:

$$
p = P(y = 1 \mid x) = \frac{1}{1 + e^{-z}}
$$

The boundary is still $z = 0$, where $p = 0.5$. Above 0 the prediction is 1. Below 0 it is 0.

Five reviews, with $+1.0$ per awesome and $-1.5$ per terrible:

| Review | Score | $p$ | True label | Probability of the true label |
| --- | --- | --- | --- | --- |
| 2 awesome, 1 terrible | $+0.5$ | 0.62 | 1 | 0.62 |
| 2 awesome | $+2.0$ | 0.88 | 1 | 0.88 |
| 1 terrible | $-1.5$ | 0.18 | 0 | 0.82 |
| 2 awesome, 2 terrible | $-1.0$ | 0.27 | 0 | 0.73 |
| 2 awesome, 1 terrible, sarcastic | $+0.5$ | 0.62 | 0 | 0.38 |

The sarcastic review has the first review's words, so the same score, and the opposite label. No weights get both right.

The reviews are treated as independent, so the likelihood multiplies the probability each review gave to its true label:

$$
L(\theta) = 0.62 \times 0.88 \times 0.82 \times 0.73 \times 0.38 = 0.124
$$

Training keeps the weights with the largest likelihood.

### Log loss

The **log loss**, or binary cross-entropy, is the surprise of the true label, averaged over the reviews.

- True label 1: $-\log p$
- True label 0: $-\log(1 - p)$

As the probability of the true label falls toward 0, the surprise grows without limit. A label of 1 keeps the first term. A label of 0 keeps the second. The smallest log loss is the largest likelihood, and gradient descent from Chapter 2 finds the bottom.

On one review, $-\log 0.622 = 0.47$.

## Two classifiers that are not trained by likelihood

### Support vector machine

A **support vector machine** is a linear classifier that, of all the lines separating the two classes, keeps the one with the widest margin. The margin of a line is its distance to the nearest point.

On the slide, three separating lines have margins 0.26, 0.20 and 0.17. The SVM's line is a new line, with margin 0.55, more than twice the widest of those three. A test point that lands a little off a training point still falls on the right side.

The street widens until its edges touch the nearest points. Those are the **support vectors**. Only they decide the line.

![SvmWidestMargin](assets/SvmWidestMargin.png)

Lines A, B and C all separate the classes. The SVM line is a new line, and its margin 0.55 is wider than any of those three. The ringed points are the support vectors.

The margin is a distance, so the feature with the larger numbers decides the line. Standardize the features, fit again, and the street changes. Before scaling the margin is 0.30 and three support vectors hold it. After scaling the margin is 0.55 and two support vectors hold it. $k$-nearest neighbors needs the same scaling, because it also rests on distances.

### Soft margin

Two outliers sit deep among the other class, so no line separates the classes. A **soft margin** lets some points break the rule. A violation is a point inside the street or on the wrong side.

| Setting | Margin | Violations |
| --- | --- | --- |
| large $C$ | 1.32 | 14 |
| the chosen $C$ | 0.82 | 6 |
| small $C$ | 0.55 | 2 |

$C$ is a **hyperparameter**: chosen before training, not learned. A larger $C$ charges violations more, so the street gets narrower and allows fewer of them. The SVM charges each violation by how far it goes, not by the count. On this slide the narrow street's violation cost is 7.04, against 6.23 for the street it actually picks, so it never chooses the narrow one. With a soft margin, every point on an edge of the street, inside the street, or on the wrong side is a support vector.

![SoftMarginAndC](assets/SoftMarginAndC.png)

Small $C$ keeps a wide street and allows many violations. Large $C$ narrows the street. The chosen setting sits between them, and the street with only 2 violations is not the one it picks.

### A curved boundary

When no straight line separates the classes, add polynomial features, powers of the features already there. A straight line in the new features is a curved boundary in the original ones. On the slide, a height of 1.44 separates one class below from the other above, and a second boundary puts one class between two curves and the other class outside.

![PolynomialBoundary](assets/PolynomialBoundary.png)

The new feature $x^2$ lifts the outer points. A flat cut at 1.44 comes back as two thresholds on $x$, so the boundary in the original picture is curved.

A **kernel** scores how similar two points are. The SVM needs only these scores, never the new columns. That is the kernel trick. The **radial basis function** kernel, scikit-learn's default, scores by distance: 1 for the same point, near 0 for distant points. Each support vector pulls its neighborhood toward its own class.

### $k$-nearest neighbors

$k$-nearest neighbors labels a new point by the majority vote of the $k$ stored points nearest to it.

1. **Store.** Training keeps the 22 labeled points. There are no weights.
2. **Measure.** Compute the distance from the new point to all 22, and sort.
3. **Vote.** Each neighbor votes for its own class. The majority wins.

With $k = 3$ and 2 classes the vote cannot tie, which is why $k$ is odd. On the slide, 2 blue and 1 orange predicts 1.

![KnnVote](assets/KnnVote.png)

The ringed neighbors are the 3 nearest stored points. Two are blue and one is orange, so the new point is predicted 1. Repeating that vote on a grid draws the boundary.

$k$ and the distance are hyperparameters. Both change the boundary. Standardize first.

The **type** of distance can change the vote. At distance 1 from the center, Euclidean distance gives 2 of 3 blue and predicts 1, while Manhattan or Chebyshev gives 1 of 3 blue and predicts 0. Chebyshev distance is the largest coordinate gap, $\max(3, 4) = 4$.

Other distances the slide names: cosine, for text; Mahalanobis, for correlated features; and a count of coordinates that differ, for categories. Two of five coordinates differing is a distance of $2/5$.

Away from the boundaries, logistic regression, the SVM and $k$-NN agree. Near them they can split. On the slide, point A is class 1 for all three. Point B is class 0 only for logistic regression, whose line is steeper.

## Losses, and how a classifier is judged

Training minimizes an average loss. The three losses on the slide:

| Loss | Used by | What it charges |
| --- | --- | --- |
| Log loss | logistic regression | the surprise of the true label. Never 0, so every review pulls on the line. |
| Hinge | SVM | $\max(0,\ 1 - yz)$. Zero once the point is past the margin edge. |
| 0-1 | accuracy | 1 for a mistake, 0 otherwise. Flat, so its slope is 0 and descent cannot use it. |

A hinge example: $y z = 0.5$ gives $\max(0,\ 1 - 0.5) = 0.5$.

### More than two classes

One flower, three iris species. A multi-class model gives each class a score, and **softmax** turns the scores into probabilities that sum to 1. The true label is **one-hot**: 1 for the true species, 0 for the others. The loss is minus the log of the probability given to the true class. If that probability is 0.70, the loss is $-\log 0.70 = 0.357$.

With a one-hot label this equals the cross-entropy. If 3 of 5 labelers said versicolor and 2 said virginica, the prediction $(0.1,\ 0.7,\ 0.2)$ has cross-entropy 0.858 and KL divergence 0.185. The 0.673 is the part no prediction can remove.

## From probabilities to a score you can report

Twenty test reviews, kept out of training. A threshold $T$ turns each probability into a label: predict 1 when $p > T$.

**Accuracy** is the fraction labeled correctly. On the slide, 17 of 20 are right, so the accuracy is 0.85.

Accuracy misleads when one class is rare. Predicting 0 for every review gets all 12 negatives right, $12/20 = 0.60$, and finds no positive review. If only 1 review in 100 were positive, the same rule would score 0.99.

### The confusion matrix

At threshold 0.50 the 20 reviews land in four cells. The second word is the prediction. True or false says whether it was right.

| | Predicted 0 | Predicted 1 |
| --- | --- | --- |
| Actual 0 | TN 11 | FP 1 |
| Actual 1 | FN 2 | TP 6 |

$$
11 + 1 + 2 + 6 = 20, \qquad \text{accuracy} = \frac{11 + 6}{20} = 0.85
$$

**Precision** reads down the predicted-positive column: of the reviews predicted positive, the fraction that are positive.

$$
\text{precision} = \frac{6}{6 + 1} = 0.857
$$

**Recall** reads across the actual-positive row: of the positive reviews, the fraction predicted positive. It is also the true positive rate.

$$
\text{recall} = \frac{6}{6 + 2} = 0.75
$$

The **F1-score** is the harmonic mean of the two. It is high only when both are high. Precision 1 and recall 0.125 give an F1-score of 0.22, while their plain average is 0.56.

### The ROC curve

Each threshold gives one point: false positive rate across, true positive rate up. Sweeping the threshold from 1 down to 0 traces the **receiver operating characteristic** curve. The closer it runs to the top-left corner, the better.

![RocCurve](assets/RocCurve.png)

At threshold 0.50 the true positive rate is 6/8 and the false positive rate is 1/12. That pair is one point on the curve. Moving the threshold traces the rest of it.

The **area under the curve** sums the curve up in one number, from 0.5 for guessing to 1 for a perfect classifier. On the slide, AUC $= 0.896$: 86 of the 96 cells lie under the curve. Pick one positive review and one negative review at random. The AUC is the chance the positive one has the higher probability. One pair on the slide is backwards: the negative review has 0.66 and the positive one has 0.62. The AUC uses no threshold, only the order of the probabilities.

![AreaUnderRoc](assets/AreaUnderRoc.png)

86 of the 96 cells lie under the curve, so the AUC is 0.896. The one backwards pair is the negative review at 0.66 ranked above the positive review at 0.62.

## The same classifiers in code

Hold out 30 percent of 300 rows. Standardize and fit inside a pipeline, on the training rows only. Then predict the 90 test rows.

```python
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, PolynomialFeatures
from sklearn.linear_model import LogisticRegression
from sklearn.svm import LinearSVC
from sklearn.neighbors import KNeighborsClassifier

# 210 rows to train, 90 to test
myLogReg = Pipeline([('scale', StandardScaler()),
                     ('LogReg', LogisticRegression(max_iter=10000))])
```

| Model | Test accuracy |
| --- | --- |
| Logistic regression | 0.9111 |
| Linear SVM | 0.9111 |
| SVM on degree-2 polynomial features | 0.9222 |
| $k$-NN, $k = 5$ | 0.9556 |

The polynomial SVM still draws a straight line, but in six columns. In the original two features that line is a curve. Choosing the degree without the test rows is Chapter 5's cross-validation.

On the logistic regression's 90 test rows: accuracy 0.9111, and the confusion matrix is

$$
\begin{bmatrix} 44 & 5 \\ 3 & 38 \end{bmatrix}
$$

Precision is $38/43 = 0.8837$. Recall is $38/41 = 0.9268$. F1 is 0.9048. The AUC, which uses the probabilities rather than the labels, is 0.9681.

> [!WARNING]
> Accuracy on a rare class is not a result. A rule that always predicts the common class can score 0.99 and find none of the class you care about. Report the confusion matrix, and precision or recall, whenever one class is rare.

## What this chapter was for

A classifier maps features to a label. The score $2.1 + 1.0 - 2.7 = 0.40$ is the word-weight version of a Chapter 2 prediction, and the sign of the score is the label. Logistic regression turns that score into a probability and trains by maximum likelihood. An SVM keeps the widest margin. $k$-NN stores the points and votes. Judge the fitted model on test rows, with a confusion matrix when accuracy would hide the mistake that matters.
