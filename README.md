# Boolean Battles

**Author:** Gavin Morris and Caiden Bordelon
**Topic:** Boolean Logic Gates

## Learning Objective

Evaluate the output of the seven basic logic gates (AND, OR, NOT, NAND, NOR, XOR, XNOR) from their circuit symbols and input values, quickly and accurately.

## Description

Boolean Battles is a survival arcade game. Each round shows a logic gate symbol, its inputs A and B (only A for NOT), and an unknown output Y. Pick the correct output before the timer runs out. The timer gets shorter as you go, so you have to know the truth tables by heart.

## How to Play

1. Press **Play**.
2. Read the gate and its inputs, then choose the output: click or tap **0** or **1**, or press **H** for 0 and **G** for 1.
3. You start with 100 HP. A wrong answer or a timeout costs 10 HP. The game ends at 0 HP.
4. Each correct answer is worth 100 points times your multiplier.
5. A streak of 3 gives 2x points and +25 HP. A streak of 5 gives 5x points and another +25 HP. A miss resets the streak.
6. You get 10 seconds per question at first. The limit drops by 1 second every 2 questions, down to 2 seconds.
7. Your best score, best streak, and most questions survived are saved in your browser.

**How to Play** on the main menu includes the full truth table for every gate.

## Technologies

- HTML (`index.html`), CSS (`style.css`), and plain JavaScript (`game.js`)
- SVG for the logic gate symbols
- No libraries, build step, or network access

To run it, open `index.html` in any browser.

## References

- Course lectures on Boolean algebra and logic design (CSC 3501).