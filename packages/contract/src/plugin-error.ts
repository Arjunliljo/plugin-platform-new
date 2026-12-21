// A plugin throws this to refuse a request, e.g. for wrong input.
export class PluginError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: 400 | 404 | 409, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}
