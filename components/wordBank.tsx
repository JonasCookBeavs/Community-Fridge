"use client";

import { useEffect, useState } from "react";
import { Box, Paper, Typography } from "@mui/material";

interface WordBankProps {
    onWordClick: (word: string) => void;
}

export default function WordBank({ onWordClick }: WordBankProps) {
    const [words, setWords] = useState<string[]>([]);
    const [content, setContent] = useState("");

    async function getWords() {
        const response = await fetch("/api/words");

        if (response.ok) {
            const data = await response.json();
            setWords(data);
        }
    }

    

    useEffect(() => {
        getWords();
    }, []);

    return (
        <Box sx={{ p: 2 }}>
            <Typography variant="h5" sx={{ mb: 2 }}>
                Word Bank
            </Typography>

            <Box
                sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 1
                }}
            >
                {words.map(word => (
                    <Paper
                        key={word}
                        component="button"
                        type="button"
                        onClick={() => onWordClick(word)}
                        elevation={3}
                        sx={{
                            px: 1.5,
                            py: 0.75,
                            backgroundColor: "#fffdf5",
                            color: "#222",
                            borderRadius: "2px",
                            border: "none",
                            cursor: "pointer",
                            userSelect: "none",
                            "&:hover": {
                                backgroundColor: "#e0ddd5"
                            }
                        }}
                    >
                        <Typography
                            sx={{
                                fontFamily: "serif",
                                fontWeight: "bold"
                            }}
                        >
                            {word}
                        </Typography>
                    </Paper>
                ))}
            </Box>
        </Box>
    );
}