# Chapter 10 - Uncertainty, Fairness and Causality

A fitted number is not the whole result. This lecture asks how far to trust a number computed from a sample, where bias enters a decision, and why a correlation is not a cause.

The running sample is the eruptions of Old Faithful: 272 durations, in minutes.

## Two kinds of uncertainty

A line forecasts the wait until the next eruption from the length of the last one. Last eruption 4.3 minutes:

$$
33.47 + 10.73 \times 4.3 = 79.6 \text{ min}
$$

reported as 80 min. The standard deviation of eruptions around the line is 5.91 min, so most waits fall in an error bar from 68 to 92 min.

Those are two different uncertainties.

- The **spread of individual eruptions** does not shrink when you collect more eruptions. It is 5.91 min at every sample size.
- The **spread of the fitted line** does shrink. Eight lines fitted to different samples disagree less as each sample grows.

More data removes the second. It does not remove the first.

![TwoKindsOfUncertainty](assets/TwoKindsOfUncertainty.png)

The scatter of eruptions around the line stays wide as the sample grows. The fitted lines themselves pull closer together. More data shrinks only the second spread.

## Standard deviation and standard error

The **standard deviation** is how far one eruption usually lies from the mean. The **standard error** is how far a sample mean usually lies from the population mean. The standard error shrinks as the sample grows.

For $n$ independent draws,

$$
\mathrm{SE} = \frac{\sigma}{\sqrt{n}}
$$

The population model matched to the 272 eruptions has $\sigma = 1.139$ min. Then:

| $n$ | SE |
| --- | --- |
| 15 | $1.139 / \sqrt{15} = 0.294$ |
| 25 | $1.139 / 5 = 0.228$ |
| 30 | $1.139 / \sqrt{30} = 0.208$ |
| 100 | $1.139 / 10 = 0.114$ |

One sample of 15 eruptions has mean 3.09 min. Its own standard deviation, 1.17 min, describes those 15 eruptions. The 2,000 sample means have standard deviation 0.297 min, close to the formula's 0.294. The means follow a normal curve once $n$ is large, about 30, even when single draws do not. That is the central limit theorem. It holds for the eruptions, for bus waits, and for a fair die.

Why the square root: independent draws add their variances, so $n$ draws hold $n$ copies of $\sigma^2$. The mean divides the sum by $n$, and so divides the variance by $n^2$. The standard error is the square root of that.

## A confidence interval for a mean

The 272 eruptions have mean 3.488 min and sample standard deviation $s = 1.141$ min.

$$
\mathrm{SE} = \frac{1.141}{\sqrt{272}} = 0.069
$$

A 95% interval uses $z = 1.96$, because the middle 95% of the standard normal lies between $-1.96$ and $1.96$.

$$
\text{margin} = 1.96 \times 0.0692 = 0.1356
$$

$$
3.4878 \pm 0.1356 = [3.352,\ 3.623]
$$

The interval is wider when the spread is larger, when the level is higher, and when the sample is smaller.

| Level | $z$ | Interval |
| --- | --- | --- |
| 90% | 1.645 | $[3.374,\ 3.602]$ |
| 95% | 1.960 | $[3.352,\ 3.623]$ |
| 99% | 2.576 | $[3.310,\ 3.666]$ |

What 95% confident means: each sample gives a new interval, and the true mean stays fixed. About 95% of intervals built this way cover the mean. On the slide, 19 of 20 do. Over 10,000 samples of 30, 94.1% covered the mean, 0.9 points under 95%, because $s$ stands in for $\sigma$.

One interval is not a probability that $\mu$ landed inside it. $\mu$ is fixed. The interval is the thing that moves from sample to sample.

`x.std(ddof=1)` is the sample standard deviation. The default `ddof=0` divides by $n$ instead of $n - 1$.

## The bootstrap

The formula above is for a mean. The **bootstrap** gives an interval for any statistic, including a median.

1. Draw 272 eruptions from the 272, with replacement.
2. Recompute the statistic.
3. Repeat, 1,000 times.
4. The middle 95% of those 1,000 values is the interval.

The median of the 272 is 4.000. The bootstrap interval for the median is $[3.833,\ 4.100]$. The bootstrap interval for the mean, $[3.354,\ 3.623]$, agrees with the formula's $[3.352,\ 3.623]$.

One resample of the slide drew 170 distinct eruptions, left 102 never drawn, and drew one eruption 4 times. The method costs 1,000 recomputations, and it is unreliable for a very small sample. Another seed moves the ends slightly. More resamples move them less.

