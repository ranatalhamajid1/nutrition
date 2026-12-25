# NutriVerse

The website of dietitian Maira Majid Rana in Multan.

- **An open tiffin** on the home page. Its boxes lift apart and the food floats out. It follows the pointer a little, and stays still for people who ask for reduced motion.
- **Five plans**, from one talk to three months. Each plan adds a box to the tiffin and holds everything in the ones before it.
- **28 calculators**: BMI on the South Asian and world scales, body fat, calories, macros, protein, water, pregnancy, children, blood sugar, HbA1c, cholesterol, Ramadan water and more. Heights work in feet and inches, cm, m or inches, and weights in kg, lb or stone. Blood values work in mg/dL or mmol/L. A converter also covers tola, pao, ser and mann.
- **A plate you can build** from twelve foods, with energy, carbohydrate, protein and fat.
- **Eight service pages**, and **booking** that writes a message for you, copies it and opens Maira's Instagram chat or LinkedIn. You press send yourself.

## How it is made

Plain HTML, CSS and JavaScript with no libraries. `build.mjs` writes the pages into `dist/`.

| File | What it holds |
| --- | --- |
| `src/data/plans.js` | Plan names, prices and what each one has |
| `src/data/calculators.js` | Every calculator: its fields, its answer and where the numbers come from |
| `src/data/formulas.js`, `units.js` | The sums and the unit changes |
| `src/js/hero.js`, `tiffin.js`, `plate.js` | Movement: springs, one shared animation loop, and a loop that sleeps when nothing moves |
| `src/js/calc.js` | The calculator screen |

The food and the tiffin are 3D models made for this site and saved as pictures. No stock photos.

The site has no account, cookie or tracker. What you type stays in the open tab and is gone when you close it, unless you press **Send to Maira** under a result. A strict Content Security Policy blocks inline code and other sites, apart from Google Fonts for the headline font.

## Results sent to Maira

Under each result a visitor can choose to send it. They give a name and an Instagram name or phone number, and tick a box to agree. `server/` checks it, works the result out again and keeps it in MongoDB. Maira reads, marks and deletes results on a private page behind a password. Everything is deleted after one year. `src/data/send.js` holds the rules both sides share, and `privacy.html` tells visitors about it.

| Setting on the server | What it is |
| --- | --- |
| `MONGODB_URI` | The database address |
| `MAIRA_PASSWORD` | Her password, 12 characters or more. Changing it signs everyone out |
| `SITE_ORIGIN` | The only site that may send results. Default: the live site |

It runs with `npm ci --prefix server` and `node server/index.mjs`.

## Run it

```
npm run dev     # builds and serves http://localhost:4321
npm test        # set TEST_MONGODB_URI to test the database too
```

It is hosted as a static site: build command `node build.mjs`, publish folder `dist`.

Fonts: Libre Caslon Condensed (from Google Fonts) and Mukta, both under the SIL Open Font License.
