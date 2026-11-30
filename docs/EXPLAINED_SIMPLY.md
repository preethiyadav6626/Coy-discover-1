# Coy Discover, explained like you are five

This page explains the whole project from the very first question ("why does this exist?") to the last ("how do I run it?"). No computer knowledge needed. Every hard word is explained in the little dictionary at the bottom.

---

## 1. The problem (why does this exist?)

Imagine you are in school and you like someone. You want to tell them, but you are scared:

- What if they do not like you back? Everyone will know, and that feels awful.
- What if _you_ find out that someone likes you, but you do not like them? Now it is awkward.

Many dating apps make this worse. Some show you a list of "people who liked you". That sounds nice, but it makes people feel judged, and it can make them feel pressured or embarrassed.

**The problem we want to solve:**

> People want to show interest in someone without the fear of being rejected in public, and without anyone being told "this person likes you" unless the feeling is shared.

## 2. The big idea (the one rule)

Think of a **secret admirer box** with a magic lock.

- You drop a note saying "I like you" into the box. Nobody can read it.
- The other person drops a note too.
- The box opens **only when both notes are inside**. Then both of you hear: _"It's a match!"_
- If only one note is inside, the box stays shut. Nobody ever learns about it.

That is our one rule:

> **Nobody ever finds out who liked them, until they like each other.**

Every part of the app is built to keep that promise.

## 3. Who uses it, and for what? (the use cases)

| Who                                  | What they want             | What the app does                            |
| ------------------------------------ | -------------------------- | -------------------------------------------- |
| Someone shy                          | To say "I like you" safely | Their like stays secret until it is shared   |
| Someone looking for friends or dates | To meet new people quickly | Shows one person at a time to swipe on       |
| Someone picky                        | To only see certain people | Lets them filter by age, city and interests  |
| Two people who liked each other      | To start talking           | Opens a private chat just for them           |
| Someone who feels unsafe or annoyed  | To make a person go away   | Lets them unmatch, block or report, silently |
| Anyone                               | To show their best self    | Lets them edit their own profile             |

## 4. What you can do in the app

Picture the app as a phone with four buttons at the bottom.

**Home.** An empty page, kept for the future.

**Discover.** This is the card game.

- You see one person on a card: a picture, their name, age, a short "about me", their city and their hobbies.
- Swipe the card **right** (or press the heart, or the right arrow key) = "I like you".
- Swipe the card **left** (or press the X, or the left arrow key) = "No thanks".
- Once you swipe someone, they never come back. (You do not want the same cards again and again.)
- If you run out of people, you see a friendly "You've seen everyone!" message.
- The **Filters** button lets you say "only people aged 22 to 25" or "only people who like cooking".
- Under the card, **Report or block** lets you hide someone for good.

**Matches.** Your list of people who like you back.

- A small number on the button tells you how many messages you have not read yet.
- Tap a person to open a chat.

**Chat.** A private room for two.

- Type a message and press the paper-plane button.
- Messages stay saved, even if you close the page and come back later.
- The three dots at the top let you **unmatch** (end the match and delete the chat), **block**, or **report**.

**Profile.** Your own card. Change your name, age, bio, city, college, hobbies and picture, then press Save.

### The "It's a Match!" moment

When you press like on someone who already liked you, the screen says **It's a Match!** with confetti-style sparkles. From there you can keep swiping or press **Send a message**.

## 5. How the secret stays secret (the clever part)

Here is what happens when you press the heart, in small steps:

1. Your like is written into a notebook (the database).
2. The app peeks into the notebook and asks one question: _"Did this person already like me?"_
3. If **no**: nothing visible happens. You just see the next card. The other person is told nothing.
4. If **yes**: the app writes down a "match" for both of you and shows "It's a Match!".

Three safety tricks make sure the secret never leaks:

- **No "who liked me" list exists.** There is simply no part of the app that can show it. You cannot find it by clicking around, and you cannot find it by looking at the data the app sends.
- **One careful step.** Steps 1 to 4 happen as a single unbreakable action (called a _transaction_), so two people pressing like at the very same second still end up with exactly one match.
- **Silent tools.** Unmatch, block and report never send a message to the other person.

## 6. How the app is built (the restaurant)

A restaurant is the easiest way to picture it:

