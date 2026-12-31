# Chapter 08 - Clustering and Dimensionality Reduction

Supervised learning has features $X$ and an answer column $y$. **Unsupervised learning** has only $X$. The job is to find the structure in it. **Clustering** puts similar examples in the same group. Nobody names the groups in advance. The distance measure and the features decide which points count as similar.

## Twelve customers

One store, 12 customers, two features: visits per month, and items per visit.

| Customer | Visits | Items |
| --- | --- | --- |
| 1 | 8.5 | 2.5 |
| 2 | 9.5 | 3.0 |
| 3 | 9.0 | 1.6 |
| 4 | 10.0 | 2.2 |
| 5 | 2.0 | 8.5 |
| 6 | 3.0 | 9.4 |
| 7 | 1.5 | 10.0 |
| 8 | 2.6 | 7.8 |
| 9 | 2.0 | 2.0 |
| 10 | 3.0 | 1.2 |
| 11 | 1.2 | 2.8 |
| 12 | 4.6 | 4.0 |

Customers 1 to 4 visit often and buy about 2 items. Customers 5 to 8 visit rarely and buy about 9 items. Customers 9 to 12 visit rarely and buy about 2.5 items. Clustering replaces the 12 rows with 3 segments. The same idea scales to 12,000 rows.

### Distance

Customers 1 and 12 differ by 3.9 visits and 1.5 items.

$$
\text{Euclidean} = \sqrt{3.9^2 + 1.5^2} = \sqrt{17.46} = 4.18
$$

$$
\text{Manhattan} = 3.9 + 1.5 = 5.4
$$

Distance depends on the units. A column that spreads much wider dominates. Standardize first when the columns are not already on one scale.

## $k$-means

$k$-means repeats two steps.

1. **Assign.** Give every point to its nearest center.
2. **Update.** Move every center to the mean of the points assigned to it.

Start by picking $K$ points as the centers. Stop when no point changes cluster.

### A bad start, worked by hand

$K = 3$, and the start puts all three centers in one segment: customers 9, 10 and 11 become the centers $(2.0, 2.0)$, $(3.0, 1.2)$ and $(1.2, 2.8)$.

Customer 1 is at $(8.5, 2.5)$. Its squared distances:

| Center | Squared distance |
| --- | --- |
| $\mu_1$ | $(8.5-2.0)^2 + (2.5-2.0)^2 = 42.50$ |
| $\mu_2$ | $(8.5-3.0)^2 + (2.5-1.2)^2 = 31.94$ |
| $\mu_3$ | $(8.5-1.2)^2 + (2.5-2.8)^2 = 53.38$ |

Customer 1 joins $\mu_2$. After this assign step, $\mu_2$ holds customers 1, 2, 3, 4, 10 and 12. The update moves it to the mean:

$$
\frac{8.5 + 9.5 + 9.0 + 10.0 + 3.0 + 4.6}{6} = 7.43, \qquad
\frac{2.5 + 3.0 + 1.6 + 2.2 + 1.2 + 4.0}{6} = 2.42
$$

$\mu_1$ keeps only customer 9 and stays at $(2.00, 2.00)$. $\mu_3$ becomes the mean of customers 5, 6, 7, 8 and 11, which is $(2.06, 7.70)$. Repeat. From this bad start the run stops after 4 assign steps, and the three segments are the ones a person would have named.

### The objective

$$
J = \sum_{i=1}^{m} \| x^{(i)} - \mu_{c^{(i)}} \|^2
$$

$J$ is the within-cluster sum of squares. scikit-learn calls it `inertia_`. Assigning and updating never raise $J$. The algorithm always stops: $J$ never rises, and 12 customers have finitely many assignments to 3 clusters, so the changes must end. The assign step is the E-step of a simple expectation-maximization: centers fixed, each point takes its closest center. The update is the M-step: points fixed, and the mean is the center with the smallest sum of squares.

### The start changes the answer

