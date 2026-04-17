/**
 * Sanitize user input before embedding in an AI prompt.
 * Strips control characters, excessive whitespace, and common prompt injection patterns.
 */
export function sanitizeForPrompt(input: string): string {
  return (
    input
      // Remove control characters (except newline/tab)
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
      // Collapse excessive whitespace
      .replace(/\s{3,}/g, "  ")
      // Strip common prompt injection delimiters
      .replace(/```/g, "")
      .replace(/<\/?[a-zA-Z][^>]*>/g, "") // HTML tags
      // Limit length
      .slice(0, 200)
      .trim()
  )
}
