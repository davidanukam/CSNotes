# Chapter 09 - Deep Learning and Generative AI

Chapter 7's network was deep in the modest sense that it had a hidden layer. This lecture is about networks whose layers learn their own features from raw data, and about models that learn what the data looks like well enough to create a new example.

A classical model learns the last step, from features a person chose. An 8 by 8 digit can be described by hand: ink in the top half 0.56, closed loops 0, width 6 pixels. A deep network is trained **end to end**. The pixels go in, the label comes out, and the layers in between decide what to measure.

On the small digit set the gain from depth is small. Logistic regression scores 347 of 360, a random forest and the Chapter 7 dense network each score 349 of 360, and the convolutional network below scores 350 of 360. All of them sit within 3 test images. Depth pays when the raw input is a photo, a sentence, or a sound, and no one wants to invent the features.

## Convolution

A dense layer reads every pixel. A 100 by 100 image gives one dense unit 10,000 weights. A 3 by 3 patch gives it 9. The convolution reads a patch, and the same patch weights are reused at every position.

### One patch

The filter is a 3 by 3 grid of weights the network learns, plus one bias. Multiply the patch by the filter, cell by cell, add the 9 products, and add the bias.

The top-edge filter is

$$
\begin{bmatrix} -1 & -1 & -1 \\ 0 & 0 & 0 \\ 1 & 1 & 1 \end{bmatrix}
$$

On the handwritten 3, the patch at rows 6 to 8 and columns 3 to 5 has bottom row $7 + 16 + 16 = 39$ and top row $0 + 0 + 0 = 0$. With bias 0,

$$
z = 39 - 0 = 39
$$

$z > 0$ means a top edge: ink below, white above. A negative value marks the opposite edge.

![OneConvolution](assets/OneConvolution.png)

The filter sits on one patch of the 3. The bottom of that patch is ink and the top is blank, so the nine products add to 39. That 39 means a top edge.

### The feature map

An 8 by 8 image and a 3 by 3 filter give $8 - 3 + 1 = 6$ positions per row, a 6 by 6 map. The 39 sits at row 6, column 3 of that map. Move the patch one pixel right and the 39 moves one column right. **Weight sharing** means the same 9 weights and 1 bias are used everywhere: 10 parameters, for an image of any size.

The full map of this filter on the 3 is

```text
[[  1  -11  -12  -17   -7   -6]
 [ -21  -27  -17   -4    3   -2]
 [  -7   -9  -18   -8    4   13]
 [   0   -7  -23  -21   -6   10]
 [   3   14   16   14   -1   -3]
 [   7   23   39   25    0  -16]]
```

ReLU sets the negative values to 0. Eight learned filters produce 8 maps. Each filter has 9 weights and 1 bias, so the layer has $8 \times 10 = 80$ parameters.

![SlidingTheFilter](assets/SlidingTheFilter.png)

The same 9 weights slide across the image. The 39 moves with the patch, and the map records where that top edge was found.

### Padding, stride, pooling

**Padding** adds a ring of zeros around the image so the filter can sit on the edge pixels. With padding 1, an 8 by 8 image and a 3 by 3 filter keep an 8 by 8 map: $8 + 2 - 3 + 1 = 8$.

**Stride** is how far the filter moves. Stride 1 moves one pixel and gives 6 positions per row. Stride 2 jumps two pixels and gives 3 positions per row, 9 numbers instead of 36. Stride 2 never visits the patch that produced the 39, so that 39 is lost. A reduction that keeps the largest value can keep it.

**Max pooling** splits the map into 2 by 2 blocks and keeps the largest value in each block. The 6 by 6 map becomes 3 by 3. The 39 stays. Mean pooling of one block on the slide is $94 / 4 = 23.5$. Pooling has no parameters.

![StrideAndPooling](assets/StrideAndPooling.png)

Max pooling keeps the largest value in each 2 by 2 block. The 39 stays in the smaller map, so the top edge is still found. Mean pooling of that same block is 23.5.

