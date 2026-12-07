import { useEffect, useState } from "react";

interface TypewriterProps {
  text: string;
  speed?: number;
  onStart?: () => void;
  onEnd?: () => void;
}

export function Typewriter({ 
  text, 
  speed = 50, 
  onStart,
  onEnd 
}: TypewriterProps) {
  const [displayedText, setDisplayedText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setDisplayedText("");
    setCurrentIndex(0);
  }, [text]);

  useEffect(() => {
    if (currentIndex < text.length) {
      const timer = setTimeout(() => {
        setDisplayedText((prev) => prev + text[currentIndex]);
        setCurrentIndex((prev) => prev + 1);
      }, speed);
      return () => clearTimeout(timer);
    } else if (onEnd) {
      onEnd();
    }
  }, [currentIndex, text, speed, onEnd]);

  useEffect(() => {
    if (currentIndex === 0 && onStart) {
      onStart();
    }
  }, [currentIndex, onStart]);

  return (
    <span className="font-mono">
      {displayedText}
      <span className="animate-pulse">|</span>
    </span>
  );
}
