import fs from 'fs';
import path from 'path';
import { ErrorCodeType } from '../constants/errorCodes';
import logger from '../config/logger';

// Define supported languages
export type SupportedLanguage = 'en' | 'hi' | 'es';

// Type for translation dictionaries
interface TranslationDictionary {
  [key: string]: string;
}

/**
 * Service for handling translations of error messages
 */
class TranslationService {
  private translations: Record<SupportedLanguage, TranslationDictionary> = {
    en: {},
    hi: {},
    es: {},
  };

  private defaultLanguage: SupportedLanguage = 'en';

  constructor() {
    this.loadTranslations();
  }

  /**
   * Load all translation files
   */
  private loadTranslations(): void {
    try {
      const localesDir = path.join(__dirname, '..', 'locales');

      // Load English translations
      this.translations.en = JSON.parse(fs.readFileSync(path.join(localesDir, 'en.json'), 'utf8'));

      // Load Hindi translations
      this.translations.hi = JSON.parse(fs.readFileSync(path.join(localesDir, 'hi.json'), 'utf8'));

      // Load Spanish translations
      this.translations.es = JSON.parse(fs.readFileSync(path.join(localesDir, 'es.json'), 'utf8'));

      logger.info('Translations loaded successfully');
    } catch (error) {
      logger.error('Failed to load translations', { error });
      // Initialize with empty objects if files can't be loaded
      this.translations = {
        en: {},
        hi: {},
        es: {},
      };
    }
  }

  /**
   * Get language from Accept-Language header
   * @param acceptLanguage Accept-Language header value
   * @returns Supported language code or default language
   */
  public getLanguageFromHeader(acceptLanguage?: string): SupportedLanguage {
    if (!acceptLanguage) {
      return this.defaultLanguage;
    }

    // Parse the Accept-Language header
    const languages = acceptLanguage
      .split(',')
      .map((lang) => {
        const [code, qValue] = lang.split(';q=');
        return {
          code: code.trim().toLowerCase().split('-')[0], // Get primary language part
          quality: qValue ? parseFloat(qValue) : 1.0,
        };
      })
      .sort((a, b) => b.quality - a.quality); // Sort by quality

    // Find the first supported language
    for (const lang of languages) {
      if (lang.code === 'hi') return 'hi';
      if (lang.code === 'en') return 'en';
      if (lang.code === 'es') return 'es';
    }

    return this.defaultLanguage;
  }

  /**
   * Translate an error code to a human-readable message
   * @param errorCode Error code to translate
   * @param language Target language
   * @param params Optional parameters for message interpolation
   * @returns Translated message
   */
  public translate(
    errorCode: ErrorCodeType | string,
    language: SupportedLanguage = this.defaultLanguage,
    params?: Record<string, string | number>,
  ): string {
    // Get translations for requested language
    const translations = this.translations[language] || this.translations[this.defaultLanguage];

    // Look up the translation
    let message = translations[errorCode];

    // Fall back to default language if not found
    if (!message && language !== this.defaultLanguage) {
      message = this.translations[this.defaultLanguage][errorCode];
    }

    // If still not found, return the error code itself
    if (!message) {
      logger.warn(`Missing translation for error code: ${errorCode}`);
      return errorCode;
    }

    // Replace parameters in the message if provided
    if (params) {
      return this.interpolateParams(message, params);
    }

    return message;
  }

  /**
   * Replace parameters in a message
   * @param message Message with placeholders like {param}
   * @param params Parameters to replace
   * @returns Interpolated message
   */
  private interpolateParams(message: string, params: Record<string, string | number>): string {
    return message.replace(/{(\w+)}/g, (match, key) => {
      return params[key] !== undefined ? String(params[key]) : match;
    });
  }
}

// Export singleton instance
export default new TranslationService();
