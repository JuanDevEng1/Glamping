"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { schemaTypes } from "./sanity/schemaTypes";

export default defineConfig({
  name: "lauburu",
  title: "Lauburu Glamping",
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  basePath: "/studio",
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .id("root")
          .title("Contenido")
          .items(S.documentTypeListItems())
          .singletons(),
    }),
    visionTool(),
  ],
  schema: { types: schemaTypes },
  document: {
    singletons: ["siteContent", "configuracionGlamping"],
  },
});
