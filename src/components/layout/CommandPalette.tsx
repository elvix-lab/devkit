import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { TOOLS_LIST, TOOL_CATEGORIES } from '../../tools/registry';
import { getCategoryText, getToolText } from '../../i18n/tools';
import { Search, CornerDownLeft, Star } from 'lucide-react';
import { Modal } from '../ui';

export const CommandPalette: React.FC = () => {
  const navigate = useNavigate();
  const { commandPaletteOpen, setCommandPaletteOpen, setActiveToolId, isFavorite, locale, t } = useApp();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery('');
      setSelectedIndex(0);
      inputRef.current?.focus();
    }
  }, [commandPaletteOpen]);

  if (!commandPaletteOpen) return null;

  const filteredTools = TOOLS_LIST.filter((tool) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    const toolText = getToolText(tool, locale);
    return (
      toolText.name.toLowerCase().includes(q) ||
      toolText.description.toLowerCase().includes(q) ||
      tool.name.toLowerCase().includes(q) ||
      tool.nameEn.toLowerCase().includes(q) ||
      tool.description.toLowerCase().includes(q) ||
      tool.keywords.some((k) => k.toLowerCase().includes(q))
    );
  });

  const handleSelect = (toolId: string) => {
    setActiveToolId(toolId);
    navigate(`/tools/${toolId}`);
    setCommandPaletteOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < filteredTools.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : filteredTools.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredTools[selectedIndex]) {
        handleSelect(filteredTools[selectedIndex].id);
      }
    }
  };

  return (
    <Modal
      isOpen={commandPaletteOpen}
      onClose={() => setCommandPaletteOpen(false)}
      align="top"
      maxWidthClassName="max-w-xl"
      backdropClassName="bg-slate-950/50"
      panelClassName="rounded-xl max-h-[68vh]"
    >
      <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
        <Search className="w-4 h-4 text-slate-400 shrink-0" />
        <input
          ref={inputRef}
          autoFocus
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedIndex(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder={t('palette.placeholder')}
          className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
        />
        <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
          ESC
        </kbd>
      </div>

      <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
        {filteredTools.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">
            {t('palette.empty', { query })}
          </div>
        ) : (
          filteredTools.map((tool, idx) => {
            const Icon = tool.icon;
            const isSelected = idx === selectedIndex;
            const category = TOOL_CATEGORIES.find((c) => c.id === tool.categoryId);
            const toolText = getToolText(tool, locale);
            const catText = category ? getCategoryText(category, locale) : null;
            const favorite = isFavorite(tool.id);

            return (
              <button
                key={tool.id}
                onClick={() => handleSelect(tool.id)}
                onMouseEnter={() => setSelectedIndex(idx)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors duration-75 cursor-pointer ${
                  isSelected
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="p-1.5 rounded-md shrink-0 text-white"
                    style={{ backgroundColor: 'var(--primary)' }}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-xs sm:text-sm truncate">
                        {toolText.name}
                      </span>
                      {locale !== 'en' && (
                        <span className="text-[11px] font-mono text-slate-400 truncate">
                          {tool.nameEn}
                        </span>
                      )}
                      {favorite && (
                        <Star className="w-3 h-3 text-amber-500 fill-current shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 truncate max-w-md">
                      {toolText.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-3">
                  {catText && (
                    <span className="text-[11px] text-slate-400 hidden sm:inline-block">
                      {catText.name}
                    </span>
                  )}
                  {isSelected && (
                    <CornerDownLeft className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>

      <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
        <div className="flex items-center gap-3">
          <span>
            <kbd className="px-1 py-0.5 bg-slate-200 dark:bg-slate-700 rounded text-[10px]">↑</kbd>{' '}
            <kbd className="px-1 py-0.5 bg-slate-200 dark:bg-slate-700 rounded text-[10px]">↓</kbd>{' '}
            {t('palette.select')}
          </span>
          <span>
            <kbd className="px-1 py-0.5 bg-slate-200 dark:bg-slate-700 rounded text-[10px]">Enter</kbd>{' '}
            {t('palette.open')}
          </span>
        </div>
        <span className="tabular-nums font-mono">{t('palette.count', { count: filteredTools.length })}</span>
      </div>
    </Modal>
  );
};
