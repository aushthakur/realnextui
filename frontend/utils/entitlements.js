const FEATURE_GROUPS = {
  wa_marketing: ['wa_marketing', 'campaigns', 'templates', 'workflows', 'quick_replies', 'meta_ads', 'contacts', 'conversations', 'flows', 'ai_bots', 'knowledge_base'],
  lms: ['lms', 'leads', 'followups', 'lead_center'],
  inventory: ['inventory', 'catalog']
};

const NAV_FEATURE_MAP = {
  lms: 'lms',
  wa_marketing: 'wa_marketing',
  inventory: 'inventory'
};

const PATH_FEATURE_MAP = [
  { prefix: '/wa-marketing', feature: 'wa_marketing' },
  { prefix: '/lms', feature: 'lms' },
  { prefix: '/inventory', feature: 'inventory' }
];

const PATH_MENU_MAP = [
  { prefix: '/wa-marketing', menuId: 'wa_marketing' },
  { prefix: '/lms', menuId: 'lms' },
  { prefix: '/inventory', menuId: 'inventory' },
  { prefix: '/team', menuId: 'team' },
  { prefix: '/analytics', menuId: 'analytics' },
  { prefix: '/billing', menuId: 'payments' },
  { prefix: '/payments', menuId: 'payments' }
];

const normalize = (value = '') => value.toString().toLowerCase().trim();

export const getFeatureFamily = (featureCode) => {
  const normalized = normalize(featureCode);
  const family = Object.values(FEATURE_GROUPS).find((codes) => codes.includes(normalized));
  return family || [featureCode];
};

export const normalizeEnabledFeatures = (subscriptionFeatures = [], overrideFeatures = {}) => {
  const enabled = new Set();

  if (Array.isArray(subscriptionFeatures)) {
    subscriptionFeatures.forEach((code) => {
      getFeatureFamily(code).forEach((x) => enabled.add(x));
    });
  } else if (subscriptionFeatures && typeof subscriptionFeatures === 'object') {
    Object.entries(subscriptionFeatures).forEach(([code, value]) => {
      if (value) getFeatureFamily(code).forEach((x) => enabled.add(x));
    });
  }

  if (overrideFeatures && typeof overrideFeatures === 'object') {
    Object.entries(overrideFeatures).forEach(([code, value]) => {
      const family = getFeatureFamily(code);
      if (value === false) {
        family.forEach((x) => enabled.delete(x));
      } else if (value === true) {
        family.forEach((x) => enabled.add(x));
      }
    });
  }

  return enabled;
};

export const isFeatureEnabled = (featureCode, enabledSet) => {
  const family = getFeatureFamily(featureCode);
  return family.some((code) => enabledSet?.has(code));
};

export const getRequiredFeatureForNavItem = (menuId) => NAV_FEATURE_MAP[menuId] || null;

export const getRequiredFeatureForPath = (pathname = '') => {
  const hit = PATH_FEATURE_MAP.find((x) => pathname.startsWith(x.prefix));
  return hit ? hit.feature : null;
};

export const getMenuIdForPath = (pathname = '') => {
  const hit = PATH_MENU_MAP.find((x) => pathname.startsWith(x.prefix));
  return hit ? hit.menuId : null;
};