A layer-1 unit sees 3 by 3 pixels. A second 3 by 3 layer sees 5 by 5 of the image. A 2 by 2 pool between them doubles what every later layer sees. The dense layer at the end sees all 64 pixels.

### The digit CNN

| Layer | What it does | Parameters |
| --- | --- | --- |
| convolution, 8 filters, padding, ReLU | 8 maps of 8 by 8 | $8 \times (9 + 1) = 80$ |
| 2 by 2 max pool | maps of 4 by 4 | 0 |
| convolution, 16 filters, padding, ReLU | 16 maps of 4 by 4 | $16 \times (3 \times 3 \times 8 + 1) = 1{,}168$ |
| 2 by 2 max pool | 16 maps of 2 by 2 | 0 |
| flatten, dense, softmax | 64 numbers to 10 scores | $10 \times (64 + 1) = 650$ |

$$
80 + 1{,}168 + 650 = 1{,}898
$$

Trained on the same 1,077 digits as the Chapter 7 network, it reads 350 of 360 test images, accuracy 0.972. Move the test images by 1 pixel and the dense network suffers more: 38 of the 64 pixels change value, and a dense unit treats each pixel as a separate input. The convolution sees the same edge one pixel over.

![WholeConvolutionalNetwork](assets/WholeConvolutionalNetwork.png)

The digit goes through two convolutions and two pools, then a dense layer turns the last maps into 10 scores. Each pool halves the map, and the filter count doubles.

A color image has 3 channels. A 5 by 5 filter on a 7 by 7 color image has $5 \times 5 \times 3 = 75$ weights and 1 bias, 76 parameters, and $7 - 5 + 1 = 3$ positions per row. Twenty such filters have $20 \times 76 = 1{,}520$ parameters.

## ImageNet and transfer

ImageNet's contest set is 1.2 million labeled photos in 1,000 classes. Top-5 error fell from 25.8% to 16.4% and then to 3.57% in three years, as depth went from 8 layers to 152. ResNet, 152 layers, scored 3.57%, below the human error of 5.1% quoted on the slide.

**Transfer learning** borrows a network trained on ImageNet. Freeze its layers and train a new last layer for your classes. The error from your examples stops at the frozen layers. ResNet-18 has 11,689,512 parameters. A new last layer from 512 features to 10 classes has $512 \times 10 + 10 = 5{,}130$ trainable parameters, and 11,176,512 stay frozen. Unfreezing the last block adds 8,393,728 more parameters to train. Each photo is resized to 224 by 224 first.

Train from scratch when you have enough labeled examples of your own. Borrow a network when you do not.

## Sequences

In a sequence task the input length and the output length can differ. The slides' examples: 90 video frames in 3 seconds, 2.4 seconds of sound for 6 spoken words, 53 pen positions.

A word becomes a vector. The slides use 4 numbers per token, so a sentence of 6 tokens is a 6 by 4 table. Word2vec and GloVe are named as ways those vectors are learned.

### Recurrence

A recurrent network reads one token at a time and passes a memory to the next step. Every step uses the same weights, so one set of weights reads a sentence of any length. Step 50 waits for the 49 steps before it.

The error signal that trains an early step is multiplied once per later step. A factor of 0.9 per step shrinks it toward 0. That is the **vanishing gradient**: the early words barely learn. A factor of 1.1 per step grows it instead. An LSTM is the gated recurrent cell named in the reading. The lecture's fix for long sequences is attention.

### Attention

**Self-attention** lets each word decide which other words matter for it. Each pair of words gets a score. Softmax turns one word's scores into weights that add to 1. On the slide, one weight is $e^{4} / 89.7 = 0.61$, and 89.7 is the sum of $e^{\text{score}}$ over the 12 words. Twelve words give $12 \times 12 = 144$ weights, and every pair is scored at once. No step waits for the step before it.

A **transformer** stacks attention blocks. The original transformer stacks each block 6 times. An encoder reads the input. A decoder writes the output, and while it writes it looks back at the encoder's words. The translation on the slide is "J'aime la science des données".

