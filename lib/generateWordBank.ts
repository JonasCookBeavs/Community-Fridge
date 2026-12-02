import { wordPool } from "./wordPool";

function shuffle<T>(array: T[]): T[] {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

function randomWords(words: string[], count: number): string[] {
    return shuffle(words).slice(0, count);
}

export function generateWordBank(): string[] {
    const words = [
        ...randomWords(wordPool.nouns, 4),
        ...randomWords(wordPool.verbs, 3),
        ...randomWords(wordPool.adjectives, 3),
        ...randomWords(wordPool.pronouns, 2),
        ...randomWords(wordPool.connectors, 2),
        ...randomWords(wordPool.wildcards, 1)
    ];

    return shuffle(words);
}