The same 12 customers and the same $K = 3$ can stop in two different places. Start A, at customers 9, 10 and 11, falls $332.81 \to 39.29 \to 23.65 \to 17.13$. Start B, at customers 1, 2 and 3, falls $470.43 \to 103.87 \to 98.75$ and stops there. The same customers allow $J = 17.13$. `KMeans(n_clusters=3, n_init=10)` tries 10 starts and keeps the lowest $J$.

![StartingCenters](assets/StartingCenters.png)

Start A lands on the three segments, with $J = 17.13$. Start B stops at $98.75$ and splits the frequent shoppers. The same customers allow the lower score, so the run keeps the best of several starts.

### $k$-means++

$k$-means++ chooses the starting centers so they are spread out. The first center is a random customer. Each later center is drawn with probability proportional to its squared distance from the nearest center already chosen.

- Customer 7, far from the first center, has $D^2 = 64.25$ and a high chance.
- After two centers, customer 4 has $D^2 = 64.04$.
- Customer 10, already near a center, has a chance of 0.4%.

From the centers this draw produces, $J$ falls from 29.43 to 17.13 and the run stops after 2 assign steps. The bad start of customers 9, 10 and 11 needed 4.

### Scale the features

Replace items with dollars, from \$10 to \$80. The dollar column dwarfs visits, which run from 1.2 to 10. Raw $k$-means puts 9 of 12 customers in the right segment. Customer 2, a frequent shopper with 9.5 visits and \$24, joins the light shoppers because the dollar gap is small even though the visits differ by 8.3.

Standardize each column:

$$
z = \frac{x - \bar{x}}{s}
$$

After scaling, customer 2 rejoins customers 1, 3 and 4, and all 12 land with their segment. Min-max scaling, which rescales each column to run from 0 to 1, is the other common choice. Scale, then cluster.

![ScaleTheFeatures](assets/ScaleTheFeatures.png)

Dollars stretch the plot, so a shopper with many visits is pulled toward the light shoppers. After standardizing, the same customer sits with the frequent shoppers.

### When $k$-means fails

$k$-means draws round clusters of similar size.

| Data | $k$-means | A method that fits the shape |
| --- | --- | --- |
| two moons, $K = 2$ | 123 of 160 right | single linkage, 160 of 160 |
| two rings, $K = 2$ | 82 of 160 right | single linkage, 160 of 160 |
| stretched blobs, $K = 3$ | 147 of 180 right | Gaussian mixture, 180 of 180 |

## Choosing $K$

With no answer column, a clustering is judged by how tight the clusters are and how far apart they are.

Start at customers 9, 10 and 11: the widest cluster is 3.61 and the narrowest gap between clusters is 4.18. The clusters are tighter than the gap. Start at customers 1, 2 and 3: the widest cluster is 8.93 and the narrowest gap is 1.12. That clustering mixed the segments.

### Silhouette

For one point, let $a$ be its mean distance to the other points in its own cluster, and $b$ its mean distance to the points of the nearest other cluster.

$$
s = \frac{b - a}{\max(a, b)}
$$

Near 1, the point sits well inside its cluster. Near 0, it sits on the border. Below 0, it is closer to another cluster.

Customer 1: $a = 1.23$, $b = 5.91$, so $s = 0.79$. Customer 12: $a = 3.37$, $b = 4.97$, so $s = 0.32$. The mean of the 12 silhouettes is $8.60 / 12 = 0.717$.

### Elbow and silhouette together

$J$ falls at every $K$, from 252.6 at $K = 1$ to 4.6 at $K = 6$. The drop shrinks after $K = 3$: the fall into $K = 3$ is large, and the next fall is 7.8. That bend is the **elbow**. The silhouette is defined from $K = 2$ and peaks at $K = 3$, at 0.717. Here both choose $K = 3$, where $J = 17.1$.

![ElbowAndSilhouette](assets/ElbowAndSilhouette.png)

