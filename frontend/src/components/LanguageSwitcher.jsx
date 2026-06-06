import React from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Language switcher toggle: EN ↔ AR
 * Switches HTML dir attribute and persists to localStorage.
 */
const LanguageSwitcher = () => {
  const { i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  const toggle = (lang) => {
    if (i18n.language === lang) return;
    i18n.changeLanguage(lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', lang);
    // Update body font
    document.body.style.fontFamily =
      lang === 'ar' ? "'Cairo', sans-serif" : "'Inter', sans-serif";
  };

  return (
    <div className="lang-switcher" role="group" aria-label="Language selection">
      <button
        id="lang-en-btn"
        className={`lang-btn ${!isAr ? 'active' : ''}`}
        onClick={() => toggle('en')}
        aria-pressed={!isAr}
      >
        EN
      </button>
      <button
        id="lang-ar-btn"
        className={`lang-btn ${isAr ? 'active' : ''}`}
        onClick={() => toggle('ar')}
        aria-pressed={isAr}
      >
        ع
      </button>
    </div>
  );
};

export default LanguageSwitcher;
