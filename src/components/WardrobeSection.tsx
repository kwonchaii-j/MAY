import React, { useState } from 'react';
import { ClothingItem, ClothingCategory, Season, CATEGORY_LABELS } from '../types';
import { ClothingIcon } from './ClothingIcon';
import { Search, SlidersHorizontal, Trash2, Calendar, Shirt, Sparkles, Plus, Check } from 'lucide-react';

interface WardrobeSectionProps {
  items: ClothingItem[];
  onDeleteItem: (id: string) => void;
  onAddToCodi: (item: ClothingItem) => void;
  selectedCodiIds: string[];
  onOpenAddModal: () => void;
}

export const WardrobeSection: React.FC<WardrobeSectionProps> = ({
  items,
  onDeleteItem,
  onAddToCodi,
  selectedCodiIds,
  onOpenAddModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ClothingCategory | 'all'>('all');
  const [selectedSeason, setSelectedSeason] = useState<Season | 'all'>('all');
  const [selectedStyle, setSelectedStyle] = useState<string>('all');

  // Gather unique styles for filter dropdown
  const allStyles = Array.from(
    new Set(items.map((i) => i.style).filter(Boolean))
  ) as string[];

  // Filter clothes logic
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.color.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.material && item.material.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;

    const matchesSeason =
      selectedSeason === 'all' ||
      item.seasons.includes(selectedSeason) ||
      item.seasons.includes('사계절');

    const matchesStyle = selectedStyle === 'all' || item.style === selectedStyle;

    return matchesSearch && matchesCategory && matchesSeason && matchesStyle;
  });

  return (
    <div className="space-y-6">
      {/* Search and Filters Bar */}
      <div className="bg-white border border-stone-200/85 p-4 md:p-6 rounded-3xl shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder="옷 이름, 색상 혹은 소재 카테고리 검색... (예: 옥스포드, 슬랙스)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-stone-50 border border-stone-200 focus:border-stone-400 focus:ring-1 focus:ring-stone-400 rounded-xl text-stone-800 text-sm placeholder-stone-400 outline-none transition"
            />
          </div>
          <button
            onClick={onOpenAddModal}
            className="py-2.5 px-5 bg-stone-900 border border-stone-900 hover:bg-stone-800 text-white font-medium rounded-xl text-sm transition flex items-center justify-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            새 옷 등록하기
          </button>
        </div>

        {/* Detailed Filters row */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-stone-100 text-xs">
          <div className="flex items-center gap-1.5 text-stone-500 mr-1 shrink-0">
            <SlidersHorizontal className="w-4 h-4" />
            <span>상세 분류 필터 :</span>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-1">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`py-1.5 px-3.5 rounded-full font-medium transition ${
                selectedCategory === 'all'
                  ? 'bg-stone-950 text-white'
                  : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
              }`}
            >
              전체 종류
            </button>
            {Object.entries(CATEGORY_LABELS).map(([key, value]) => (
              <button
                key={key}
                onClick={() => setSelectedCategory(key as ClothingCategory)}
                className={`py-1.5 px-3.5 rounded-full font-medium transition ${
                  selectedCategory === key
                    ? 'bg-stone-950 text-white'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
                }`}
              >
                {value}
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-stone-200 mx-1.5 hidden md:block" />

          {/* Season Filter Dropdown */}
          <select
            value={selectedSeason}
            onChange={(e) => setSelectedSeason(e.target.value as Season | 'all')}
            className="bg-stone-50 border border-stone-200 text-stone-700 py-1.5 px-3.5 rounded-lg font-medium hover:bg-stone-100 outline-none cursor-pointer"
          >
            <option value="all">모든 계절</option>
            <option value="봄">봄 옷</option>
            <option value="여름">여름 옷</option>
            <option value="가을">가을 옷</option>
            <option value="겨울">겨울 옷</option>
            <option value="사계절">사계절 공용</option>
          </select>

          {/* Style Filter Dropdown */}
          {allStyles.length > 0 && (
            <select
              value={selectedStyle}
              onChange={(e) => setSelectedStyle(e.target.value)}
              className="bg-stone-50 border border-stone-200 text-stone-700 py-1.5 px-3.5 rounded-lg font-medium hover:bg-stone-100 outline-none cursor-pointer"
            >
              <option value="all">모든 브랜드스타일</option>
              {allStyles.map((style) => (
                <option key={style} value={style}>
                  {style}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Wardrobe Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-white border border-stone-200 border-dashed rounded-3xl p-12 text-center space-y-3 shadow-sm">
          <Shirt className="w-12 h-12 text-stone-300 mx-auto" />
          <h3 className="text-base font-semibold text-stone-700">해당 조건에 부합하는 옷이 없습니다.</h3>
          <p className="text-xs text-stone-400 max-w-sm mx-auto">
            조건을 변경하여 찾아보시거나, 우측 상단 '새 옷 등록하기'를 통해 AI 진단을 받아 옷장을 풍요롭게 가꿔보세요!
          </p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('all');
              setSelectedSeason('all');
              setSelectedStyle('all');
            }}
            className="mt-2 text-xs font-semibold text-amber-900 border-b border-amber-950/30 hover:border-amber-950 pb-0.5"
          >
            필터 초기화
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
          {filteredItems.map((item) => {
            const isSelectedInCodi = selectedCodiIds.includes(item.id);
            return (
              <div
                key={item.id}
                className="bg-white border border-stone-200/90 rounded-2xl md:rounded-3xl hover:border-stone-400 hover:shadow-md transition duration-200 overflow-hidden flex flex-col group relative"
              >
                {/* Visual Card Upper Section */}
                <div className="h-44 bg-stone-100 flex items-center justify-center relative select-none">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <ClothingIcon
                      category={item.category}
                      colorHex={item.colorHex}
                      size={100}
                      className="drop-shadow transition duration-300 group-hover:scale-105"
                    />
                  )}

                  {/* Seasonal Badges */}
                  <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1 max-w-[80%]">
                    {item.seasons.map((s) => (
                      <span
                        key={s}
                        className="bg-white/80 backdrop-blur-sm text-stone-700 font-semibold text-[9px] px-2 py-0.5 rounded-full"
                      >
                        {s}
                      </span>
                    ))}
                  </div>

                  {/* Material & Style tag details */}
                  <span className="absolute bottom-2 left-2.5 bg-black/60 backdrop-blur-sm text-white text-[9px] px-2 py-0.5 rounded font-medium">
                    {item.material || '기본원단'}
                  </span>
                  
                  {/* Category Indicator */}
                  <span className="absolute bottom-2 right-2.5 bg-stone-900 text-stone-50 text-[9px] px-1.5 py-0.5 rounded-md font-medium">
                    {CATEGORY_LABELS[item.category]}
                  </span>
                </div>

                {/* Info Text Area */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3.5 bg-stone-50/50">
                  <div className="space-y-1 shadow-none">
                    <div className="flex items-start gap-1 justify-between">
                      <h4 className="text-sm font-semibold text-stone-800 line-clamp-2 leading-tight group-hover:text-stone-950 transition">
                        {item.name}
                      </h4>
                      {/* Delete Button */}
                      <button
                        onClick={() => {
                          if (confirm(`'${item.name}' 항목을 진짜 버리시겠습니까?`)) {
                            onDeleteItem(item.id);
                          }
                        }}
                        className="p-1 hover:bg-stone-200/80 hover:text-rose-700 text-stone-400 rounded-full transition shrink-0"
                        title="옷장에서 삭제"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5 pt-0.5">
                      <span
                        className="w-3 H-3 rounded-full border border-stone-300 scale-90 inline-block"
                        style={{ backgroundColor: item.colorHex }}
                      />
                      <span className="text-xs text-stone-600 font-medium">
                        {item.color}
                      </span>
                      {item.style && (
                        <>
                          <span className="text-stone-300 text-[10px]">|</span>
                          <span className="text-[11px] text-amber-800 font-medium">
                            {item.style}
                          </span>
                        </>
                      )}
                    </div>

                    {item.memo && (
                      <p className="text-[10px] text-stone-500 line-clamp-1 italic mt-1.5 leading-snug">
                        "{item.memo}"
                      </p>
                    )}
                  </div>

                  {/* Quick Combine Button */}
                  <button
                    onClick={() => onAddToCodi(item)}
                    className={`w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                      isSelectedInCodi
                        ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-200'
                        : 'bg-white hover:bg-stone-100 text-stone-700 border border-stone-200/90'
                    }`}
                  >
                    {isSelectedInCodi ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-amber-700" />
                        코디 조합 준비 완료
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-stone-400" />
                        코디 보드에 매칭하기
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
