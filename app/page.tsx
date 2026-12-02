"use client";

import { useEffect, useState } from "react";
import {
    Box,
    Button,
    TextField,
    Typography,
    Paper,
    Stack,
    Container
} from "@mui/material";
import { Message } from "@/types/message";
import WordBank from "@/components/wordBank";

export default function Home() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [content, setContent] = useState("");

    async function getMessages() {
        const response = await fetch("/api/messages");

        if (response.ok) {
            const data = await response.json();
            setMessages(data);
        }
    }

    async function postMessage() {
        if (!content.trim()) return;

        const response = await fetch("/api/messages", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ content })
        });

        if (response.ok) {
            const newMessage = await response.json();

            setMessages(prev => [...prev, newMessage]);
            setContent("");
        }
    }

    function addWord(word: string) {
        setContent(prev => prev ? `${prev} ${word}` : word);
    }

    function removeLastWord() {
        setContent(prev =>
            prev.split(" ").slice(0, -1).join(" ")
        );
    }

    useEffect(() => {
        getMessages();
    }, []);

    return (
        <Container maxWidth="md">
            <Typography variant="h3" sx={{ my: 4 }}>
                The Community Fridge
            </Typography>

            <WordBank onWordClick={addWord} />

            <Box sx={{ display: "flex", gap: 2, mb: 4 }}>
                <TextField
                    fullWidth
                    label="Your message"
                    value={content}
                    slotProps={{
                        input: {
                            readOnly: true
                        }
                    }}
                />

                <Button
                    variant="contained"
                    onClick={postMessage}
                    disabled={!content.trim()}
                >
                    Post
                </Button>

                <Button onClick={removeLastWord}>
                    Undo
                </Button>

                <Button onClick={() => setContent("")}>
                    Clear
                </Button>
            </Box>

            <Stack spacing={2}>
                {messages.map(message => (
                    <Paper
                        key={message.id}
                        elevation={2}
                        sx={{ p: 2 }}
                    >
                        <Typography>
                            {message.content}
                        </Typography>

                        <Typography
                            variant="caption"
                            color="text.secondary"
                        >
                            {new Date(message.created_at)
                                .toLocaleString()}
                        </Typography>
                    </Paper>
                ))}
            </Stack>
        </Container>
    );
}