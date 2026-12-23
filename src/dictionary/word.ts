import type { Picture } from '../pictures/picture';

/** One entry in the dictionary. Its file name is its id, and its folder is its category. */
export interface WordEntry {
  /** The term, in sentence case: "Rim light". */
  name: string;
  /** What it looks like in six words or fewer: "Bright edge from behind". */
  summary: string;
  /** What it is, in plain words for someone who has never heard the term. One to three sentences. */
  meaning: string;
  /** The sentence to give an agent. States the term, what to do, and what not to do. No tool names. */
  ask: string;
  /** What you can see when it was done right. */
  right: string[];
  /** What you can see when it went wrong. Name the look-alike term when there is one. */
  wrong: string[];
  /** How someone who does not know the term would describe it, separated by spaces. */
  searches: string;
  /** Ids of the words it is easily mistaken for. */
  confusedWith: string[];
  /** Position inside its category. Lower comes first; keep look-alikes next to each other. */
  order?: number;
  picture: Picture;
}

export interface Word extends WordEntry {
  id: string;
  category: string;
}

/** Gives a word file its types. */
export const defineWord = (entry: WordEntry): WordEntry => entry;
