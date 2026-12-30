# 15 · Give the tune a name

This tune is long, and you'll need it several more times. Give it a name, and you won't have to type it out each time:

[[code 1]]

It sounds exactly the same. `tune` now stands for that whole line.

## How to read this code

```text
function tune() {        pick a name, tune
  return phin.play(…)    what tune stands for
}                        ends here
```

From now on, writing `tune()` has the same effect as writing out the line inside it. The braces `{ }` hold the contents. `return` hands over whatever comes after it, and without it there's no sound. The parentheses `()` at the end are required too.

Code written this way is called a **function**.

## Leave a part open to change

Sometimes the same tune needs a different ending. Put a name inside the parentheses, and fill it in when you use the function:

[[code 2]]

`last` holds a place for the ending. Write `tune('3 21 1 ~')`, and `last` is `3 21 1 ~`, joined to the end of the tune. Write `tune('4 3 5 _')`, and the ending is `4 3 5 _` instead, with no need to retype the rest. (Leave a space before the quote in `_  '`. Otherwise the `_` joins the `3` after it, and the two become one beat.)

The `+` here goes **outside** the quotes. It joins two pieces of text.

## Now try it

Give the drums a name too. To play three instruments together, wrap them in `stack( )`, with commas between them:

[[code 3]]

The bottom three lines are now `beat()`, `khaen.drone()` and `tune()`, so you can see at a glance what the song is made of. To change the drums, edit only what's inside `beat()` above.

Then switch to your own music. Open the box above and press **Use my tune and drums**. Your tune from lesson 14 goes into `tune()`, and your drums from lesson 7 go into `beat()`.

## Key points

- `function name() { return … }` names a piece of music. After that, `name()` plays it.
- `stack( )` plays several instruments together.