$J$ keeps falling after $K = 3$, but the drops get small. The silhouette is highest at $K = 3$. Both pictures pick the same number of clusters.

## Gaussian mixtures

A **Gaussian mixture** gives each cluster a center and a shape, and each point a probability of belonging to every cluster. The probabilities add to 1. Doubt is visible. A customer in the overlap of the light and frequent segments gets 0.55 for frequent and 0.45 for light. Its nearest center is the light one, at distance 1.66, and the frequent center is 2.68 away. The mixture does not have to pick the nearest center.

The shape is the **covariance matrix**. A round cluster has equal spread in every direction. A stretched cluster has a larger variance along one direction, and a nonzero covariance tilts the ellipse.

Fitting alternates two steps, like $k$-means. With the clusters fixed, each point gets a probability for each cluster. With the probabilities fixed, each cluster's center, covariance and weight are updated. The weight is the cluster's share of the customers. The fit depends on the start, so run several and keep the highest log-likelihood. `n_init` does that.

**BIC**, the Bayesian information criterion, scores how badly the mixture fits, plus a penalty for every parameter. Use it to compare choices of $K$ and of covariance shape.

On 244 customers the fitted weights are 0.349 light, 0.295 occasional and 0.356 frequent, and the log-likelihood is $-930.18$. Customer 32, at index 32 in the code, gets probabilities 0.45, 0.00 and 0.55.

### Anomalies

The fitted mixture gives every customer a density: high inside the segments, thin far away. Flag a customer whose log density is below the 2nd percentile of the 244. The threshold on the slide is $-6.50$, and 5 customers fall below it. Four unusual customers were planted, and all 4 are caught, with 1 false alarm. A higher percentile flags more points and more false alarms: at 5%, 9 flags. A lower one flags fewer and misses more: at 1%, 1 of the planted customers is missed.

## Hierarchical clustering

Agglomerative clustering does not choose $K$ first.

1. Start with 12 clusters, one customer each.
2. Merge the two closest clusters.
3. Repeat until one cluster is left.

The record of merges is a tree. On these 12 customers the merges happen at distances from 0.92 at the bottom to 8.16 at the top.

The distance between two clusters depends on the **linkage**. For the frequent segment and the light segment there are 16 pairs.

| Linkage | Distance between the two clusters |
| --- | --- |
| single | the nearest pair, 4.18 |
| average | the mean of all 16 pairs, 6.67 |
| complete | the farthest pair, 8.82 |

Cut the tree where the merge distances jump. Average linkage on the 12 customers jumps from 3.37 to 6.61. Cutting in that gap leaves 3 clusters, the same three segments.

![HierarchicalDendrogram](assets/HierarchicalDendrogram.png)

Each merge joins the two closest clusters, and the height of the join is that distance. The tall gap near the top is where a cut leaves the three segments.

## Why many features cause trouble

Each new feature multiplies the cells a table can fall into: 10, then 100, then 1,000. Ten points fill 10 of 10 cells, then 18 of 100, then 20 of 1,000. The points spread out, and "nearest" and "farthest" become almost the same distance. A box holding 10% of the data has to grow toward the whole range. Distances stop telling points apart.

Fewer numbers per example also make a plot possible. We can look at 2 or 3 axes.

## Principal component analysis

Ten people, two measurements: height and arm span. The means are 171.6 cm and 172.5 cm. The covariance is

$$
\frac{776.0}{9} = 86.22
$$

The correlation is $86.22 / \sqrt{78.27 \times 102.50} = 0.96$. Height and arm span rise together, so one number carries most of what the two columns say.

![PcaCompression](assets/PcaCompression.png)

Keeping height or keeping arm span leaves a large rebuild error. The diagonal through the cloud has the smallest error, 29.83, so that one number is the first principal component.

**Principal component analysis** finds the directions along which the data varies most.

