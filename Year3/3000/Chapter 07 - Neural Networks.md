# Chapter 07 - Neural Networks

A neural network is built from simple units. One unit multiplies each input by a weight, adds a bias, and passes the sum through an activation. Layers of those units, with a nonlinear activation between them, can draw a boundary that one unit cannot.

## One unit

The inputs are $x_1, x_2, \ldots$. Each has a weight. The **pre-activation** is the weighted sum plus the bias:

$$
a = w_1 x_1 + w_2 x_2 + \cdots + b
$$

A positive bias raises $a$. A negative bias lowers it. The **activation** $\varphi$ turns $a$ into the unit's output. The sigmoid is

$$
\varphi(a) = \frac{1}{1 + e^{-a}}
$$

On the slide, $w_1 = -0.23$, $w_2 = 0.41$, $b = 0$, and the input is $(1, 0)$:

$$
a = (-0.23) \times 1 + 0.41 \times 0 + 0 = -0.23, \qquad \mathrm{sigmoid}(-0.23) = 0.44
$$

The unit leans toward 0. Raise the bias to 1 and the same input gives $a = 0.77$ and output 0.68, a lean toward 1. The pre-activation and the post-activation are different numbers. Report which one you mean.

![OneUnitWeights](assets/OneUnitWeights.png)

The unit multiplies each input by its weight, adds the bias, and passes $-0.23$ through the sigmoid. The output 0.44 is a lean, not yet a label.

## What one unit can separate

A **perceptron** uses a step: output 1 when the pre-activation is at least 0, else 0. The step is a linear classifier. Its boundary is the line $a = 0$.

OR is 0 only at $(0, 0)$. The weights $w_1 = 1$, $w_2 = 1$, $b = -0.5$ put the boundary at

$$
x_1 + x_2 - 0.5 = 0
$$

and the perceptron gets 4 of the 4 rows right.

XOR is 1 when the inputs differ. The 1s sit on opposite corners, and no straight line puts all four rows on the correct side. Trying every weight on a grid of 41 values each is $41 \times 41 \times 41 = 68{,}921$ lines, and none of them works.

![XorNoSingleLine](assets/XorNoSingleLine.png)

The two 1s of XOR sit on opposite corners. Every line that separates one pair puts another pair on the wrong side.

### A hidden layer

Two hidden units, then one output:

$$
h_1 = \mathrm{step}(x_1 + x_2 - 0.5)
$$

$$
h_2 = \mathrm{step}(x_1 + x_2 - 1.5)
$$

$$
\hat{y} = \mathrm{step}(h_1 - h_2 - 0.5)
$$

$h_1$ asks whether at least one input is 1. $h_2$ asks whether both are 1. The output is 1 when the first is true and the second is not. The four inputs become $(0, 0)$, $(1, 0)$, $(1, 0)$ and $(1, 1)$ in the hidden layer, and the output gets 4 of 4 right.

![HiddenLayerSolvesXor](assets/HiddenLayerSolvesXor.png)

$h_1$ is 1 when at least one input is 1. $h_2$ is 1 only when both inputs are 1. The output is 1 when the first is true and the second is not, and the table gets 4 of 4.

### Counting parameters

The network is **fully connected**: each unit feeds every unit of the next layer. A layer with 2 inputs and 2 units has $2 \times 2 + 2 = 6$ parameters. The output unit adds $2 \times 1 + 1 = 3$. The 2-2-1 network has 9 parameters. The input layer has none.

### Activations

| Activation | Range | Where it is used |
| --- | --- | --- |
| Sigmoid | 0 to 1 | a probability for two classes |
| Tanh | $-1$ to 1 | a hidden layer, centered at 0 |
| ReLU, $\max(0, a)$ | 0 upward | the usual hidden-layer activation |
| Softmax | probabilities that sum to 1 | more than two classes |
| Identity | the pre-activation itself | a regression output |

The hidden layers can stay ReLU while only the output activation changes. A junk score passed through a sigmoid becomes $P(\text{junk}) = 0.44$, below 0.5, so not junk. Three scores passed through softmax become 0.665, 0.245 and 0.090, and they sum to 1.

A network of identity units is one weighted sum. Two layers collapse:

$$
3(2x + 1) - 4 = 6x - 1
$$

Put a ReLU between them and the function bends, at $x = -0.5$. Without a nonlinear activation, extra layers do not add a bend.

