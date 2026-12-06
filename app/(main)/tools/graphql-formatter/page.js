import { withToolMetadata } from "@/lib/toolMetadata";
import GraphQLFormatter from "@/app/(main)/tools-compo/tools/GraphQLFormatter";
import React from "react";

export const metadata = withToolMetadata("/tools/graphql-formatter", {
  alternates: { canonical: "https://toolstrek.vercel.app/tools/graphql-formatter" },
  title: "GraphQL Formatter & Syntax Checker",
  description:
    "Format, minify and check GraphQL queries, mutations, fragments and schema definitions. Find syntax errors by line and column while preserving comments.",
});

const page = () => {
  return (
    <div>
      <GraphQLFormatter />
    </div>
  );
};

export default page;