![BootstrapResample](assets/BootstrapResample.png)

A resample draws the same eruptions again, with repeats. Each draw gives a new median. The middle 95% of those medians is the bootstrap interval.

### A band around a model

Refit the model on 200 bootstrap samples of the first 40 eruptions. At each duration, the middle 95% of the 200 predictions is a confidence band for the fitted curve. The band is narrow where the data are, and it widens past the last eruption, at 4.83 min. The band is about the fitted curve. Single eruptions still scatter by about 5.9 min, and 26 of the 40 eruptions fall outside the band.

### A network's uncertainty

**Monte Carlo dropout** leaves dropout on at prediction time and runs 50 passes. Each pass drops a different random set of units, so the 50 predictions disagree. Their standard deviation is the model's uncertainty. On the slide that standard deviation is 0.85 inside the data and 5.74 past the end of the data. The data run from 1.6 to 5.1 min. Inside that range five networks predict waits from 78.3 to 79.1 min. Past it, five predictions run from 88.9 to 94.4 min.

A **deep ensemble** trains several networks from different random starts. They agree where the data are and disagree away from the data. Single eruptions still scatter by about 5.9 min either way.

## Fairness

Bias enters a system at several points: what was collected, how it was labeled, what the model was trained to optimize, and how the score is turned into a decision.

The slides' examples:

- Women are 27 of 100 US CEOs, and 11 of 100 top image results for a CEO search. The gap is 16 per 100.
- On a balanced test set of 1,270 faces, the gender classifiers' errors are highest for darker female faces, up to 34.7%. One overall accuracy hides that. Measure every group separately.
- Photos used to train image classifiers are not spread evenly over countries. Of photos with a known country, 32 per 100 are from the United States and 2 per 100 from India.

### One loan rule, two groups

24 applicants, 12 in group A and 12 in group B. Approve when the score is at least 0.5.

| | Group A | Group B |
| --- | --- | --- |
| Would repay | 8 of 12 | 4 of 12 |
| Approved | 7 of 12 = 0.58 | 3 of 12 = 0.25 |
| Accuracy | 9 of 12 = 0.75 | 9 of 12 = 0.75 |
| True positive rate | 6 of 8 = 0.75 | 2 of 4 = 0.50 |
| False positive rate | 1 of 4 = 0.25 | 1 of 8 = 0.125 |

Equal accuracy hid an unequal true positive rate.

- **Accuracy parity.** The two groups have the same accuracy. Here both are 0.75.
- **Equal opportunity.** The two groups have the same true positive rate. Here they do not: 0.75 against 0.50.
- **Equalized odds.** The two groups have the same true positive rate and the same false positive rate.
- **Disparate impact.** The ratio of approval rates. $0.25 / 0.58 = 0.43$. The four-fifths rule asks for a ratio of at least 0.8. This rule fails it.

![FairnessMetrics](assets/FairnessMetrics.png)

Both groups have accuracy 0.75. Group B's true positive rate is 0.50 against group A's 0.75, so equal accuracy hid the unequal catch of people who would repay.

### The metrics conflict

A group's approval rate is fixed by its two error rates and its repayment rate:

$$
\text{approval rate} = \mathrm{TPR} \times p + \mathrm{FPR} \times (1 - p)
$$

Group A, with $p = 8/12$:

$$
0.75 \times 0.67 + 0.25 \times 0.33 = 0.58
$$

Give group B the same TPR and FPR, at threshold 0.42. Group B has $p = 4/12$:

$$
0.75 \times 0.33 + 0.25 \times 0.67 = 0.42
$$

B's approval rate becomes 5 of 12 = 0.417, and the counts are TPR 0.75 and FPR 0.25. Equalized odds holds. Equal approval rates do not.

Move B's threshold to 0.30 instead. Approvals become 7 of 12 in both groups, so the approval rates match, and B's false positive rate rises to 0.50.

No pair of thresholds meets all four criteria, unless the groups repay at the same rate or the classifier is perfect. The gap between the approval rates is

$$
(\mathrm{TPR} - \mathrm{FPR}) \times (p_A - p_B) = 0.50 \times \frac{4}{12} = 0.167
$$

when both groups have TPR 0.75 and FPR 0.25. The gap is zero only if the repayment rates are equal, or if TPR equals FPR.

### Reducing the imbalance

