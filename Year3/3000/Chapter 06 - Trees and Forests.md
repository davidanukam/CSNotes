# Chapter 06 - Trees and Forests

A linear classifier draws one boundary. A **decision tree** asks a sequence of yes/no questions and lets each leaf answer. One tree is easy to read and easy to overfit. The rest of the lecture combines many trees, either side by side or one after another.

## Reading a tree

A **tree** is nodes joined by branches, one root at the top, no loops. A **binary tree** gives every node at most two children. A **decision tree** puts a yes/no question on each inner node and a prediction on each leaf.

The slides read a tree with yes on the left and no on the right.

```text
Links >= 4?
  yes: Junk
  no:  Exclamation marks >= 5?
         yes: Junk
         no:  Not junk
```

The ten emails each have three features and a label. Emails 1 to 5 are not junk. Emails 6 to 10 are junk.

| Email | Links | Exclamation marks | Known sender |
| --- | --- | --- | --- |
| 1 | 1 | 0 | yes |
| 2 | 2 | 1 | yes |
| 3 | 2 | 2 | yes |
| 4 | 1 | 4 | no |
| 5 | 3 | 1 | no |
| 6 | 5 | 1 | yes |
| 7 | 4 | 4 | no |
| 8 | 5 | 5 | no |
| 9 | 2 | 5 | no |
| 10 | 4 | 3 | no |

A new email $Q$ has 3 links, 4 exclamation marks, and an unknown sender. Links $\ge 4$ is no. Exclamation marks $\ge 5$ is no. The leaf holds 5 not-junk emails, so the prediction is not junk. The prediction is the majority label of the training emails that reach the leaf. The longest path on this tree has depth 2.

Each question cuts the plane of the two counts into boxes. A leaf is one box.

![QuestionCutsThePlane](assets/QuestionCutsThePlane.png)

"Links $\ge 4$?" is a vertical cut. "Exclamation marks $\ge 5$?" then cuts the left side. Email $Q$ lands in the not-junk box, so that leaf's majority is the prediction.

## Choosing the questions

A tree scores how mixed a group is. **Gini impurity** is the chance that two labels drawn from the group differ.

$$
G = 1 - \sum_c p_c^2
$$

One label: $G = 0$. Half junk: $G = 0.5$. Lower is better. All ten emails are half and half, so $G = 0.50$.

The cut "Links $\ge 4$?" splits them into 4 junk emails, which are pure, and 6 emails of which 1 is junk and 5 are not. The mixed side has

$$
G = 1 - \left(\frac{1}{6}\right)^2 - \left(\frac{5}{6}\right)^2 = 0.278
$$

Weight each side by its share of the 10 emails:

$$
\frac{6}{10} \times 0.278 + \frac{4}{10} \times 0 = 0.167
$$

That is the lowest weighted Gini of the cuts the tree tried. "Exclamation marks $\ge 3$?" is the best of the five cuts on that feature, and it scores worse than 0.167. Candidate cuts sit halfway between neighboring values.

**Entropy** is the other impurity. A sure label costs 0 bits. A coin flip costs 1 bit.

$$
H = -\sum_c p_c \log_2 p_c
$$

After "Links $\ge 4$?", the pure side has $H = 0$. The mixed side has

$$
\frac{1}{6} \times 2.58 + \frac{5}{6} \times 0.26 = 0.65 \text{ bits}
$$

Weighted by size: $4/10 \times 0 + 6/10 \times 0.65 = 0.39$ bits. The same comparison ranks "Exclamation marks $\ge 3$" at 0.72 bits and "Known sender" at 0.88 bits.

### CART

**CART** grows the tree one split at a time. scikit-learn's decision trees run it.

1. Score every cut on every feature by weighted Gini.
2. Keep the lowest.
3. Stop if the group is pure, at the maximum depth, or too small to split.
4. Otherwise repeat inside each new group.

On these ten emails both new groups become pure, and the tree gets 10 of 10 right at depth 2.

### Choosing the depth

On 100 emails split 60 / 20 / 20, with 9 training labels flipped as noise:

- Training accuracy only rises, to 100%, as the depth grows.
- The depth is chosen on the 20 validation emails. Depth 2 scores 90%.
- The test set is scored once. The full tree scores 100% on training and 65% on the 20 test emails.

The full tree overfits. A smaller maximum depth, or a minimum number of emails in a leaf, is the fix. A box at the maximum depth stops even if it is still mixed.

![DeepTreesOverfit](assets/DeepTreesOverfit.png)

Training accuracy keeps rising with depth. Validation accuracy peaks and then falls. The depth to keep is the validation peak, not the deepest tree.

## A tree that predicts a number

A **regression tree** uses the same questions. Each leaf predicts the mean of its rows. The best split makes the squared errors smallest.

Six students:

| Hours | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- |
| Score | 50 | 54 | 64 | 72 | 74 | 94 |

The mean of all six is 68. With no cut, the mean squared error is 210.7.

The cut "Hours $\ge 4$?" gives each side its own mean:

$$
\frac{50 + 54 + 64}{3} = 56, \qquad \frac{72 + 74 + 94}{3} = 80
$$

