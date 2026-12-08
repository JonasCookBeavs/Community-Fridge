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
import { supabase } from "@/lib/supabase";
import WordBank from "@/components/wordBank";
import Fridge from "@/components/Fridge";

export default function Home() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [content, setContent] = useState("");
    const [isPlacing, setIsPlacing] = useState(false);

    async function getMessages() {
        const response = await fetch("/api/messages");

        if (response.ok) {
            const data = await response.json();
            setMessages(data);
        }
    }

    async function postMessage(x: number, y: number) {
        setIsPlacing(false);

        const response = await fetch("/api/messages", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                content,
                x,
                y
            })
        });

        if (!response.ok) {
            console.error("Failed to post message");
            return;
        }

        const newMessage: Message = await response.json();

        setMessages(prev =>
            prev.some(msg => msg.id === newMessage.id)
                ? prev
                : [...prev, newMessage]
        );

        setContent("");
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

    useEffect(() => {
        const channel = supabase
            .channel("fridge-messages")
            .on(
                "postgres_changes",
                {
                    event: "INSERT",
                    schema: "public",
                    table: "messages"
                },
                (payload) => {
                    const newMessage = payload.new as Message;

                    setMessages(prev =>
                        prev.some(msg => msg.id === newMessage.id)
                            ? prev
                            : [...prev, newMessage]
                    );
                }
            )
            .on(
                "postgres_changes",
                {
                    event: "DELETE",
                    schema: "public",
                    table: "messages"
                },
                (payload) => {
                    setMessages(prev =>
                        prev.filter(msg => msg.id !== payload.old.id)
                    );
                }
            )
            .subscribe((status) => {
                console.log("Realtime status:", status);
            });

        return () => {
            supabase.removeChannel(channel);
        };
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
                    disabled={!content.trim() || isPlacing}
                    onClick={() => setIsPlacing(true)}
                >
                    Place Message
                </Button>

                {isPlacing && (
                    <Button onClick={() => setIsPlacing(false)}>
                        Cancel
                    </Button>
                )}

                <Button onClick={removeLastWord}>
                    Undo
                </Button>

                <Button onClick={() => setContent("")}>
                    Clear
                </Button>
            </Box>
            <Fridge
                messages={messages}
                isPlacing={isPlacing}
                onPlaceMessage={postMessage}
                content={content}
            />
        </Container>
    );
}