A training set of 1,000 faces with 970 common and 30 rare produces a model that misses the rare faces. Collect more of the rare group, or resample. A rare face among 29 others gets weight $1/30$. A rare face among 3 others gets weight $1/4$, which is 7.5 times as large. On the simulation, drawing the rare faces more often raises their share of a batch from 3 of 100 to 14 of 100.

## Causality

Correlation is not a cause. On 45 users, time on the site and purchases have correlation $r = 0.85$. Split the users by a third variable, how engaged they already were, and the correlation inside each level falls below 0.1: 0.05, 0.04 and 0.08. The third variable, a **confounder**, created the correlation.

### A coupon that looked like a cause

A store sent a coupon to 1,000 customers and 200 bought, 20%. Of 1,000 customers who got no coupon, 100 bought, 10%. The ratio is 2.

The two groups were not alike. The coupon group was 900 loyal customers and 100 new ones. The no-coupon group was 100 loyal and 900 new. Loyal customers buy more often either way. Of the 200 purchases, 180 would have happened without the coupon. The coupon caused 20, not 100. Within each type the coupon adds 1 point for loyal customers and 11 points for new ones. For the 1,000 coupon customers the comparison is 200 against 180, a factor of 1.11, not 2.

![ConfoundingCoupon](assets/ConfoundingCoupon.png)

The coupon group is mostly loyal customers, who buy more either way. Compare like with like and the coupon's effect is 20 purchases, not the raw gap of 100.

### A randomized trial

A coin decides who gets the coupon. 2,000 customers, half loyal and half new, split 50 : 50 into coupon and no coupon.

- No coupon: $500 \times 0.19 + 500 \times 0.09 = 140$ of 1,000, so 14%.
- Coupon: $500 \times 0.20 + 500 \times 0.20 = 200$ of 1,000, so 20%.

The effect is $20\\\% - 14\\\% = 6$ percentage points. Half the customers are loyal, with a 1 point effect, and half are new, with an 11 point effect: $(1 + 11) / 2 = 6$.

Randomization makes the two arms alike, including in variables you did not measure. The gap is then the coupon's effect.

### Uplift

Predicting who will buy is not the same question as predicting whether the coupon changes the purchase. A customer who will buy anyway has a high purchase probability and a low **uplift**.

A **T-learner** fits one model on the coupon arm and one model on the no-coupon arm, then subtracts.

| Customer | With coupon | Without | Uplift |
| --- | --- | --- | --- |
| loyal | 0.20 | 0.19 | $+0.01$ |
| new | 0.20 | 0.09 | $+0.11$ |

The same 1,000 coupons, sent to 900 loyal customers and 100 new ones, cause

$$
900 \times 0.01 + 100 \times 0.11 = 20
$$

extra purchases. Sent to 1,000 new customers, they cause $1{,}000 \times 0.11 = 110$, which is 5.5 times as many. Send the coupon where it changes the outcome.

![UpliftModeling](assets/UpliftModeling.png)

Both kinds of customer buy at 0.20 with the coupon. The loyal customer was already at 0.19 without it, so the coupon adds 0.01. The new customer was at 0.09, so the coupon adds 0.11.

An **S-learner** fits one model with the coupon as a second input, predicts once with the coupon set to 1 and once with it set to 0, and subtracts. With more inputs, age or past purchases, the same code gives each customer an uplift of their own.

![FourKindsOfCustomer](assets/FourKindsOfCustomer.png)

A persuadable customer buys only if the coupon arrives. A sure thing buys either way. Spend the coupon on the persuadable customers, not on everyone with a high chance of buying.

> [!IMPORTANT]
> A 95% confidence interval does not say that this one interval has a 95% chance of containing $\mu$. The mean is fixed. The claim is that 95% of intervals built this way cover it. And a gap between two groups of customers is the coupon's effect only after the groups have been made comparable, by a randomized trial or by accounting for the confounder.

## What this chapter was for

The standard deviation of the eruptions stays at about 1.14 min however many you collect. The standard error of the mean shrinks with $\sqrt{n}$. The 272 durations give a 95% interval $[3.352,\ 3.623]$ for the mean, and the bootstrap gives $[3.833,\ 4.100]$ for the median. A model's band and a network's dropout spread are about the fit, and individual outcomes still scatter around it.

Equal accuracy can hide unequal error rates. Equal error rates force unequal approval rates when the groups repay at different rates. A correlation of 0.85 disappeared inside each level of a confounder. The coupon looked like a doubling and caused 20 purchases out of 200. The randomized trial measured $+6$ points, and the uplift was $+0.01$ for a loyal customer and $+0.11$ for a new one.
