import React, { useMemo, useState } from 'react';
import { Search, ArrowRight } from 'lucide-react';
import {
  INITIAL_TASK_PRICE_NGN,
  TASK_CATEGORIES,
  formatNaira,
} from '../../data/pricingCatalog';
import { TaskCategorySlug, TaskServicePriceItem } from '../../types/database';

interface PriceListSectionProps {
  services: TaskServicePriceItem[];
  onSelectService?: (service: TaskServicePriceItem) => void;
  actionButtonLabel?: string;
  compact?: boolean;
}

export const PriceListSection: React.FC<PriceListSectionProps> = ({
  services,
  onSelectService,
  actionButtonLabel = 'Create Campaign',
  compact = false,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | TaskCategorySlug>(
    'all'
  );
  const [searchQuery, setSearchQuery] = useState('');

  const activeServices = useMemo(() => {
    return services.filter((item) => {
      if (!item.active) return false;
      const matchesCategory =
        activeCategory === 'all' || item.categorySlug === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.serviceName.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.categoryName.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [services, activeCategory, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Category Filter Bar + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div
          className="flex items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-xl overflow-x-auto"
          role="tablist"
          aria-label="Task Categories"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            onClick={() => setActiveCategory('all')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeCategory === 'all'
                ? 'bg-[#102A43] text-white'
                : 'text-[#243447] hover:bg-[#F5F7FA]'
            }`}
          >
            All Categories
          </button>
          {TASK_CATEGORIES.filter((cat) => cat.active).map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat.slug}
              onClick={() => setActiveCategory(cat.slug)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeCategory === cat.slug
                  ? 'bg-[#102A43] text-white'
                  : 'text-[#243447] hover:bg-[#F5F7FA]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search
            className="w-4 h-4 text-[#718096] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search service or description..."
            aria-label="Search task price list"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-[#243447] placeholder:text-[#718096] focus:outline-none focus:border-[#0D9668]"
          />
        </div>
      </div>

      {/* Pricing Summary Banner */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#102A43]">
            Standard Initial Marketplace Rate: {formatNaira(INITIAL_TASK_PRICE_NGN)} per completed task
          </p>
          <p className="text-xs text-[#718096] mt-0.5">
            Transparent flat pricing across every category with zero hidden charges or extra platform markups.
          </p>
        </div>
        <div className="font-mono text-sm font-semibold text-[#0D9668] tabular-nums whitespace-nowrap">
          Rate: {formatNaira(INITIAL_TASK_PRICE_NGN)} / Task
        </div>
      </div>

      {/* Desktop Structured Price Table */}
      <div className="hidden md:block bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F5F7FA]">
                <th className="py-3.5 px-5 text-xs font-semibold text-[#718096]">
                  Category
                </th>
                <th className="py-3.5 px-5 text-xs font-semibold text-[#718096]">
                  Service Name
                </th>
                <th className="py-3.5 px-5 text-xs font-semibold text-[#718096]">
                  Service Description
                </th>
                {!compact && (
                  <th className="py-3.5 px-5 text-xs font-semibold text-[#718096]">
                    Verification Standard
                  </th>
                )}
                <th className="py-3.5 px-5 text-xs font-semibold text-[#718096] text-right whitespace-nowrap">
                  Price / Task
                </th>
                {onSelectService && (
                  <th className="py-3.5 px-5 text-xs font-semibold text-[#718096] text-right">
                    Action
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {activeServices.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-[#F5F7FA]/70 transition-colors"
                >
                  <td className="py-4 px-5 text-xs font-medium text-[#718096] whitespace-nowrap align-top">
                    {item.categoryName}
                  </td>
                  <td className="py-4 px-5 text-sm font-semibold text-[#102A43] align-top">
                    {item.serviceName}
                  </td>
                  <td className="py-4 px-5 text-sm text-[#243447] leading-relaxed align-top max-w-md">
                    {item.description}
                  </td>
                  {!compact && (
                    <td className="py-4 px-5 text-xs text-[#718096] leading-relaxed align-top max-w-xs">
                      {item.verificationStandard}
                    </td>
                  )}
                  <td className="py-4 px-5 text-right align-top whitespace-nowrap">
                    <span className="font-mono text-sm font-bold text-[#0D9668] tabular-nums">
                      {formatNaira(item.pricePerTaskNgn)}
                    </span>
                    <span className="block text-[11px] text-[#718096]">
                      per task
                    </span>
                  </td>
                  {onSelectService && (
                    <td className="py-4 px-5 text-right align-top whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectService(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#102A43] border border-slate-200 hover:border-[#0D9668] hover:text-[#0D9668] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>{actionButtonLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {activeServices.length === 0 && (
                <tr>
                  <td
                    colSpan={onSelectService ? 6 : 5}
                    className="py-10 px-5 text-center text-sm text-[#718096]"
                  >
                    No services match your search filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Pricing Cards */}
      <div className="md:hidden grid grid-cols-1 gap-3">
        {activeServices.map((item) => (
          <div
            key={item.id}
            className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#718096]">
                  {item.categoryName}
                </p>
                <h3 className="font-display text-base font-bold text-[#102A43] mt-0.5">
                  {item.serviceName}
                </h3>
              </div>
              <div className="text-right shrink-0">
                <span className="font-mono text-base font-bold text-[#0D9668] tabular-nums">
                  {formatNaira(item.pricePerTaskNgn)}
                </span>
                <span className="block text-[11px] text-[#718096]">
                  per task
                </span>
              </div>
            </div>
            <p className="text-sm text-[#243447] leading-relaxed">
              {item.description}
            </p>
            {!compact && (
              <p className="text-xs text-[#718096]">
                Proof: {item.verificationStandard}
              </p>
            )}
            {onSelectService && (
              <button
                type="button"
                onClick={() => onSelectService(item)}
                className="w-full py-2.5 px-4 rounded-lg border border-slate-200 text-xs font-semibold text-[#102A43] hover:border-[#0D9668] hover:text-[#0D9668] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>{actionButtonLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ))}
        {activeServices.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-sm text-[#718096]">
            No services match your search filter.
          </div>
        )}
      </div>
    </div>
  );
};
