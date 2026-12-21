// In JavaScript anything can be thrown, not only an Error.
export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
