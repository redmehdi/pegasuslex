interface ImportMetaEnv {
  readonly PUBLIC_CONTACT_EMAIL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** ISO date of the latest content change (latest commit, else build time). Set in astro.config.mjs. */
declare const __CONTENT_UPDATED__: string;

/** WebMCP declarative tools: a form annotated with a tool name and description. */
declare namespace astroHTML.JSX {
  interface FormHTMLAttributes {
    toolname?: string;
    tooldescription?: string;
  }
}
