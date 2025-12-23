import { useState } from 'react';

type Rules<T> = Partial<{ [K in keyof T]: (value: T[K] | undefined) => string | undefined }>;

export default function useFormValidation<T extends Record<string, any> = Record<string, any>>() {
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});

  function validate(rules: Rules<T>, values: Partial<T>) {
    const next: Partial<Record<keyof T, string>> = {};

    (Object.keys(rules) as Array<keyof T>).forEach((k) => {
      const rule = rules[k];
      if (!rule) return;
      const err = rule(values[k]);
      if (err) next[k] = err;
    });

    setErrors(next);
    const valid = Object.keys(next).length === 0;
    return { valid, errors: next } as const;
  }

  function clearField(key: keyof T) {
    setErrors((p) => {
      const copy = { ...(p as any) } as Partial<Record<keyof T, string>>;
      delete copy[key];
      return copy;
    });
  }

  function reset() {
    setErrors({});
  }

  return { errors, validate, clearField, reset, setErrors } as const;
}
