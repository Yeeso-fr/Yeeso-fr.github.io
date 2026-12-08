import { Children, isValidElement, type ReactNode } from "react";
import { CopyButton } from "@/ui-kit/components/atoms/CopyButton/CopyButton";

/** The text of a React tree, for code blocks rendered without `data-code`. */
const textOf = (node: ReactNode): string =>
  Children.toArray(node)
    .map((child) =>
      isValidElement<{ children?: ReactNode }>(child)
        ? textOf(child.props.children)
        : String(child),
    )
    .join("");

export const MdxPre = ({
  children,
  ...props
}: React.HTMLAttributes<HTMLPreElement> & { "data-code"?: string }) => {
  const code = props["data-code"] || textOf(children).trim();

  return (
    <div className="pre-wrapper">
      <pre {...props}>{children}</pre>
      {code && <CopyButton code={code} className="pre-copy-button" />}
    </div>
  );
};
