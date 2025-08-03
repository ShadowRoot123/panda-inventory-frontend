import { useLanguage } from './use-language';
import { translations, getTranslation } from '../lib/translations';

export function useTranslation() {
  const { language } = useLanguage();

  const t = (key: keyof typeof translations.en): string => {
    return getTranslation(language, key);
  };

  return { t, language };
}