1. Subtract the mean from every row.
2. Form the covariance matrix. The diagonal holds each feature's variance.
3. Take the eigenvectors. The one with the largest eigenvalue is the first principal component.
4. Keep the $k$ components with the largest eigenvalues.

On the ten people the first component locks at 49 degrees:

$$
v_1 = (0.656,\ 0.755), \qquad z_1 = 0.656\, h + 0.755\, a
$$

Person 1, centered at $(-13.6, -16.5)$, scores

$$
0.656 \times (-13.6) + 0.755 \times (-16.5) = -21.38
$$

The variance along this line is $1{,}597.1 / 9 = 177.45$. The second component is at a right angle, $v_2 = (-0.755,\ 0.656)$, and its variance is 3.31. The two original variances add to 180.77, and so do the two component variances.

$$
\frac{177.45}{180.77} = 98.2\\\%, \qquad \frac{3.31}{180.77} = 1.8\\\%
$$

Drop the second component and one number per person keeps 98.2% of the variation. The scores on the two components have covariance 0. A new person is placed by the same formula, after subtracting the same mean.

With three features, height, arm span and weight, two numbers keep $87.4\\\% + 11.6\\\% = 99.0\\\%$ of the variance. The third axis holds 1.0%.

### Digits

An 8 by 8 digit has 64 pixel features. The cumulative variance reaches 90% at $k = 21$. The bars flatten at about 13, the elbow. The slide's targets: 80% needs 13 components, 90% needs 21, 95% needs 29. Two components keep 28.5%, and ten keep 73.8%.

PC1 and PC2 keep only 28.5%, yet the 0s, 6s and 4s stand apart on that plot. The colors were added afterward. PCA never saw a label. PC1 runs from a 3-like shape to a 6-like one. PC2 runs from a 0 to a 1. Every image is the mean image plus a weighted sum of the component images.

Rebuild a 3 from its first 21 scores and the mean squared pixel error is 1.99. Dropping the other 43 components drops mostly noise. The rebuilt image still looks like a 3, and each image is stored as 21 numbers instead of 64.

![PrincipalComponentsDigits](assets/PrincipalComponentsDigits.png)

Two components keep only 28.5% of the pixel variance, and the digit clouds still separate. The component images are the shapes those two axes add and subtract.

PCA may see every image when the goal is only to describe the data. Inside a model it must see the training rows only. On the digit split, $k$-nearest neighbors scores validation 0.986 and test 0.969 on the 64 pixels, and 0.983 and 0.964 on the 21 scores. The compression costs a little accuracy.

### Beyond straight lines

PCA rotates the axes and projects. **t-SNE** matches the chance that two points are neighbors, between the original space and the 2-D map. **UMAP** lays out a nearest-neighbor graph, and it is faster on big data. Of each image's 5 nearest dots on the map, the share showing the same digit is 57% for PCA and 97% for t-SNE.

Those maps are for looking. Island sizes and the gaps between islands mean little. A new point cannot be projected by a formula the way PCA projects it. Other nonlinear options named on the slide are kernel PCA and autoencoders.

![TsneAndUmap](assets/TsneAndUmap.png)

PCA leaves the digits in one mixed cloud. t-SNE pulls the same digits into islands, and neighbors on that map are much more often the same digit. The gaps between islands are for looking, not for measuring.

> [!TIP]
> Standardize before $k$-means whenever the columns use different units. On the store data, switching items to dollars drops the raw clustering from 12 of 12 to 9 of 12, and standardizing puts all 12 back.

## What this chapter was for

Clustering groups rows with no answer column, and the features and the distance decide the groups. $k$-means assigns and updates until $J$ stops falling, and the start, the scaling and the shape of the clusters all change the answer. The elbow and the silhouette choose $K$. A Gaussian mixture returns probabilities and can flag a thin density. Hierarchical clustering merges until a jump in the merge distances says where to cut. PCA keeps the directions of greatest variance: 98.2% of the ten people in one number, and 90% of the digit pixels in 21 numbers.
