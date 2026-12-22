import { useEffect, useState } from "react";

interface TypewriterConfig {
  strings: string[];
  loop?: boolean;
  delay?: number;
  typingSpeed?: number;
  deletingSpeed?: number;
}

export function useTypewriter({
  strings,
  loop = true,
  delay = 1500,
  typingSpeed = 100,
  deletingSpeed = 50,
}: TypewriterConfig) {
  const [text, setText] = useState("");
  const [stringIndex, setStringIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    if (!strings.length) {
      setText("");
      return;
    }

    if (isFinished) return;

    const currentString = strings[stringIndex];

    // Finished typing the current string
    if (!isDeleting && charIndex === currentString.length) {
      const timeout = setTimeout(() => {
        if (!loop && stringIndex === strings.length - 1) {
          setIsFinished(true);
          return;
        }

        setIsDeleting(true);
      }, delay);

      return () => clearTimeout(timeout);
    }

    // Finished deleting the current string
    if (isDeleting && charIndex === 0) {
      setIsDeleting(false);
      setStringIndex((prev) => (prev + 1) % strings.length);
      return;
    }

    // Type or delete one character
    const timeout = setTimeout(
      () => {
        const nextCharIndex = isDeleting ? charIndex - 1 : charIndex + 1;

        setCharIndex(nextCharIndex);
        setText(currentString.slice(0, nextCharIndex));
      },
      isDeleting ? deletingSpeed : typingSpeed,
    );

    return () => clearTimeout(timeout);
  }, [
    strings,
    stringIndex,
    charIndex,
    isDeleting,
    isFinished,
    loop,
    delay,
    typingSpeed,
    deletingSpeed,
  ]);

  return { text, isDeleting, isFinished };
}
