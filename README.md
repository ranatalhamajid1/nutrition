# NutriVerse

The website of dietitian Maira Majid Rana in Lahore.

- **A plate you can build.** Put roti, daal, palak and other foods on a plate, drag them around, and see energy, carbohydrate, protein and fat. A ring round the plate shows how it is shared between vegetables, grains and protein.
- **Eight service pages**, each with an example plate you can change.
- **Calculators** for BMI (with the World Health Organization's cut-offs for Asian adults), daily energy and water.
- **Booking** that writes a WhatsApp message for you. You press send yourself.

## How it is made

Plain HTML, CSS and JavaScript with no libraries. `build.mjs` writes the pages into `dist/`.

- Every food, the block-printed cloth and the pomegranate mark are drawn in code in `src/data/drawings.js`.
- `src/js/plate.js` has a small physics loop: food drops, pushes its neighbours and stays inside the rim. It stops running when nothing moves, and skips the animation for people who ask for reduced motion.
- Portions are counted in food exchanges (`src/data/foods.js`), and the sums are tested.
- There is no account, cookie, tracker or database. A strict Content Security Policy blocks inline code and other sites.

## Run it

```
npm run dev     # builds and serves http://localhost:4321
npm test
```

It is hosted as a static site: build command `node build.mjs`, publish folder `dist`.

Fonts: Rozha One and Mukta, both under the SIL Open Font License (see `src/fonts`).
