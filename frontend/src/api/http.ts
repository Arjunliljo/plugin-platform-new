import type { ErrorBody } from '@platform/contract';

type Method = 'GET' | 'POST' | 'DELETE';

export async function request<T>(method: Method, url: string, body?: object): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: body && { 'content-type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  if (!response.ok) throw new Error(await readErrorMessage(response));
  return response.json() as Promise<T>;
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const { error } = (await response.json()) as ErrorBody;
    return error.message;
  } catch {
    // not JSON, so it is not from our API, e.g. the server is down
    return `The server does not answer (${response.status})`;
  }
}
