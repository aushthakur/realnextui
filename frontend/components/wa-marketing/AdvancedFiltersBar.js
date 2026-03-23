import { useMemo, useState, useEffect } from 'react';
import { FunnelIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { getWaFilterConfig, getFilterQueryKey } from '../../utils/waMarketingFilters';

export default function AdvancedFiltersBar({ router }) {
  const pathname = router?.pathname || '';
  const query = router?.query || {};
  const isWaPage = pathname.startsWith('/wa-marketing');

  const config = useMemo(() => getWaFilterConfig(pathname), [pathname]);
  const [isOpen, setIsOpen] = useState(false);
  const [values, setValues] = useState({});

  useEffect(() => {
    if (!config) return;
    const nextValues = {};
    config.fields.forEach((field) => {
      const key = getFilterQueryKey(field.key);
      nextValues[field.key] = typeof query[key] === 'string' ? query[key] : '';
    });
    setValues(nextValues);
  }, [config, query]);

  if (!isWaPage || !config) return null;

  const activeCount = config.fields.filter((field) => {
    const val = values[field.key];
    return typeof val === 'string' && val.trim() !== '' && val !== 'all';
  }).length;

  const updateValue = (fieldKey, value) => {
    setValues((prev) => ({ ...prev, [fieldKey]: value }));
  };

  const applyFilters = () => {
    const nextQuery = { ...query };

    config.fields.forEach((field) => {
      const queryKey = getFilterQueryKey(field.key);
      const raw = (values[field.key] || '').toString().trim();
      if (!raw || raw === 'all') {
        delete nextQuery[queryKey];
      } else {
        nextQuery[queryKey] = raw;
      }
    });

    router.push({ pathname: router.pathname, query: nextQuery }, undefined, { shallow: true });

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('wa-marketing-filters-change', {
        detail: { pathname: router.pathname, query: nextQuery }
      }));
    }
  };

  const clearFilters = () => {
    const nextQuery = { ...query };
    config.fields.forEach((field) => {
      delete nextQuery[getFilterQueryKey(field.key)];
    });

    const reset = {};
    config.fields.forEach((field) => {
      reset[field.key] = '';
    });
    setValues(reset);

    router.push({ pathname: router.pathname, query: nextQuery }, undefined, { shallow: true });
  };

  return (
    <div className="mb-4 rounded-xl border border-border/50 bg-card/40 p-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FunnelIcon className="h-4 w-4 text-primary" />
          <p className="text-sm font-semibold text-white">{config.title}</p>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
            {activeCount} active
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="h-8 px-3 rounded-md text-xs font-medium border border-border/50 text-gray-300 hover:text-white hover:border-primary/30"
          >
            {isOpen ? 'Hide Filters' : 'Advanced Filters'}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="mt-3 border-t border-border/40 pt-3">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            {config.fields.map((field) => (
              <div key={field.key}>
                <label className="block text-[11px] text-gray-400 mb-1">{field.label}</label>
                {field.type === 'select' ? (
                  <select
                    value={values[field.key] || ''}
                    onChange={(e) => updateValue(field.key, e.target.value)}
                    className="w-full h-9 rounded-md bg-[#0E1117] border border-border/50 px-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-primary/40"
                  >
                    <option value="">All</option>
                    {field.options?.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type === 'date' ? 'date' : 'text'}
                    value={values[field.key] || ''}
                    placeholder={field.placeholder || ''}
                    onChange={(e) => updateValue(field.key, e.target.value)}
                    className="w-full h-9 rounded-md bg-[#0E1117] border border-border/50 px-2 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:ring-1 focus:ring-primary/40"
                  />
                )}
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={applyFilters}
              className="h-8 px-3 rounded-md text-xs font-semibold bg-primary text-black hover:bg-primary/90"
            >
              Apply
            </button>
            <button
              type="button"
              onClick={clearFilters}
              className="h-8 px-3 rounded-md text-xs font-medium border border-border/50 text-gray-300 hover:text-white"
            >
              <XMarkIcon className="inline h-3 w-3 mr-1" />
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
