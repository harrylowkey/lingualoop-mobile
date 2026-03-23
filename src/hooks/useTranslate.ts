import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { translate } from '../api/translate';
import { TRANSLATION_DEBOUNCE_MS } from '../utils/constants';

export function useTranslate(
  text: string,
  sourceLang: string,
  targetLang: string,
) {
  const [debouncedText, setDebouncedText] = useState(text);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedText(text);
    }, TRANSLATION_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [text]);

  return useQuery({
    queryKey: ['translate', debouncedText, sourceLang, targetLang],
    queryFn: async () => {
      const response = await translate(debouncedText, sourceLang, targetLang);

      if (response.error) {
        throw new Error(response.error.message);
      }

      return response.data.translation;
    },
    enabled: debouncedText.length > 0,
  });
}
