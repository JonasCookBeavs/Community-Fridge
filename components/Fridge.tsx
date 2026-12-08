"use client";

import { Box, Paper, Button } from "@mui/material";
import {
    TransformWrapper,
    TransformComponent
} from "react-zoom-pan-pinch";
import { Message } from "@/types/message";

interface FridgeProps {
    messages: Message[];
    isPlacing: boolean;
    onPlaceMessage: (x: number, y: number) => void;
}

export default function Fridge({
    messages,
    isPlacing,
    onPlaceMessage
}: FridgeProps) {

    function handlePlacement(
        event: React.MouseEvent<HTMLDivElement>
    ) {
        if (!isPlacing) return;

        const rect = event.currentTarget.getBoundingClientRect();

        const scaleX = rect.width / 5000;
        const scaleY = rect.height / 5000;

        const x = (event.clientX - rect.left) / scaleX;
        const y = (event.clientY - rect.top) / scaleY;

        onPlaceMessage(x, y);
    }

    return (
        <TransformWrapper
            initialScale={1}
            minScale={0.2}
            maxScale={3}
            limitToBounds={true}
            centerOnInit={true}
            doubleClick={{ disabled: true }}
            panning={{ disabled: isPlacing }}
        >
            {({ zoomIn, zoomOut, resetTransform }) => (
                <>
                    <Box sx={{ display: "flex", gap: 1, mb: 1 }}>
                        <Button onClick={() => zoomIn()}>+</Button>
                        <Button onClick={() => zoomOut()}>-</Button>
                        <Button onClick={() => resetTransform()}>
                            Reset
                        </Button>
                    </Box>

                    <TransformComponent
                        wrapperStyle={{
                            width: "100%",
                            height: "70vh"
                        }}
                    >
                        <Box
                            onClick={handlePlacement}
                            sx={{
                                width: 5000,
                                height: 5000,
                                backgroundColor: "#d1d5db",
                                backgroundImage:
                                    "radial-gradient(#9ca3af 1.5px, transparent 1.5px)",
                                backgroundSize: "25px 25px",
                                position: "relative",
                                cursor: isPlacing ? "crosshair" : "grab",
                                userSelect: "none"
                            }}
                        >
                            {messages.map(message => (
                                <Box
                                    key={message.id}
                                    sx={{
                                        position: "absolute",
                                        left: message.x,
                                        top: message.y,
                                        display: "flex",
                                        gap: 0.5
                                    }}
                                >
                                    {message.content.split(" ").map(
                                        (word, index) => (
                                            <Paper
                                                key={index}
                                                sx={{
                                                    px: 1.5,
                                                    py: 0.5,
                                                    backgroundColor: "#fffdf5",
                                                    color: "#222222",
                                                    fontFamily: "serif",
                                                    fontWeight: "bold",
                                                    borderRadius: "2px",
                                                    userSelect: "none"
                                                }}
                                            >
                                                {word}
                                            </Paper>
                                        )
                                    )}
                                </Box>
                            ))}
                        </Box>
                    </TransformComponent>
                </>
            )}
        </TransformWrapper>
    );
}

