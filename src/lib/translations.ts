export type Language = 'en' | 'am' | 'or' | 'ti';

export const translations = {
  en: {
    // Navigation
    dashboard: 'Dashboard',
    products: 'Products',
    inventory: 'Inventory',
    settings: 'Settings',
    
    // Settings page
    settingsTitle: 'Settings',
    settingsDescription: 'Manage your application preferences',
    theme: 'Theme',
    themeDescription: 'Choose your preferred color theme for the application',
    colorTheme: 'Color Theme',
    language: 'Language',
    languageDescription: 'Select your preferred language for the interface',
    interfaceLanguage: 'Interface Language',
    
    // Theme options
    light: 'Light',
    dark: 'Dark',
    blue: 'Blue',
    green: 'Green',
    
    // Common
    loading: 'Loading...',
    search: 'Search...',
    save: 'Save',
    cancel: 'Cancel',
    edit: 'Edit',
    delete: 'Delete',
    add: 'Add',
    create: 'Create',
  },
  am: {
    // Navigation
    dashboard: 'ዳሽቦርድ',
    products: 'ምርቶች',
    inventory: 'ክምችት',
    settings: 'ቅንብሮች',
    
    // Settings page
    settingsTitle: 'ቅንብሮች',
    settingsDescription: 'የመተግበሪያ ምርጫዎችዎን ያስተዳድሩ',
    theme: 'ገጽታ',
    themeDescription: 'ለመተግበሪያው የሚመርጡትን የቀለም ገጽታ ይምረጡ',
    colorTheme: 'የቀለም ገጽታ',
    language: 'ቋንቋ',
    languageDescription: 'ለበይነገጹ የሚመርጡትን ቋንቋ ይምረጡ',
    interfaceLanguage: 'የበይነገጽ ቋንቋ',
    
    // Theme options
    light: 'ብሩህ',
    dark: 'ጨለማ',
    blue: 'ሰማያዊ',
    green: 'አረንጓዴ',
    
    // Common
    loading: 'በመጫን ላይ...',
    search: 'ፈልግ...',
    save: 'አስቀምጥ',
    cancel: 'ሰርዝ',
    edit: 'አርም',
    delete: 'ሰርዝ',
    add: 'ጨምር',
    create: 'ፍጠር',
  },
  or: {
    // Navigation
    dashboard: 'Gabatee',
    products: 'Oomishaalee',
    inventory: 'Kuusaa',
    settings: 'Qindaa\'ina',
    
    // Settings page
    settingsTitle: 'Qindaa\'ina',
    settingsDescription: 'Filannoo aplikeeshinii keetii bulchi',
    theme: 'Bifa',
    themeDescription: 'Bifa halluu aplikeeshinii keetii filadhu',
    colorTheme: 'Bifa Halluu',
    language: 'Afaan',
    languageDescription: 'Afaan walqunnamtii keetii filadhu',
    interfaceLanguage: 'Afaan Walqunnamtii',
    
    // Theme options
    light: 'Ifa',
    dark: 'Dukkanaa\'aa',
    blue: 'Halluu samii',
    green: 'Magariisa',
    
    // Common
    loading: 'Fe\'aa jira...',
    search: 'Barbaadi...',
    save: 'Olkaa\'i',
    cancel: 'Dhiisi',
    edit: 'Fooyyessi',
    delete: 'Haqi',
    add: 'Dabali',
    create: 'Uumi',
  },
  ti: {
    // Navigation
    dashboard: 'ዳሽቦርድ',
    products: 'ፍርያት',
    inventory: 'መኽዘን',
    settings: 'ምቅናጽ',
    
    // Settings page
    settingsTitle: 'ምቅናጽ',
    settingsDescription: 'ናይ መተግበሪ ምርጫታትካ ኣመሓድር',
    theme: 'መልክዕ',
    themeDescription: 'ናይ መተግበሪ ሕብሪ መልክዕ ምረጽ',
    colorTheme: 'ሕብሪ መልክዕ',
    language: 'ቋንቋ',
    languageDescription: 'ናይ መተግበሪ ቋንቋ ምረጽ',
    interfaceLanguage: 'ናይ መተግበሪ ቋንቋ',
    
    // Theme options
    light: 'ብሩህ',
    dark: 'ጸልማት',
    blue: 'ሰማያዊ',
    green: 'ቀጠልያ',
    
    // Common
    loading: 'ይጽዕን ኣሎ...',
    search: 'ደልይ...',
    save: 'ዓቅብ',
    cancel: 'ሰርዝ',
    edit: 'ኣርም',
    delete: 'ሰርዝ',
    add: 'ወስኽ',
    create: 'ፍጠር',
  },
} as const;

export function getTranslation(language: Language, key: keyof typeof translations.en): string {
  return translations[language][key] || translations.en[key];
}