![HiddenUnitAddsABend](assets/HiddenUnitAddsABend.png)

Each hidden ReLU unit adds one bend. With 4 units the largest miss on this curve is 0.07. More units can follow the curve more closely.

## How a network learns

The loss on these four OR rows is the mean cross-entropy. At the start the four surprises are 0.693, 0.509, 0.815 and 0.607, and the mean is 0.656.

### Forward pass

Take the row $x = (1, 0)$ with target $y = 1$, and the unit from the start of the lecture.

$$
a = -0.23, \qquad \hat{y} = 0.4428, \qquad L = -\ln(0.4428) = 0.815
$$

The error is $\hat{y} - y = 0.44 - 1 = -0.56$. The prediction is too low.

### Backward pass

**Backpropagation** sends the error from the loss back to every weight, using the chain rule. For a sigmoid unit trained with cross-entropy, the slope of the loss with respect to the pre-activation is exactly the error $\hat{y} - y$. The two slopes multiply and cancel to $-0.56$.

A weight's gradient is that error, times the input that weight multiplies:

$$
\frac{\partial L}{\partial w_1} = -0.56, \qquad \frac{\partial L}{\partial w_2} = 0, \qquad \frac{\partial L}{\partial b} = -0.56
$$

$w_2$ multiplies $x_2 = 0$, so its gradient is 0. A nudge of 0.01 to $w_1$ changes the loss by about $-0.0056$, which matches the gradient $-0.56$.

### One update

With learning rate $\alpha = 0.1$:

$$
w_1 \leftarrow -0.23 - 0.1 \times (-0.56) = -0.174
$$

The bias moves by the same $+0.056$. $w_2$ does not move. The prediction rises from 0.44 to 0.47, and the loss on this row falls from 0.815 to 0.754.

One pass over the 4 rows, 4 updates, is an **epoch**. Training starts with 2 of 4 rows correct. All four are correct at epoch 48. The mean loss is 0.262 at epoch 50 and 0.058 at epoch 400. The fitted weights are about $w = (4.93,\ 4.95)$ and $b = -1.96$, and the four outputs are 0.12, 0.95, 0.95 and 1.00.

### The error reaches a hidden layer

The same rule holds at every layer. The gradient of a weight is the error arriving at its unit, times the value that weight multiplies.

On the 2-2-1 network the output is 0.5383 and the target is 1, so the output error is $0.538 - 1 = -0.462$. That error, passed back through the hidden units, gives gradients $-0.065$ and $+0.046$ on the two weights that see $x_1 = 1$. The weights that see $x_2 = 0$ get gradient 0. One update with $\alpha = 0.1$ raises the prediction from 0.538 to 0.547.

![BackpropThroughHidden](assets/BackpropThroughHidden.png)

The output error $-0.462$ is sent back through the hidden units. The two weights that see $x_1 = 1$ get gradients $-0.065$ and $+0.046$. A weight that sees $x_2 = 0$ gets gradient 0.

## Training in practice

### Inputs

A category becomes one 0/1 column per value. Exactly one of those columns is 1 in each row. Coding London as 1, Toronto as 2 and Ottawa as 3 claims an order and distances that do not exist. Scale the numeric columns so that no feature dominates.

### Learning rate

Start a weight at 4 and step toward 0.

| $\alpha$ | What the weight does |
| --- | --- |
| 0.05 | multiplied by 0.9 each step. After 20 steps it is still 0.49. Too slow. |
| 0.4 | multiplied by 0.2 each step. At step 4 it is 0.01. |
| 1.1 | multiplied by $-1.2$ each step. It overshoots and grows: 4, $-4.8$, 5.76, $-6.91$, 8.29. |

Try several rates, or use an adaptive optimizer such as Adam, which changes the step as training proceeds.

### Mini-batches

A full batch uses all 1,000 rows and makes 1 exact update per epoch. A mini-batch of 100 rows makes 10 noisy updates per epoch. After the same 5,000 rows read, the full batch has made 5 updates and the mini-batch has made 50. The mini-batch reaches a lower loss sooner. The usual batch is 32 to 256 rows, which a GPU can run at once.

### Overfitting, and four ways to reduce it

On 150 training digits the training loss falls toward 0 while the validation loss, on 360 new digits, falls and then rises. The weights at that point have memorized the training digits.

![OverfittingTrainingCurves](assets/OverfittingTrainingCurves.png)

