"use client";

import { faCheck, faCopy } from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";
import { Icon } from "@/ui-kit/components/atoms/Icon/Icon";

interface CopyButtonProps {
  code: string;
  className?: string;
}

export const CopyButton = ({ code, className = "" }: CopyButtonProps) => {
  const [isCopied, setIsCopied] = useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy code: ", err);
    }
  };

  return (
    <button
      type="button"
      className={`copy ${className}`}
      onClick={copyToClipboard}
    >
      <Icon icon={isCopied ? faCheck : faCopy} />
      <span className="sr-only">
        {isCopied ? "Code copié dans le presse-papier" : "Copier le code"}
      </span>
    </button>
  );
};