![TransformerAttention](assets/TransformerAttention.png)

The encoder reads the whole input with attention. The decoder writes one token at a time and looks back at the encoder while it writes.

## Generative models

A **discriminative** model answers a question about an input: $P(3 \mid x)$. A **generative** model learns what the data looks like, and it can create a new example. The boundary of a classifier is where $P = 0.5$. A generative model of the digit 3 puts high density on the images that look like a 3, and a new point drawn from that density is a new 3.

### Autoencoder

An **autoencoder** compresses an input and rebuilds it. The encoder squeezes 64 pixels into 2 numbers. The decoder rebuilds the 64 pixels. The loss is the squared difference between the input and the rebuild. No labels are used. A code of 2 numbers forces the network to keep what the digits have in common.

The handwritten 3 on the slide has code $z = (-9.66,\ -8.81)$. The rebuild's loss on that slide is $1.22 / 64 = 0.019$. A nearby code, $(-6.59,\ -7.30)$, has a nearest test image that is a 3, at distance 0.17. Decode a point of your choosing and the decoder draws a digit that was not in the training set.

![AutoencoderSqueeze](assets/AutoencoderSqueeze.png)

The encoder squeezes 64 pixels into 2 numbers. The decoder rebuilds the pixels from those 2 numbers. The loss compares the rebuild with the original, and no label is used.

![LatentSpaceDigits](assets/LatentSpaceDigits.png)

Each digit becomes a point in the 2-number code. A point between the training codes decodes to a digit that was not in the training set.

The trained 64-32-2-32-64 autoencoder has 4,354 parameters and a test mean squared error of 0.038. PCA down to 2 numbers scores 0.053 on the same comparison. The autoencoder's reconstruction is a little better, and unlike PCA it can decode a new code.

### A next-word model

Five sentences:

```text
the model learns from the data
the model passes the test
the students check the model
the data shapes the model
```

"the" is followed 10 times. The next word is "model" 4 times, "data" 3 times, "test" 2 times, and "students" once.

$$
P(\text{model} \mid \text{the}) = \frac{4}{10} = 0.4
$$

and the other three are 0.3, 0.2 and 0.1. Every sentence starts with "the", so $P(\text{the})$ at the start is 1. Multiply the probabilities along "the model learns from the data ." and the sentence has probability 0.02.

This is a **bigram** model: it looks at one previous word. A large language model computes the same kind of next-word probability from all the previous words.

### BERT, GPT, T5

- **BERT** is an encoder. It reads the whole input, in both directions.
- **GPT** is a decoder. It writes one token at a time. Chatbots are decoder-only: a prompt in, the reply one token at a time.
- **T5** is an encoder and a decoder, and it treats every task as text in, text out.

A token is about three quarters of a word. GPT-2, the model in the code section, has 124 million parameters in its smallest version and 1.5 billion in its largest, and it reads up to 1,024 previous tokens. GPT-4's size was not published. The slide's outside estimate is about 1 trillion parameters. These counts are orders of magnitude, and a synapse is not a parameter.

The code loads GPT-2 and continues a prompt, sampling each next token from its probability. Sampling writes different text on every run.

> [!NOTE]
> PCA and the autoencoder both squeeze a digit into a few numbers. PCA's map is a formula, so a new image is projected by multiplying. The autoencoder's encoder is a network, and its decoder can turn a new code back into pixels. On the 2-number digit test the autoencoder's squared error is 0.038 and PCA's is 0.053.

## What this chapter was for

A convolution reuses a small filter at every position. The top-edge filter scores 39 on the bottom stroke of the 3, max pooling keeps that 39, and the two-layer digit CNN has 1,898 parameters and test accuracy 0.972. Recurrence passes a memory along a sequence and struggles with long ones. Attention scores every pair at once. A generative model can create a new example: an autoencoder decodes a code, and a language model multiplies next-word probabilities.
