/**
 * Dev only: the last console errors and warnings, kept in memory so the dev screens can show
 * what the red LogBox pill refers to. Metro prints them to a terminal this session cannot read.
 */
export const devErrors: string[] = [];

export function captureConsole(): void {
  if (!__DEV__) return;
  const wrap = (level: 'error' | 'warn') => {
    const original = console[level].bind(console);
    console[level] = (...args: unknown[]) => {
      const line = args
        .map((a) =>
          a instanceof Error
            ? `${a.name}: ${a.message}`
            : typeof a === 'string'
              ? a
              : JSON.stringify(a),
        )
        .join(' ')
        .slice(0, 400);
      devErrors.push(`${new Date().toISOString().slice(11, 19)} ${level}: ${line}`);
      if (devErrors.length > 20) devErrors.shift();
      original(...args);
    };
  };
  wrap('error');
  wrap('warn');
}