The squared misses on the left add to 104. On the right they add to 296.

$$
\frac{104 + 296}{6} = 66.7
$$

A new student at 2.5 hours takes the no branch and is predicted 56.

### One tree is unstable

Remove email 6 and grow the tree again. With all ten emails the root asks "Links $\ge 4$?". Without email 6 the root asks "Exclamation marks $\ge 3$?", because that cut's weighted Gini, 0.178, beats 0.185 for "Links $\ge 4$?". One row changed the whole tree.

![OneTreeUnstable](assets/OneTreeUnstable.png)

Dropping one email changes the first question, and the boxes on the plane change with it. One tree is easy to read and easy to knock over.

## Bagging

Three models, each right on 8 of 10 emails, can vote and get 10 of 10, if their mistakes fall on different emails.

Different models need different training sets, and we have one. The **bootstrap** makes new ones: draw ten emails from the ten, putting each draw back. A row can appear twice. The rows never drawn are **out of bag**. On the slide's first sample, emails 3, 4 and 6 were drawn twice or more, and emails 1, 2, 5 and 10 were never drawn. About 1 row in 3 is out of bag: 35% for 10 rows, and about 37% for a large table.

**Bagging** grows one tree on each bootstrap sample and combines them by a vote, or by an average for a number. On email $Q$, two of the three bagged trees say not junk and one says junk, so bagging predicts not junk.

![BaggingBootstrapVote](assets/BaggingBootstrapVote.png)

Each tree sees a bootstrap sample, so some emails are drawn twice and some are left out. On email $Q$ the three trees vote 2 to 1 for not junk.

On the six students, one tree's prediction at 2.5 hours jumps around from one training set to the next. A bag of 50 trees moves much less. Over 30 training sets both have center 60.0. The single tree's standard deviation is 8.2, and the bag's is 5.5. The truth on that slide is $\text{score} = 40 + 8 \times \text{hours}$, so 2.5 hours means 60.

Bagging has a limit. If every tree leans on the same strong feature, their mistakes line up and the vote cannot remove them. On the slide, all three trees miss emails 4 and 9, and the vote gets 8 of 10, not 10 of 10.

## Random forests

A **random forest** is bagging plus a random draw of features at every split, so the trees differ more.

1. Shuffle the feature cards.
2. Draw a few. The rest sit out for this split.
3. Ask the best question that uses only the drawn features.
4. Put every card back before the next split.

With three features, drawing all three would ask "Links $\ge 4$?" at the root, the same question bagging asks. Drawing two lets a split ask about exclamation marks even when links would have won. The usual default is to draw about the square root of the number of features for classification. Here the three-tree forest draws 2.

On email $Q$, the three forest trees ask different first questions, and the forest predicts junk, 2 to 1. Bagging had asked about links first in 2 of the 3 trees.

![RandomForestVotes](assets/RandomForestVotes.png)

The three forest trees start with different questions, because each split may use only a random draw of features. Their vote on $Q$ is 2 to 1 for junk.

### The out-of-bag score

Each tree grades the emails its own bootstrap sample never drew. Email 4, with 1 link and 4 exclamation marks, was drawn by tree 1 and not by trees 2 and 3. Those two trees both ask about exclamation marks and both call it junk. Across all ten emails the three trees miss emails 4 and 6, so the out-of-bag accuracy is 8 of 10.

### Feature importance

The importance of a feature is the drop in Gini that its questions produced, weighted by how many emails reached the question.

Tree 1 starts at Gini 0.500. The links question drops the weighted Gini to 0.167, a drop of 0.333. The exclamation-marks question then drops the remaining 0.167 to 0. All three leaves are pure, and $0.333 + 0.167 = 0.500$.

Average each feature across the trees, so every tree counts the same:

$$
\frac{67 + 56 + 0}{3} = 41\\\% \text{ links}, \quad
\frac{33 + 44 + 36}{3} = 38\\\% \text{ marks}, \quad
\frac{0 + 0 + 64}{3} = 21\\\% \text{ known sender}
$$

Importance is computed after the forest is grown. Predictions never use it. It shows which features the forest uses. It does not show that a feature causes the label.

### More trees do not overfit

On 60 training emails and 60 validation emails, validation accuracy rises and then levels off. One full-depth tree scores 68%. Thirty forests of 200 trees average 81%, and the 30 forests range from 78% to 83%. Past about 50 trees the extra trees only cost time. A forest is slower than one tree, and there is no single tree left to read.

## Boosting

A forest grows its trees at the same time. **Boosting** grows them one after another. Each new tree focuses on the mistakes of the ones before.

A **stump** is one question and two leaves. On the ten emails, every email starts with weight 0.1. "Links $\ge 4$?" misses only email 9, the fewest mistakes, so it becomes stump 1. Its weighted error is $\varepsilon = 0.1$.

**AdaBoost** turns that error into a say:

$$
\alpha = \frac{1}{2} \ln \frac{1 - \varepsilon}{\varepsilon}
$$

