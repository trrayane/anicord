// Lancer : node --test extension/posters.test.mjs
import test from "node:test";
import assert from "node:assert";
import { sameTitle, seasonOf } from "./posters.js";

test("lit la saison et la partie d'un titre", () => {
  assert.strictEqual(seasonOf("Frieren"), "1|1");
  assert.strictEqual(seasonOf("Jujutsu Kaisen 2nd Season"), "2|1");
  assert.strictEqual(seasonOf("Kusuriya no Hitorigoto Season 2"), "2|1");
  assert.strictEqual(seasonOf("Shingeki no Kyojin: The Final Season Part 2"), "F|2");
  assert.strictEqual(seasonOf("Mushoku Tensei II: Isekai Ittara Honki Dasu"), "2|1");
  assert.strictEqual(seasonOf("Mushoku Tensei II Part 2"), "2|2");
});

test("accepte le même titre, écrit autrement", () => {
  assert.ok(sameTitle("Kusuriya no Hitorigoto 3rd Season", ["Kusuriya no Hitorigoto"]));
  assert.ok(sameTitle("Jujutsu Kaisen Season 2", ["Jujutsu Kaisen 2nd Season"]));
  assert.ok(sameTitle("Frieren", ["Frieren: Beyond Journey’s End"]));
  assert.ok(sameTitle("Jujutsu Kaisen 0 Le Film", ["Jujutsu Kaisen 0"]));
  assert.ok(sameTitle("Suzume (2022)", ["Suzume"]));
  assert.ok(sameTitle("Demon Slayer : Le Train de l'Infini", ["Demon Slayer : Kimetsu no Yaiba – Le Train de l'Infini"]));
});

test("refuse un autre titre proche", () => {
  assert.ok(!sameTitle("Dark", ["Darker than Black"]));
  assert.ok(!sameTitle("Interstellar", ["Interstellar 5555"]));
  assert.ok(!sameTitle("The Dark Knight", ["The Dark Knight Ingrid"]));
  assert.ok(!sameTitle("Inception", ["Inception (soundtrack)"]));
  assert.ok(!sameTitle("Vice-versa 2", ["Vice Versa"]));
  assert.ok(!sameTitle("Dune : Deuxième partie", ["Dune"]));
});