| In the restaurant            | In our app                      | What it does                                                      |
| ---------------------------- | ------------------------------- | ----------------------------------------------------------------- |
| The **dining room and menu** | The website (Next.js and React) | What you see and tap                                              |
| The **waiter**               | The API (Express)               | Carries your order to the kitchen and brings back the answer      |
| The **kitchen rules**        | The "services"                  | Decide what is allowed: "a match needs two likes"                 |
| The **fridge**               | The database (PostgreSQL)       | Remembers everything: people, likes, matches, messages            |
| The **shopping list format** | The shared package              | Makes sure the waiter and the dining room speak the same language |

```
 You tap the heart
        |
        v
 [ Website ]  --- "please record my like" --->  [ API ]  --- asks --->  [ Database ]
        ^                                          |                         |
        |                                          v                         |
        +------------ "It's a match!" or "ok" -----+<---- notes: yes/no ----+
```

Inside the API, the work is split into small jobs so nothing gets messy:

1. **Routes** read the address ("this is a swipe").
2. **Controllers** unpack the order and check it is shaped correctly.
3. **Services** apply the rules.
4. **Repositories** are the only ones who touch the database.

## 7. What is stored in the database (the notebooks)

| Notebook    | What is written in it                                            |
| ----------- | ---------------------------------------------------------------- |
| **User**    | Who is a user                                                    |
| **Profile** | The picture, name, age, bio, city, college and hobbies on a card |
| **Swipe**   | "Person A liked / passed Person B" (kept secret)                 |
| **Match**   | "A and B like each other"                                        |
| **Message** | Chat messages, who sent them and whether they were read          |
| **Block**   | "I never want to see this person"                                |
| **Report**  | "I told you about this person, and why"                          |

There is a built-in rule that each pair of people can have only **one** match, written the same way every time, so the book can never contain doubles.

## 8. What else keeps it safe and solid

- **Checking everything that comes in.** If someone sends a message that is empty or far too long, an age of 12, or a strange picture link, the app politely says no.
- **Speed limit.** One computer cannot send thousands of requests per minute.
- **No secrets in the code.** Settings such as passwords and addresses live in one file called `.env`, not inside the program.
- **Tests (a homework checker).** The project comes with **73 automatic tests**. They act like a teacher who checks every answer. Some of them try to _break_ the rules on purpose, for example checking that "who liked me" really never leaks.

## 9. A demo friend

There is no real second person in this project, so we cannot test chat alone. If `DEMO_AUTO_REPLY="true"` is set, every person you match with sends a friendly hello and replies to your messages using a few pre-written sentences. It is only for trying the app. Turn it off by setting it to `"false"`.

## 10. How to run it

See [SETUP.md](SETUP.md) for details. The short version:

```bash
npm install                # get all the building blocks
npm run setup:env          # create the settings file
npm run db:setup           # build the notebooks and add 33 sample people
npm run dev                # start the app
```

(You also need PostgreSQL, the notebook program, running first. SETUP.md shows how.)

Then open **http://localhost:3000**.

To try the secret-admirer magic: swipe right on **Priya Nair**, **Aria Sharma** or any of the six people in the sample data who already liked you. (The others will not match, because they have not liked you.)

## 11. Mini dictionary

| Word                   | Meaning                                            |
| ---------------------- | -------------------------------------------------- |
| **App**                | A program you use                                  |
| **Website (frontend)** | The part you see and tap                           |
| **API**                | The waiter between the website and the database    |
| **Database**           | A very organised, permanent notebook               |
| **Match**              | Two people who liked each other                    |
| **Transaction**        | A group of steps that either all happen or none do |
| **Filter**             | A rule that hides cards you do not want to see     |
| **Block**              | "Never show this person to me again"               |
| **Report**             | Telling the app that someone did something wrong   |
| **Test**               | A small program that checks another program works  |
| **.env**               | The one file where all the app's settings live     |
| **Seed**               | The starter data (the 33 sample people)            |

## 12. The whole story in four lines

1. **Problem:** people are scared of being rejected in public.
2. **Idea:** likes stay secret until both people like each other.
3. **Solution:** swipe cards, private likes, matching, chat, filters, and safety tools, all built around that one rule.
4. **Proof:** 73 automatic tests, and a real database that remembers everything.
