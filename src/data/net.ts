/* Small helpers shared by the data layer (search, card). */

export const abortError = () => Object.assign(new Error('Aborted'), { name: 'AbortError' });

/** Waits `ms`, or rejects early with an AbortError when the screen goes away. */
export const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(abortError());
    const id = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(id);
      reject(abortError());
    });
  });