Training loss keeps falling. Validation loss falls, then rises. The gap between the curves is the network memorizing the training digits.

- **Early stopping.** Keep the weights of the epoch with the lowest validation loss. On the slide that is epoch 64, validation loss 0.245, rather than the later 0.378. Wait a **patience** of 10 epochs with no new low, then go back. The loss can stall and fall again: here it stalls at epochs 47 to 51, and a patience of 5 would stop at 51 and miss the later drop. Training stops at epoch 74 and returns to epoch 64.
- **L2 penalty.** Large weights cost extra. The largest weight is 0.79 rather than 2.62, and the validation loss is 0.269 rather than 0.378.
- **Dropout.** During training, each hidden unit is set to 0 with probability $p$. The kept units are multiplied by $1/(1-p)$ so the next layer sees the same total. With 12 hidden units and $p = 0.5$, 6 units stay on and each is doubled, and the next unit still receives 12. At prediction every unit is on. Validation loss falls to 0.220.

![DropoutPredictionScale](assets/DropoutPredictionScale.png)

Training drops half the units and doubles the ones that stay, so the next layer still receives 12. At prediction every unit is on and nothing is scaled.
- **Data augmentation.** Shift a training image of a 3 by one pixel. The label stays 3. Four shifts make four new training examples and collect nothing. Do not turn a 6 by 180 degrees: it reads as a 9, and the label still says 6. Augmentation brings the validation loss from 0.378 to 0.308.

![DataAugmentationShifts](assets/DataAugmentationShifts.png)

A one-pixel shift of a 3 is still a 3, so the label stays. Turning a 6 by 180 degrees makes a 9 while the label still says 6, and that example teaches the wrong thing.

> [!WARNING]
> A 180 degree turn of a 6 produces an image that reads as 9 while the label still says 6. An augmentation is allowed only when the label stays true.

## Digits

An 8 by 8 digit has pixel values from 0 to 16. Flatten the rows end to end: 64 inputs. A color image would have three numbers per pixel.

![ImageAsGridOfNumbers](assets/ImageAsGridOfNumbers.png)

Each pixel is one number. Flattening the 8 rows gives 64 inputs. Neighbors that touched in the picture sit 8 places apart in the vector, so the network has to learn that they belong together.

The network on the slides is 64 inputs, 32 hidden ReLU units, and 10 softmax outputs.

$$
(64 \times 32 + 32) + (32 \times 10 + 10) = 2{,}080 + 330 = 2{,}410
$$

On 360 test images it reads 349 correctly, accuracy 0.969. One unclear 8 is given probability 0.85 of being an 8 and 0.13 of being a 9.

A classical model learns only the last step, from features a person chose. The hidden layer learns its own features from the pixels.

```python
from sklearn.neural_network import MLPClassifier

net = MLPClassifier(hidden_layer_sizes=(32,), activation="relu",
                    solver="adam", max_iter=300, random_state=0)
```

The split is 60 / 20 / 20 of the 1,797 digits: 1,077 training, 360 validation, 360 test. Pixels are divided by 16. The printed result is validation accuracy 0.975 and test accuracy 0.969.

Early stopping inside scikit-learn holds out 20% of the 1,077 training rows.

| Setting | Epochs | Validation | Test |
| --- | --- | --- | --- |
| patience 10 | 75 | 0.935 | 0.917 |
| patience 30 | 212 | 0.968 | 0.969 |
| L2 `alpha` 0.0001 | 300 | | 0.969, squared weights 275 |
| L2 `alpha` 1.0 | 300 | | 0.961, squared weights 86 |

Patience 10 stops too soon. Patience 30 reaches the same test accuracy in 212 epochs. A strong L2 penalty shrinks the weights and costs a little test accuracy.

Keras builds the same 64-32-10 network layer by layer. PyTorch leaves the loop to you: clear the old gradients, run the forward pass, compute the loss, call backpropagation, and step the optimizer. Both report 2,410 parameters. The PyTorch run on the slide also scores 0.969.

## What this chapter was for

One unit is a weighted sum and an activation. One perceptron draws a straight boundary and fails on XOR. A hidden layer with a nonlinear activation fixes that, and without the nonlinearity the layers collapse into one line. Training is a forward pass, a loss, backpropagation, and a small step. The learning rate, the batch size, early stopping, the L2 penalty, dropout and augmentation are what make that loop usable. The 64-32-10 digit network has 2,410 parameters and reads 349 of 360 test images.