One miss gives say 1.10. Three misses give 0.42. Five misses give 0: a coin flip, and the vote is ignored.

Then reweight. A missed email's weight is multiplied by 3, and a correct email's weight is divided by 3, then the weights are rescaled to add to 1. Email 9 goes from 0.1 to 0.3, the total becomes 0.6, and email 9 ends at 0.5. Each of the other nine ends at about 0.056. The last stump's mistakes always end up holding half the weight.

The next stump is chosen by weighted error, so a different question wins. Stump 2 is "Exclamation marks $\ge 3$?", and it misses emails 4 and 6. After the second reweight, those two emails weigh 0.25 each and email 9 weighs 0.28. Stump 3 is "Links $\ge 2$?". It misses emails 2, 3 and 5, the lightest emails, with weighted error 0.09.

The says are 1.10, 1.04 and 1.13. Email 9 is called not junk by stump 1 and junk by stumps 2 and 3:

$$
1.04 + 1.13 = 2.17 > 1.10
$$

Junk wins. Stump 1 alone gets 9 of 10. Stump 2 gets 8 of 10. Stump 3 gets 7 of 10. The weighted vote gets 10 of 10.

## Gradient boosting

Gradient boosting predicts a number as a sum of small trees. Each new tree learns the **residuals**: what the model so far still gets wrong. Only a fraction of that tree is added. The fraction is the **learning rate**.

Start from the mean, 68, for every student. The squared residuals add to

$$
324 + 196 + 16 + 16 + 36 + 676 = 1{,}264
$$

Tree 1 asks "Hours $\ge 4$?". The left leaf predicts the average residual, $-12$. The right leaf predicts $+12$. With learning rate 0.5, half of the tree is added:

$$
68 + 0.5 \times (-12) = 62, \qquad 68 + 0.5 \times 12 = 74
$$

The squared residuals fall from 1,264 to 616. Tree 2 asks "Hours $\ge 6$?". Tree 3 asks "Hours $\ge 3$?". The predictions end at 56, 56, 62, 74, 74, 86, and the squared residuals have fallen $1{,}264 \to 616 \to 256 \to 112$. A student who studied 5 hours is predicted

$$
68 + 6 - 2 + 2 = 74
$$

The name comes from the slope. For student 6 the actual score is 94. At the prediction 68 the residual is $+26$ and the slope of the squared error is $-26$. Each tree steps against that slope.

![GradientBoostingResiduals](assets/GradientBoostingResiduals.png)

The first prediction is the mean. Each later tree is fit to what is still left over, and only a fraction of that tree is added, so the residuals get shorter.

### Learning rate and number of trees

A smaller learning rate goes lower and stays near its best, and it needs more trees. On 500 simulated students, 300 to train and 100 to validate, the slide tries rates 1, 0.5 and 0.1, adds trees, and keeps the lowest validation error. The chosen run stops at 79 trees. About six times as many trees are needed at the smaller rate.

### XGBoost

**XGBoost** adds two penalties. $\lambda$ shrinks each leaf value toward 0. A leaf holding one student with residual $+26$ predicts $+26$ when $\lambda = 0$, $+13$ when $\lambda = 1$, and $+6.5$ when $\lambda = 3$. One student is weak evidence. If the $+26$ is real, the next trees add the rest. $\gamma$ is the gain a split must beat. A split that lowers the error by less than $\gamma$ is pruned.

A forest is the quick baseline, with little tuning. Tuned boosting often wins on tables. Compare them by cross-validation.

## In code

scikit-learn writes "Links $\ge 4$?" as `links <= 3.50`, the midpoint. The depth-2 tree labels $Q$ as not junk, with importances 0.667, 0.333 and 0.0.

One hundred bagged trees call $Q$ not junk, and 34% of them say junk. The out-of-bag accuracy is 0.8. The forest calls $Q$ junk, and 57% say junk. The out-of-bag accuracy is 0.7. They disagree because 65 of the 100 bagged trees ask about links first, and only 30 of the forest's trees do.

scikit-learn's AdaBoost chooses each stump by weighted Gini rather than by the smallest weighted error. On these ten emails the two rules still choose the same stumps. The printed says are about twice the lecture's says, because the library uses $\ln((1-\varepsilon)/\varepsilon)$ without the leading $1/2$. The vote is the same comparison.

```text
round 0: [68 68 68 68 68 68] squared residuals 1264
round 1: [62 62 62 74 74 74] squared residuals 616
round 2: [60 60 60 72 72 84] squared residuals 256
round 3: [56 56 62 74 74 86] squared residuals 112
```

> [!NOTE]
> scikit-learn's `AdaBoostClassifier` reports a stump weight of 2.20 where the lecture's say is 1.10. The factor of 2 cancels in the vote, so the predicted label does not change.

## What this chapter was for

A tree is a list of questions, chosen by impurity for a label and by mean squared error for a number. One tree is unstable. Bagging averages trees grown on bootstrap samples. A forest also hides features at each split, and the out-of-bag rows score it. Boosting builds trees in sequence: AdaBoost reweights the misses, and gradient boosting fits the residuals, adding only a fraction of each tree.
