declare module "sanitize-html" {
  export type SanitizeOptions = {
    allowedTags?: string[];
    allowedAttributes?: Record<string, string[]>;
    [key: string]: unknown;
  };

  export default function sanitizeHtml(html: string, options?: SanitizeOptions): string;
}
