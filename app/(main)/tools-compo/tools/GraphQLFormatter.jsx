"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Braces,
  Check,
  Clipboard,
  Download,
  FileUp,
  Minimize2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import ToolPageShell from "../ToolPageShell";

function ToolHeader({ icon: Icon, eyebrow, title, description }) {
  return (
    <header className="tt-studio-hero">
      <div className="tt-studio-mark" aria-hidden="true">
        <Icon size={24} strokeWidth={1.8} />
      </div>
      <div className="tt-studio-copy">
        <p className="tt-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </header>
  );
}

function ToolCard({ children, className = "", ...props }) {
  return (
    <section className={`tt-card ${className}`} {...props}>
      {children}
    </section>
  );
}

function ToolHeading({ title, description, action }) {
  return (
    <div className="tt-card-heading">
      <div>
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

function ToolLabel({ children, htmlFor, hint }) {
  return (
    <label className="tt-label" htmlFor={htmlFor}>
      <span>{children}</span>
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}

function ToolButton({
  children,
  variant = "primary",
  className = "",
  ...props
}) {
  return (
    <button
      className={`tt-button tt-button-${variant} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

function ToolStat({ label, value, detail }) {
  return (
    <div className="tt-stat">
      <span>{label}</span>
      <strong>{value}</strong>
      {detail ? <small>{detail}</small> : null}
    </div>
  );
}

function ToolCallout({ tone = "info", children }) {
  return <div className={`tt-callout tt-callout-${tone}`}>{children}</div>;
}

const QUERY_SAMPLE =
  "query GetViewer($userId: ID!, $includePosts: Boolean = true) {\n  viewer: user(id: $userId) {\n    id\n    name\n    posts @include(if: $includePosts) {\n      id\n      title\n      publishedAt\n    }\n  }\n}";
const SCHEMA_SAMPLE =
  '"A person who can sign in"\ntype User implements Node {\n  id: ID!\n  name: String!\n  posts(limit: Int = 10): [Post!]!\n}\n\ninterface Node {\n  id: ID!\n}\n\ntype Post {\n  id: ID!\n  title: String!\n  author: User!\n}\n\nschema {\n  query: Query\n}\n\ntype Query {\n  user(id: ID!): User\n}';

class GraphQLSyntaxError extends Error {
  constructor(message, token) {
    super(message);
    this.name = "GraphQLSyntaxError";
    this.line = token?.line ?? 1;
    this.column = token?.column ?? 1;
    this.offset = token?.offset ?? 0;
  }
}

function tokenize(source) {
  const tokens = [];
  let i = 0,
    line = 1,
    column = 1;
  const advance = () => {
    const char = source[i++];
    if (char === "\n") {
      line += 1;
      column = 1;
    } else column += 1;
    return char;
  };
  while (i < source.length) {
    const char = source[i];
    if (/\s|,/.test(char)) {
      advance();
      continue;
    }
    const start = { line, column, offset: i };
    if (char === "#") {
      let value = "";
      while (i < source.length && source[i] !== "\n" && source[i] !== "\r")
        value += advance();
      tokens.push({ kind: "comment", value, ...start });
      continue;
    }
    if (source.startsWith('"""', i)) {
      let value = "";
      advance();
      advance();
      advance();
      let closed = false;
      while (i < source.length) {
        if (source.startsWith('\\"""', i)) {
          value += advance() + advance() + advance() + advance();
          continue;
        }
        if (source.startsWith('"""', i)) {
          advance();
          advance();
          advance();
          closed = true;
          break;
        }
        value += advance();
      }
      if (!closed)
        throw new GraphQLSyntaxError("Unterminated block string.", start);
      tokens.push({ kind: "string", value: `\"\"\"${value}\"\"\"`, ...start });
      continue;
    }
    if (char === '"') {
      let value = advance(),
        closed = false;
      while (i < source.length) {
        const next = source[i];
        if (next === "\n" || next === "\r")
          throw new GraphQLSyntaxError(
            "A quoted string cannot contain a raw line break.",
            start,
          );
        if (next === '"') {
          value += advance();
          closed = true;
          break;
        }
        if (next === "\\") {
          value += advance();
          if (i >= source.length) break;
          const escaped = advance();
          if (!/["\\/bfnrtu]/.test(escaped))
            throw new GraphQLSyntaxError(
              `Invalid string escape \\${escaped}.`,
              { line, column: column - 2, offset: i - 2 },
            );
          value += escaped;
          if (escaped === "u") {
            const hex = source.slice(i, i + 4);
            if (!/^[\da-fA-F]{4}$/.test(hex))
              throw new GraphQLSyntaxError(
                "A Unicode escape needs four hexadecimal digits.",
                { line, column, offset: i },
              );
            for (let n = 0; n < 4; n += 1) value += advance();
          }
          continue;
        }
        value += advance();
      }
      if (!closed) throw new GraphQLSyntaxError("Unterminated string.", start);
      tokens.push({ kind: "string", value, ...start });
      continue;
    }
    if (source.startsWith("...", i)) {
      advance();
      advance();
      advance();
      tokens.push({ kind: "punct", value: "...", ...start });
      continue;
    }
    const number = source
      .slice(i)
      .match(/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/);
    if (number && /[-\d]/.test(char)) {
      for (let n = 0; n < number[0].length; n += 1) advance();
      tokens.push({ kind: "number", value: number[0], ...start });
      continue;
    }
    const name = source.slice(i).match(/^[_A-Za-z][_0-9A-Za-z]*/);
    if (name) {
      for (let n = 0; n < name[0].length; n += 1) advance();
      tokens.push({ kind: "name", value: name[0], ...start });
      continue;
    }
    if ("!$():=@[]{|}&".includes(char)) {
      advance();
      tokens.push({ kind: "punct", value: char, ...start });
      continue;
    }
    throw new GraphQLSyntaxError(`Unexpected character “${char}”.`, start);
  }
  return tokens;
}

class Parser {
  constructor(tokens) {
    this.tokens = tokens.filter((token) => token.kind !== "comment");
    this.pos = 0;
  }
  peek(value) {
    const token = this.tokens[this.pos];
    return value ? token?.value === value : token;
  }
  take(value) {
    if (!this.peek(value)) return null;
    return this.tokens[this.pos++];
  }
  expect(value, message = `Expected “${value}”.`) {
    const token = this.take(value);
    if (!token)
      throw new GraphQLSyntaxError(message, this.peek() || this.tokens.at(-1));
    return token;
  }
  name(message = "Expected a name.") {
    const token = this.peek();
    if (token?.kind !== "name")
      throw new GraphQLSyntaxError(message, token || this.tokens.at(-1));
    this.pos += 1;
    return token;
  }
  document() {
    if (!this.tokens.length)
      throw new GraphQLSyntaxError(
        "Enter a GraphQL operation or schema to check.",
        { line: 1, column: 1, offset: 0 },
      );
    while (this.pos < this.tokens.length) this.definition();
  }
  definition() {
    if (this.peek()?.kind === "string") this.pos += 1;
    if (this.peek("extend")) {
      this.pos += 1;
      this.typeDefinition(true);
      return;
    }
    if (this.peek("{")) {
      this.selectionSet();
      return;
    }
    const keyword = this.name(
      "Expected an operation, fragment, schema, or type definition.",
    ).value;
    if (["query", "mutation", "subscription"].includes(keyword))
      this.operation();
    else if (keyword === "fragment") this.fragmentDefinition();
    else if (
      [
        "schema",
        "scalar",
        "type",
        "interface",
        "input",
        "union",
        "enum",
        "directive",
      ].includes(keyword)
    )
      this.typeDefinition(false, keyword);
    else
      throw new GraphQLSyntaxError(
        `Unknown definition “${keyword}”.`,
        this.tokens[this.pos - 1],
      );
  }
  operation() {
    if (this.peek()?.kind === "name") this.pos += 1;
    if (this.peek("(")) this.variableDefinitions();
    this.directives();
    this.selectionSet();
  }
  fragmentDefinition() {
    const name = this.name("Expected a fragment name.");
    if (name.value === "on")
      throw new GraphQLSyntaxError("A fragment name cannot be “on”.", name);
    this.expect("on", "Expected “on” after the fragment name.");
    this.name("Expected a fragment type condition.");
    this.directives();
    this.selectionSet();
  }
  selectionSet() {
    this.expect("{", "Expected a selection set beginning with {.");
    if (this.peek("}"))
      throw new GraphQLSyntaxError(
        "A selection set cannot be empty.",
        this.peek(),
      );
    while (this.pos < this.tokens.length && !this.peek("}")) this.selection();
    this.expect("}", "Expected } to close this selection set.");
  }
  selection() {
    if (this.take("...")) {
      if (this.take("on")) {
        this.name("Expected a type condition after on.");
        this.directives();
        this.selectionSet();
        return;
      }
      if (this.peek("@") || this.peek("{")) {
        this.directives();
        this.selectionSet();
        return;
      }
      this.name("Expected a fragment name or type condition after ....");
      this.directives();
      return;
    }
    this.name("Expected a field name or fragment spread.");
    if (this.take(":")) this.name("Expected a field name after the alias.");
    if (this.peek("(")) this.arguments(false);
    this.directives();
    if (this.peek("{")) this.selectionSet();
  }
  variableDefinitions() {
    this.expect("(");
    if (this.peek(")"))
      throw new GraphQLSyntaxError(
        "A variable definition list cannot be empty.",
        this.peek(),
      );
    while (this.pos < this.tokens.length && !this.peek(")")) {
      this.expect("$", "Expected $ before a variable name.");
      this.name("Expected a variable name.");
      this.expect(":", "Expected : after the variable name.");
      this.typeRef();
      if (this.take("=")) this.value(true);
      this.directives();
    }
    this.expect(")", "Expected ) to close variable definitions.");
  }
  typeRef() {
    if (this.take("[")) {
      this.typeRef();
      this.expect("]", "Expected ] in the type.");
    } else this.name("Expected a type name.");
    this.take("!");
  }
  arguments(constant) {
    this.expect("(");
    if (this.peek(")"))
      throw new GraphQLSyntaxError(
        "An argument list cannot be empty.",
        this.peek(),
      );
    while (this.pos < this.tokens.length && !this.peek(")")) {
      this.name("Expected an argument name.");
      this.expect(":", "Expected : after the argument name.");
      this.value(constant);
    }
    this.expect(")", "Expected ) to close arguments.");
  }
  value(constant = false) {
    if (this.take("$")) {
      if (constant)
        throw new GraphQLSyntaxError(
          "Variables are not allowed in constant values.",
          this.tokens[this.pos - 1],
        );
      this.name("Expected a variable name after $.");
      return;
    }
    const token = this.peek();
    if (!token)
      throw new GraphQLSyntaxError("Expected a value.", this.tokens.at(-1));
    if (["string", "number", "name"].includes(token.kind)) {
      this.pos += 1;
      return;
    }
    if (this.take("[")) {
      while (this.pos < this.tokens.length && !this.peek("]"))
        this.value(constant);
      this.expect("]", "Expected ] to close the list value.");
      return;
    }
    if (this.take("{")) {
      while (this.pos < this.tokens.length && !this.peek("}")) {
        this.name("Expected an object field name.");
        this.expect(":", "Expected : after the object field name.");
        this.value(constant);
      }
      this.expect("}", "Expected } to close the object value.");
      return;
    }
    throw new GraphQLSyntaxError("Expected a GraphQL value.", token);
  }
  directives() {
    while (this.take("@")) {
      this.name("Expected a directive name after @.");
      if (this.peek("(")) this.arguments(false);
    }
  }
  typeDefinition(extension = false, initialKeyword = null) {
    const keyword =
      initialKeyword ||
      this.name("Expected a type definition after extend.").value;
    if (keyword === "schema") {
      this.directives();
      if (this.peek("{")) {
        this.pos += 1;
        while (this.pos < this.tokens.length && !this.peek("}")) {
          this.name("Expected query, mutation or subscription.");
          this.expect(":", "Expected : after the schema operation type.");
          this.name("Expected an operation root type.");
        }
        this.expect("}", "Expected } to close schema definition.");
      } else if (!extension)
        throw new GraphQLSyntaxError(
          "Expected a schema operation block.",
          this.peek() || this.tokens.at(-1),
        );
      return;
    }
    if (keyword === "directive") {
      this.expect("@", "Expected @ before a directive name.");
      this.name("Expected a directive name.");
      if (this.peek("(")) this.inputDefinitions();
      this.take("repeatable");
      this.expect("on", "Expected on before directive locations.");
      this.take("|");
      this.name("Expected a directive location.");
      while (this.take("|"))
        this.name("Expected a directive location after |.");
      return;
    }
    if (
      !["scalar", "type", "interface", "input", "union", "enum"].includes(
        keyword,
      )
    )
      throw new GraphQLSyntaxError(
        `Unknown type definition “${keyword}”.`,
        this.tokens[this.pos - 1],
      );
    this.name(`Expected a name after ${keyword}.`);
    if (["type", "interface"].includes(keyword) && this.take("implements")) {
      this.take("&");
      this.name("Expected an implemented interface.");
      while (this.take("&")) this.name("Expected an interface after &.");
    }
    this.directives();
    if (keyword === "union") {
      if (this.take("=")) {
        this.take("|");
        this.name("Expected a union member type.");
        while (this.take("|"))
          this.name("Expected a union member type after |.");
      } else if (!extension)
        throw new GraphQLSyntaxError(
          "Expected = and at least one union member.",
          this.peek() || this.tokens.at(-1),
        );
      return;
    }
    if (keyword === "scalar") return;
    if (this.peek("{")) {
      this.pos += 1;
      if (this.peek("}"))
        throw new GraphQLSyntaxError(
          "A type definition block cannot be empty.",
          this.peek(),
        );
      while (this.pos < this.tokens.length && !this.peek("}")) {
        if (this.peek()?.kind === "string") this.pos += 1;
        if (keyword === "enum") {
          this.name("Expected an enum value.");
          this.directives();
          continue;
        }
        this.name("Expected a field name.");
        if (keyword !== "input" && this.peek("(")) this.inputDefinitions();
        this.expect(":", "Expected : after the field name.");
        this.typeRef();
        if (this.take("=")) this.value(true);
        this.directives();
      }
      this.expect("}", "Expected } to close the type definition.");
    } else if (
      ["type", "interface", "input", "enum"].includes(keyword) &&
      !extension
    )
      throw new GraphQLSyntaxError(
        `Expected a field block for ${keyword}.`,
        this.peek() || this.tokens.at(-1),
      );
  }
  inputDefinitions() {
    this.expect("(");
    if (this.peek(")"))
      throw new GraphQLSyntaxError(
        "An argument definition list cannot be empty.",
        this.peek(),
      );
    while (this.pos < this.tokens.length && !this.peek(")")) {
      if (this.peek()?.kind === "string") this.pos += 1;
      this.name("Expected an argument definition name.");
      this.expect(":", "Expected : after the argument definition.");
      this.typeRef();
      if (this.take("=")) this.value(true);
      this.directives();
    }
    this.expect(")", "Expected ) to close argument definitions.");
  }
}

function checkGraphQL(source) {
  try {
    const tokens = tokenize(source);
    new Parser(tokens).document();
    return { ok: true, tokens, error: null };
  } catch (error) {
    return {
      ok: false,
      tokens: [],
      error: {
        message: error.message,
        line: error.line || 1,
        column: error.column || 1,
        offset: error.offset || 0,
      },
    };
  }
}

function formatTokens(
  tokens,
  indentText,
  minified,
  preserveComments,
  trailingNewline,
) {
  const filtered = tokens.filter(
    (token) => preserveComments || token.kind !== "comment",
  );
  let output = "",
    depth = 0,
    parens = 0;
  const lineStart = () => output.endsWith("\n") || output.length === 0;
  const trim = () => {
    output = output.replace(/[ \t]+$/g, "");
  };
  const newline = () => {
    trim();
    if (output && !output.endsWith("\n")) output += "\n";
  };
  const write = (value) => {
    if (lineStart() && !minified)
      output += indentText.repeat(Math.max(0, depth));
    output += value;
  };
  const space = () => {
    if (output && !/[\s(\[{$@]$/.test(output)) output += " ";
  };
  filtered.forEach((token, index) => {
    const prev = filtered[index - 1],
      value = token.value;
    if (token.kind === "comment") {
      if (minified || !lineStart()) newline();
      write(value);
      newline();
      return;
    }
    if (
      !minified &&
      depth > 0 &&
      parens === 0 &&
      token.kind === "name" &&
      prev &&
      ((prev.kind === "name" &&
        !["on", "implements", "repeatable"].includes(prev.value)) ||
        ["!", "]", ")", "}"].includes(prev.value)) &&
      prev.value !== "on"
    )
      newline();
    if (value === "{") {
      if (output && !/[\s\n]$/.test(output)) output += " ";
      write("{");
      depth += 1;
      if (!minified) newline();
      return;
    }
    if (value === "}") {
      if (!minified && !lineStart()) newline();
      depth = Math.max(0, depth - 1);
      write("}");
      if (!minified) newline();
      return;
    }
    if (value === "(") {
      write("(");
      parens += 1;
      return;
    }
    if (value === ")") {
      trim();
      write(")");
      parens = Math.max(0, parens - 1);
      return;
    }
    if (value === ":") {
      trim();
      write(":");
      if (!minified) output += " ";
      return;
    }
    if (value === "!") {
      trim();
      write("!");
      return;
    }
    if (value === "$") {
      if (
        !minified &&
        parens > 0 &&
        prev &&
        (prev.value === "!" || prev.kind === "name")
      )
        space();
      write("$");
      return;
    }
    if (value === "@") {
      if (prev && !["(", "@"].includes(prev.value)) space();
      write("@");
      return;
    }
    if (value === "=") {
      space();
      write("=");
      if (!minified) output += " ";
      return;
    }
    if (["|", "&"].includes(value)) {
      space();
      write(value);
      if (!minified) output += " ";
      return;
    }
    if (value === "[") {
      write("[");
      return;
    }
    if (value === "]") {
      trim();
      write("]");
      return;
    }
    if (value === "...") {
      if (output && !lineStart()) space();
      write("...");
      return;
    }
    const needsSpace =
      prev &&
      ((["name", "number", "string"].includes(prev.kind) &&
        ["name", "number", "string"].includes(token.kind)) ||
        (prev.value === "..." && token.kind === "name") ||
        (prev.value === ")" && token.kind === "name") ||
        (prev.value === "!" && token.kind === "name") ||
        (prev.value === "]" && token.kind === "name"));
    if (needsSpace) space();
    write(value);
  });
  trim();
  output = output.replace(/\n{3,}/g, "\n\n").trim();
  if (trailingNewline && output) output += "\n";
  return output;
}

function downloadText(text, filename) {
  const url = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function GraphQLFormatter() {
  const [input, setInput] = useState(QUERY_SAMPLE);
  const [output, setOutput] = useState(QUERY_SAMPLE);
  const [indent, setIndent] = useState("2");
  const [minified, setMinified] = useState(false);
  const [preserveComments, setPreserveComments] = useState(true);
  const [trailingNewline, setTrailingNewline] = useState(true);
  const fileRef = useRef(null);
  const analysis = useMemo(() => checkGraphQL(input), [input]);
  const outputLines = output.split("\n").length;
  const tokenCount = analysis.tokens.filter(
    (token) => token.kind !== "comment",
  ).length;
  const typeCount = (
    input.match(
      /\b(?:type|interface|input|enum|union|scalar)\s+[_A-Za-z][_0-9A-Za-z]*/g,
    ) || []
  ).length;
  const format = (compact = false) => {
    if (!analysis.ok) return;
    setOutput(
      formatTokens(
        analysis.tokens,
        indent === "tab" ? "\t" : " ".repeat(Number(indent)),
        compact,
        preserveComments,
        trailingNewline && !compact,
      ),
    );
    setMinified(compact);
    toast.success(compact ? "GraphQL minified" : "GraphQL formatted");
  };
  const loadFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      setInput(text);
      setOutput(text);
    };
    reader.readAsText(file);
    event.target.value = "";
  };
  const applySample = (sample) => {
    setInput(sample);
    setOutput(sample);
  };
  const copyOutput = async () => {
    try {
      await navigator.clipboard.writeText(output);
      toast.success("Output copied");
    } catch {
      toast.error("Clipboard access is unavailable.");
    }
  };

  return (
    <ToolPageShell widthClassName="max-w-7xl">
      <div className="tt-studio">
        <ToolCard>
          <div className="tt-toolbar tt-graphql-toolbar">
            <div className="tt-preset-row">
              <span>Load a starter</span>
              <button onClick={() => applySample(QUERY_SAMPLE)}>
                Query sample
              </button>
              <button onClick={() => applySample(SCHEMA_SAMPLE)}>
                Schema sample
              </button>
            </div>
            <div className="tt-button-row">
              <input
                ref={fileRef}
                type="file"
                accept=".graphql,.gql,.graphqls,.txt"
                className="tt-visually-hidden"
                onChange={loadFile}
              />
              <ToolButton
                variant="secondary"
                onClick={() => fileRef.current?.click()}
              >
                <FileUp size={16} /> Open file
              </ToolButton>
              <ToolButton variant="secondary" onClick={copyOutput}>
                <Clipboard size={16} /> Copy
              </ToolButton>
              <ToolButton
                variant="secondary"
                onClick={() => downloadText(output, "formatted.graphql")}
              >
                <Download size={16} /> Download
              </ToolButton>
            </div>
          </div>
          <div className="tt-settings-strip">
            <div className="tt-field">
              <ToolLabel htmlFor="graphql-indent">Indent</ToolLabel>
              <select
                id="graphql-indent"
                className="tt-input tt-select-small"
                value={indent}
                onChange={(event) => setIndent(event.target.value)}
              >
                <option value="2">2 spaces</option>
                <option value="4">4 spaces</option>
                <option value="tab">Tabs</option>
              </select>
            </div>
            <label className="tt-check">
              <input
                type="checkbox"
                checked={preserveComments}
                onChange={(event) => setPreserveComments(event.target.checked)}
              />
              <span>Preserve comments</span>
            </label>
            <label className="tt-check">
              <input
                type="checkbox"
                checked={trailingNewline}
                onChange={(event) => setTrailingNewline(event.target.checked)}
              />
              <span>Final newline</span>
            </label>
            <span className="tt-count-pill">
              {analysis.ok ? `${tokenCount} tokens` : "Syntax issue"}
            </span>
          </div>
          <div className="tt-code-grid">
            <div className="tt-field">
              <ToolLabel
                htmlFor="graphql-input"
                hint={`${input.length.toLocaleString()} characters`}
              >
                GraphQL source
              </ToolLabel>
              <textarea
                id="graphql-input"
                className={`tt-code-area tt-code-editor ${!analysis.ok ? "has-error" : ""}`}
                spellCheck="false"
                autoCapitalize="off"
                autoCorrect="off"
                value={input}
                onChange={(event) => setInput(event.target.value)}
              />
            </div>
            <div className="tt-field">
              <ToolLabel
                htmlFor="graphql-output"
                hint={`${outputLines} lines · ${minified ? "minified" : "formatted"}`}
              >
                Result
              </ToolLabel>
              <textarea
                id="graphql-output"
                className="tt-code-area tt-code-editor tt-code-output-area"
                spellCheck="false"
                value={output}
                onChange={(event) => setOutput(event.target.value)}
              />
            </div>
          </div>
          <div className="tt-graphql-feedback">
            {analysis.ok ? (
              <div className="tt-validation-ok">
                <Check size={16} /> No syntax errors detected
              </div>
            ) : (
              <div className="tt-validation-error">
                <strong>
                  Line {analysis.error.line}, column {analysis.error.column}
                </strong>
                <span>{analysis.error.message}</span>
                <code>
                  {input.split("\n")[analysis.error.line - 1] || ""}
                  <br />
                  {" ".repeat(Math.max(0, analysis.error.column - 1))}↑
                </code>
              </div>
            )}
            <span className="tt-graphql-footnote">
              {typeCount} type definitions found · comments{" "}
              {preserveComments ? "are kept" : "will be removed on format"}
            </span>
          </div>
          <div className="tt-button-row tt-format-actions">
            <ToolButton disabled={!analysis.ok} onClick={() => format(false)}>
              <Sparkles size={16} /> Format GraphQL
            </ToolButton>
            <ToolButton
              variant="secondary"
              disabled={!analysis.ok}
              onClick={() => format(true)}
            >
              <Minimize2 size={16} /> Minify
            </ToolButton>
            <ToolButton
              variant="secondary"
              onClick={() => {
                setInput("");
                setOutput("");
              }}
            >
              Clear
            </ToolButton>
          </div>
        </ToolCard>
        <div className="tt-layout tt-layout-two">
          <ToolCard>
            <ToolHeading
              title="What is checked?"
              description="The browser tokenizer and parser check operation, fragment, value, type, directive and schema definition structure."
            />
            <div className="tt-tips-grid">
              <p>
                <strong>Operations</strong>
                <span>
                  Queries, mutations, subscriptions, variables, fragments and
                  selection sets.
                </span>
              </p>
              <p>
                <strong>Schema language</strong>
                <span>
                  Object, interface, input, union, enum, scalar, directive and
                  schema blocks.
                </span>
              </p>
              <p>
                <strong>Precise location</strong>
                <span>
                  Unexpected characters, broken strings, missing delimiters and
                  incomplete definitions report a source line and column.
                </span>
              </p>
            </div>
          </ToolCard>
          <ToolCard>
            <ToolHeading
              title="Comments stay readable"
              description="GraphQL comments and string values pass through the formatter without being rewritten."
            />
            <ToolCallout>
              Formatting checks syntax structure in this browser. It does not
              send your queries to a server or validate fields against a remote
              schema.
            </ToolCallout>
            <div className="tt-stat-grid tt-stat-grid-three">
              <ToolStat
                label="Privacy"
                value="Local"
                detail="No query upload"
              />
              <ToolStat
                label="Comments"
                value={preserveComments ? "Preserved" : "Optional"}
                detail="Toggle in the toolbar"
              />
              <ToolStat
                label="Export"
                value=".graphql"
                detail="Copy or download"
              />
            </div>
          </ToolCard>
        </div>
        <p className="tt-privacy-note">
          <span aria-hidden="true">◆</span> Your settings stay on this device.
          No account or subscription required.
        </p>
      </div>
    </ToolPageShell>
  );
}
