import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { createCheckSchema } from '@shared/checkSchemas';
import { apiFetch } from '../lib/api';

const LANG_STORAGE_KEY = 'satark:preferred_language';
const VALID_LANGS = new Set(['en', 'hi', 'kn']);

function getInitialLanguage() {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && VALID_LANGS.has(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

/**
 * Manages form state, shared Zod validation, API submission, and friendly error
 * mapping for the Scam Analyzer page (/check).
 */
export function useCheckAnalyzer() {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [language, setLanguageState] = useState(getInitialLanguage);
  const [fieldErrors, setFieldErrors] = useState({ text: '', url: '' });
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setLanguage = useCallback((nextLang) => {
    setLanguageState(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const applyExample = useCallback((example) => {
    setText(example.text || '');
    setUrl(example.url || '');
    setFieldErrors({ text: '', url: '' });
    setSubmitError('');
  }, []);

  const submitCheck = useCallback(
    async ({ onInvalidField } = {}) => {
      setFieldErrors({ text: '', url: '' });
      setSubmitError('');

      const parsed = createCheckSchema.safeParse({ text, url, language });
      if (!parsed.success) {
        const nextErrors = { text: '', url: '' };
        let firstInvalid = null;

        for (const issue of parsed.error.issues) {
          const field = issue.path[0] === 'url' ? 'url' : 'text';
          if (!nextErrors[field]) {
            nextErrors[field] = issue.message;
          }
          if (!firstInvalid) {
            firstInvalid = field;
          }
        }

        setFieldErrors(nextErrors);
        if (firstInvalid && onInvalidField) {
          onInvalidField(firstInvalid);
        }
        return false;
      }

      setIsSubmitting(true);
      try {
        const response = await apiFetch('/checks', {
          method: 'POST',
          body: JSON.stringify(parsed.data),
        });
        const check = response?.data;
        if (!check?.id) {
          throw new Error('Missing check ID');
        }
        navigate(`/check/${check.id}`, { state: { check } });
        return true;
      } catch (err) {
        if (err.status === 429) {
          setSubmitError(
            'Daily limit reached (up to 50 checks per day) or too many requests. Please wait and try again later.',
          );
        } else if (err.status === 400) {
          setSubmitError(err.data?.error?.message || 'Please check your input and try again.');
        } else {
          setSubmitError(
            'Unable to reach the Satark analysis server right now. Please try again in a moment.',
          );
        }
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [text, url, language, navigate],
  );

  return {
    text,
    setText,
    url,
    setUrl,
    language,
    setLanguage,
    fieldErrors,
    submitError,
    isSubmitting,
    applyExample,
    submitCheck,
  };
}

