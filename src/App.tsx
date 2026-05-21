import React, { useState, useEffect } from 'react';
import { ClothingItem, ClothingCategory, WishlistItem, Outfit, CATEGORY_LABELS, Season } from './types';
import { PRESET_CLOTHES, PRESET_WISHLIST, PRESET_OUTFITS } from './data/presets';
import { AddClothingModal } from './components/AddClothingModal';
import { WardrobeSection } from './components/WardrobeSection';
import { ClothingIcon } from './components/ClothingIcon';
import { 
  Sparkles, 
  Trash2, 
  Plus, 
  ShoppingBag, 
  Check, 
  BookmarkCheck, 
  Shirt, 
  ChevronRight, 
  Layers, 
  RotateCcw,
  Sparkle
} from 'lucide-react';

export default function App() {
  // --- Persistent Storage State ---
  const [clothes, setClothes] = useState<ClothingItem[]>(() => {
    const saved = localStorage.getItem('my_closet_clothes');
    return saved ? JSON.parse(saved) : PRESET_CLOTHES;
  });

  const [wishlist, setWishlist] = useState<WishlistItem[]>(() => {
    const saved = localStorage.getItem('my_closet_wishlist');
    return saved ? JSON.parse(saved) : PRESET_WISHLIST;
  });

  const [outfits, setOutfits] = useState<Outfit[]>(() => {
    const saved = localStorage.getItem('my_closet_outfits');
    return saved ? JSON.parse(saved) : PRESET_OUTFITS;
  });

  // Keep localStorage updated
  useEffect(() => {
    localStorage.setItem('my_closet_clothes', JSON.stringify(clothes));
  }, [clothes]);

  useEffect(() => {
    localStorage.setItem('my_closet_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('my_closet_outfits', JSON.stringify(outfits));
  }, [outfits]);

  // --- Active Interactive State ---
  const [selectedCodiIds, setSelectedCodiIds] = useState<string[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [codiName, setCodiName] = useState('');
  const [codiNote, setCodiNote] = useState('');
  const [codiSeason, setCodiSeason] = useState<Season>('봄');

  // --- AI Recommendation States ---
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiResults, setAiResults] = useState<{
    name: string;
    itemIds: string[];
    vibe: string;
    commentary: string;
  }[]>([]);
  const [aiError, setAiError] = useState('');

  // --- Wishlist Creation States ---
  const [newWishName, setNewWishName] = useState('');
  const [newWishCategory, setNewWishCategory] = useState<ClothingCategory>('top');
  const [newWishSeason, setNewWishSeason] = useState<Season>('사계절');
  const [newWishPriority, setNewWishPriority] = useState<'상' | '중' | '하'>('중');
  const [newWishPrice, setNewWishPrice] = useState('');
  const [newWishWhy, setNewWishWhy] = useState('');

  // Add Item to closet
  const handleAddClothes = (newItem: ClothingItem) => {
    setClothes((prev) => [newItem, ...prev]);
  };

  // Delete clothes from closet (and clean styling / outfits referential links)
  const handleDeleteClothes = (id: string) => {
    setClothes((prev) => prev.filter((item) => item.id !== id));
    setSelectedCodiIds((prev) => prev.filter((iId) => iId !== id));
  };

  // Toggle clothes matching in active outfit styling pane
  const handleToggleCodiItem = (item: ClothingItem) => {
    if (selectedCodiIds.includes(item.id)) {
      setSelectedCodiIds((prev) => prev.filter((id) => id !== item.id));
    } else {
      setSelectedCodiIds((prev) => [...prev, item.id]);
    }
  };

  // Drag and drop or clear coordination workspace
  const handleClearCodi = () => {
    setSelectedCodiIds([]);
    setCodiName('');
    setCodiNote('');
  };

  // Save manual/custom styled coordination
  const handleSaveOutfits = () => {
    if (selectedCodiIds.length === 0) {
      alert('코디할 의상을 최소 1개 이상 우측 보드에 추가해 주세요.');
      return;
    }

    const titleOfCodi = codiName.trim() || `${codiSeason} 데일리 미니멀 스타일`;
    
    const newOutfit: Outfit = {
      id: 'outfit-' + Date.now(),
      name: titleOfCodi,
      items: [...selectedCodiIds],
      styleNote: codiNote.trim() || '나만의 세련된 컬렉션 조합.',
      season: codiSeason,
      createdAt: new Date().toISOString()
    };

    setOutfits((prev) => [newOutfit, ...prev]);
    alert('새로운 스타일 코디셋이 등록 및 보관 탭에 저장되었습니다!');
    handleClearCodi();
  };

  // Apply a saved coordination back to workspace
  const handleLoadOutfitToWorkspace = (outfit: Outfit) => {
    // Ensure all items still exist
    const validIds = outfit.items.filter(id => clothes.find(c => c.id === id));
    if (validIds.length === 0) {
      alert('가상 코디셋을 불러오는 데 실패했습니다. 원본 의상이 옷장에서 영구 삭제되었을 수 있습니다.');
      return;
    }
    setSelectedCodiIds(validIds);
    setCodiName(outfit.name);
    setCodiNote(outfit.styleNote);
    setCodiSeason(outfit.season);
  };

  // Permanent remove coordination
  const handleDeleteOutfit = (id: string) => {
    setOutfits((prev) => prev.filter(o => o.id !== id));
  };

  // Add Item to future shopping wishlist
  const handleAddWishlist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWishName.trim()) {
      alert('쇼핑 희망 아이템을 적어주세요.');
      return;
    }

    const newWish: WishlistItem = {
      id: 'wish-' + Date.now(),
      name: newWishName.trim(),
      category: newWishCategory,
      season: newWishSeason,
      color: '스타일리시 톤',
      colorHex: '#475569',
      whyNeeded: newWishWhy.trim() || '내 옷장의 가치를 더하기 위한 핵심 아이템',
      priority: newWishPriority,
      estimatedPrice: newWishPrice.trim() || undefined,
      hasBought: false,
      createdAt: new Date().toISOString()
    };

    setWishlist((prev) => [newWish, ...prev]);
    setNewWishName('');
    setNewWishWhy('');
    setNewWishPrice('');
  };

  // Toggle purchased checkbox for clothes planner
  const handleToggleBoughtWish = (id: string) => {
    setWishlist((prev) => prev.map((w) => {
      if (w.id === id) {
        const nextState = !w.hasBought;
        if (nextState) {
          // Highlight opportunity to auto-convert to real wardrobe closet
          const addToCloset = confirm(`이 위시리스트 아이템을 진짜 장만하셨나요?\n확인을 누르시면 실제 내 옷장 아이템으로 바로 편입됩니다!`);
          if (addToCloset) {
            const parsedName = w.name;
            const newItemToWardrobe: ClothingItem = {
              id: 'item-converted-' + Date.now(),
              name: parsedName,
              category: w.category,
              seasons: [w.season],
              color: w.color,
              colorHex: w.colorHex,
              material: '쇼핑 연계',
              style: '베이직 가치',
              imageUrl: '',
              createdAt: new Date().toISOString(),
              memo: `[위시리스트에서 구매 이관됨] ${w.whyNeeded}`
            };
            setClothes(prevClothes => [newItemToWardrobe, ...prevClothes]);
          }
        }
        return { ...w, hasBought: nextState };
      }
      return w;
    }));
  };

  // Permanent remove from wishlist planner
  const handleDeleteWish = (id: string) => {
    setWishlist((prev) => prev.filter(w => w.id !== id));
  };

  // Run Real Gemini AI Closet recommendation and matching
  const handleTriggerAiRecommendation = async () => {
    setIsAiLoading(true);
    setAiError('');
    setAiResults([]);

    try {
      const response = await fetch('/api/gemini/recommend-outfit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: clothes,
          reqPrompt: aiPrompt
        }),
      });

      const data = await response.json();
      if (data.success && data.recommendations) {
        setAiResults(data.recommendations);
      } else {
        if (data.success === false && data.error === 'JSON_PARSE_ERROR') {
          setAiError('AI 코디 응답 분석에 가벼운 지연이 생겼습니다. 한 번만 가볍게 다시 눌러주세요!');
        } else {
          setAiError(data.error || 'AI 스마트 코디 매칭 엔진 호출에 실패했습니다.');
        }
      }
    } catch (err: any) {
      console.error(err);
      setAiError('네트워크 점검 중이거나 백엔드 가동 준비 중입니다.');
    } finally {
      setIsAiLoading(false);
    }
  };

  // Convert AI Recommendation to working styling canvas
  const handleApplyAiRecommendation = (rec: typeof aiResults[0]) => {
    const validIds = rec.itemIds.filter((id) => clothes.find(c => c.id === id));
    if (validIds.length === 0) {
      alert('AI가 매칭한 옷들이 현재 옷장에서 발견되지 않거나 이미 버렸을 수 있습니다!');
      return;
    }
    setSelectedCodiIds(validIds);
    setCodiName(rec.name);
    setCodiNote(`[AI 에이전트 연계 매칭 / ${rec.vibe}] ${rec.commentary}`);
  };

  // Gather some interesting stats for editorial sidebar
  const categoryCount = (cat: ClothingCategory) => clothes.filter((c) => c.category === cat).length;
  
  return (
    <div className="w-full min-h-screen bg-[#FDFCFB] text-[#2D2926] font-sans flex flex-col selection:bg-stone-200">
      
      {/* Top Header conforming to editorial navigation bar */}
      <header className="h-24 border-b border-stone-200/60 flex items-center justify-between px-6 md:px-12 bg-[#FDFCFB]/95 sticky top-0 z-40 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-14">
          <div className="flex flex-col">
            <h1 className="text-2xl md:text-3xl font-notosans font-black tracking-tight flex items-center gap-1">
              내 손안의 옷장<span className="text-[#B19470] font-sans font-normal text-xs tracking-widest pl-2 uppercase">MY CLOSET.</span>
            </h1>
            <span className="text-[10px] text-stone-400 uppercase tracking-widest mt-0.5">Everyday Capsular Curating Assistant</span>
          </div>

          <nav className="hidden lg:flex gap-10 text-[11px] font-bold tracking-widest uppercase text-stone-600">
            <a href="#wardrobe" className="hover:text-stone-900 transition-colors flex items-center gap-1 bg-[#F5F2EE] px-3.5 py-1.5 rounded-full text-stone-900">
              Collection <span className="inline-block w-1.5 h-1.5 rounded-full bg-stone-900 ml-1"></span>
            </a>
            <a href="#styling-canvas" className="hover:text-stone-900 transition-colors py-1.5">Virtual Styling</a>
            <a href="#saved-capsules" className="hover:text-[#B19470] transition-colors py-1.5">My Lookbook</a>
            <a href="#shopping-wishlist" className="hover:text-stone-900 transition-colors py-1.5 flex items-center gap-1">
              Wishlist <span className="text-[9px] bg-stone-200 text-stone-700 px-1.5 py-0.5 rounded-full font-mono">{wishlist.length}</span>
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right hidden sm:block">
            <p className="text-[9px] uppercase tracking-widest font-bold opacity-45">CURATOR IN CHARGE</p>
            <p className="text-xs font-serif italic text-stone-700">Spring/Summer Capsule</p>
          </div>
          <div className="w-11 h-11 rounded-full bg-stone-100 overflow-hidden border border-stone-200 flex items-center justify-center p-0.5 shadow-sm">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="Profile" className="w-full h-full object-cover rounded-full" />
          </div>
        </div>
      </header>

      {/* Main Multi-Pane Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-5 md:py-10 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Sidebar: Categories list & mini Quick Stats */}
        <aside className="lg:col-span-1 space-y-8 flex flex-col">
          
          {/* Brand Concept Card */}
          <div className="bg-[#F5F2EE] border border-stone-200/60 p-6 rounded-3xl space-y-4">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-white text-[#B19470] rounded-xl shadow-sm">
                <Sparkle className="w-4 h-4 fill-amber-500/10" />
              </span>
              <span className="text-xs uppercase tracking-widest font-bold text-stone-600">Premium Curating</span>
            </div>
            
            <p className="font-serif text-lg text-stone-800 leading-snug">
              "당신의 가려진 옷장 가치를 깨워드리는 가장 단정한 가이드"
            </p>
            
            <p className="text-xs text-stone-500 leading-relaxed">
              모든 옷을 다 외우지 않아도 괜찮습니다. 상의, 하의, 아우터, 원피스, 액세서리를 일관되게 등록하고 믹스앤매치하며 지능적인 미래 쇼핑 계획을 세워보세요. 
            </p>
          </div>

          {/* Quick Categories Overview */}
          <div className="bg-white border border-stone-200/70 p-6 rounded-3xl space-y-5">
            <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold opacity-50 border-b border-stone-100 pb-2">CLOSET METRICS</h3>
            <ul className="space-y-4 font-serif text-base">
              <li className="flex justify-between items-center group cursor-pointer text-stone-800">
                <span className="italic">전체 보유 의상수</span>
                <span className="text-xs font-sans font-semibold bg-stone-100 text-stone-900 border border-stone-200/70 py-0.5 px-2.5 rounded-full">{clothes.length}벌</span>
              </li>
              <li className="flex justify-between items-center text-stone-600 hover:text-stone-950 transition">
                <span className="text-sm">상의 (Top)</span>
                <span className="text-xs font-sans opacity-60 font-medium">{categoryCount('top')}벌</span>
              </li>
              <li className="flex justify-between items-center text-stone-600 hover:text-stone-950 transition">
                <span className="text-sm">하의 (Bottom)</span>
                <span className="text-xs font-sans opacity-60 font-medium">{categoryCount('bottom')}벌</span>
              </li>
              <li className="flex justify-between items-center text-[#B19470] font-semibold">
                <span className="text-sm">아우터 (Outer)</span>
                <span className="text-xs font-sans font-bold">{categoryCount('outer')}벌</span>
              </li>
              <li className="flex justify-between items-center text-stone-600 hover:text-stone-950 transition">
                <span className="text-sm">원피스 (Dress)</span>
                <span className="text-xs font-sans opacity-60 font-medium">{categoryCount('dress')}벌</span>
              </li>
              <li className="flex justify-between items-center text-stone-600 hover:text-stone-950 transition">
                <span className="text-sm">신발 (Shoes)</span>
                <span className="text-xs font-sans opacity-60 font-medium">{categoryCount('shoes')}벌</span>
              </li>
              <li className="flex justify-between items-center text-stone-600 hover:text-stone-950 transition">
                <span className="text-sm">잡화/소품 (Acc)</span>
                <span className="text-xs font-sans opacity-60 font-medium">{categoryCount('accessory')}벌</span>
              </li>
            </ul>
          </div>

          {/* Quick Real-time Seasonal distribution analysis info */}
          <div className="bg-white border border-stone-200/70 p-6 rounded-3xl space-y-4">
            <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold opacity-50 border-b border-stone-100 pb-2">SEASON DISTRIBUTION</h3>
            <div className="space-y-2.5 text-xs">
              <div>
                <div className="flex justify-between text-[11px] mb-1 font-medium text-stone-600">
                  <span>봄/가을 캡슐</span>
                  <span>{clothes.filter(c => c.seasons.includes('봄') || c.seasons.includes('가을') || c.seasons.includes('사계절')).length}벌</span>
                </div>
                <div className="w-full bg-stone-100 rounded-full h-1.5">
                  <div
                    className="bg-[#B19470] h-1.5 rounded-full"
                    style={{
                      width: `${Math.min(100, (clothes.filter(c => c.seasons.includes('봄') || c.seasons.includes('가을') || c.seasons.includes('사계절')).length / (clothes.length || 1)) * 100)}%`
                    }}
                  />
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-[11px] mb-1 font-medium text-stone-600">
                  <span>여름 에센셜</span>
                  <span>{clothes.filter(c => c.seasons.includes('여름') || c.seasons.includes('사계절')).length}벌</span>
                </div>
                <div className="w-full bg-stone-100 rounded-full h-1.5">
                  <div
                    className="bg-emerald-600/75 h-1.5 rounded-full"
                    style={{
                      width: `${Math.min(100, (clothes.filter(c => c.seasons.includes('여름') || c.seasons.includes('사계절')).length / (clothes.length || 1)) * 100)}%`
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1 font-medium text-stone-600">
                  <span>겨울 헤비웨어</span>
                  <span>{clothes.filter(c => c.seasons.includes('겨울') || c.seasons.includes('사계절')).length}벌</span>
                </div>
                <div className="w-full bg-stone-100 rounded-full h-1.5">
                  <div
                    className="bg-sky-700/65 h-1.5 rounded-full"
                    style={{
                      width: `${Math.min(100, (clothes.filter(c => c.seasons.includes('겨울') || c.seasons.includes('사계절')).length / (clothes.length || 1)) * 100)}%`
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Middle Main Column: Product Search List & Wardrobe Grid */}
        <section id="wardrobe" className="col-span-1 lg:col-span-2 space-y-6 flex flex-col">
          <div className="border-b border-stone-200 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-widest font-bold text-[#B19470] mb-1">Interactive Catalog</p>
              <h2 className="text-3xl font-notosans italic font-bold">내 옷장 컬렉션</h2>
            </div>
            <p className="text-xs text-stone-500">
              각 아이템카드를 클릭해 가상 코디 보드에 매칭해 보세요.
            </p>
          </div>

          <WardrobeSection
            items={clothes}
            onDeleteItem={handleDeleteClothes}
            onAddToCodi={handleToggleCodiItem}
            selectedCodiIds={selectedCodiIds}
            onOpenAddModal={() => setIsAddModalOpen(true)}
          />

          {/* Saved Outfit Lookbook Capsule tab section */}
          <div id="saved-capsules" className="pt-8 border-t border-stone-200">
            <div className="mb-6">
              <p className="text-[10px] uppercase tracking-widest font-bold text-[#B19470] mb-0.5">Style Archives</p>
              <h3 className="text-2xl font-notosans italic text-stone-800 font-bold">저장된 나만의 가상 룩북</h3>
              <p className="text-xs text-stone-500 mt-1">이전에 성사시킨 옷들의 아름다운 조합 아카이브입니다.</p>
            </div>

            {outfits.length === 0 ? (
              <div className="bg-[#F5F2EE]/50 border border-stone-200/60 rounded-3xl p-8 text-center text-stone-500 text-xs">
                저장된 코디 아카이브가 없습니다. 오른쪽 스타일링 보드에서 원하는 조합을 완료하고 저장해 보세요!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {outfits.map((out) => {
                  const correspondingItems = out.items
                    .map((id) => clothes.find((c) => c.id === id))
                    .filter(Boolean) as ClothingItem[];

                  return (
                    <div
                      key={out.id}
                      className="bg-white border border-stone-200 rounded-3xl p-5 hover:border-[#B19470] hover:shadow-sm transition flex flex-col justify-between"
                    >
                      <div className="space-y-3.5">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="inline-block text-[9px] bg-[#F5F2EE] text-stone-700 px-2.5 py-0.5 rounded-full font-bold mb-1">
                              {out.season}
                            </span>
                            <h4 className="text-sm font-semibold text-stone-900 font-sans leading-tight">
                              {out.name}
                            </h4>
                          </div>
                          <button
                            onClick={() => handleDeleteOutfit(out.id)}
                            className="p-1.5 hover:bg-rose-50 text-stone-400 hover:text-rose-600 rounded-full transition"
                            title="삭제"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Staged Icons Preview Row */}
                        <div className="flex -space-x-2.5 overflow-hidden py-1">
                          {correspondingItems.map((c) => (
                            <div
                              key={c.id}
                              style={{ border: '2px solid #ffffff' }}
                              className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center p-0.5 shadow-sm overflow-hidden"
                              title={c.name}
                            >
                              {c.imageUrl ? (
                                <img src={c.imageUrl} alt={c.name} className="w-full h-full object-cover rounded-full" />
                              ) : (
                                <ClothingIcon category={c.category} colorHex={c.colorHex} size={28} />
                              )}
                            </div>
                          ))}
                        </div>

                        <p className="text-[11px] text-stone-600 leading-relaxed font-serif italic bg-stone-50 p-2.5 rounded-xl border border-stone-100">
                          {out.styleNote}
                        </p>
                      </div>

                      <button
                        onClick={() => handleLoadOutfitToWorkspace(out)}
                        className="w-full mt-4 py-2 bg-[#F5F2EE] border border-stone-200 text-stone-800 text-xs font-semibold rounded-xl hover:bg-stone-200/60 transition flex items-center justify-center gap-1"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        코디 캔버스로 불러오기
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Right Sidebar Column: Styling Canvas Pane (Conforms to Right: Styling Canvas) */}
        <aside id="styling-canvas" className="col-span-1 border-l lg:border-l-stone-200/65 lg:pl-6 space-y-6 flex flex-col">
          
          {/* Active Coordination Styling Stage */}
          <div className="bg-[#F5F2EE] border border-stone-300/60 p-6 rounded-3xl flex flex-col min-h-[550px] justify-between shadow-xs">
            
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-2.5 border-b border-stone-300/65">
                <div className="flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[#B19470]" />
                  <h3 className="text-[11px] uppercase tracking-[0.2em] font-bold text-stone-600">STYLING CANVAS</h3>
                </div>
                {selectedCodiIds.length > 0 && (
                  <button
                    onClick={handleClearCodi}
                    className="text-[10px] font-bold text-rose-800 tracking-wider hover:underline flex items-center gap-0.5"
                  >
                    <RotateCcw className="w-3 h-3" />
                    비우기
                  </button>
                )}
              </div>

              {/* Stacked Preview Section */}
              <div className="relative h-64 bg-white/70 rounded-2xl border border-stone-300/40 flex items-center justify-center overflow-hidden">
                {selectedCodiIds.length === 0 ? (
                  <div className="text-center p-6 space-y-2.5">
                    <Shirt className="w-10 h-10 text-stone-400 mx-auto opacity-55 animate-pulse" />
                    <p className="text-xs text-stone-600 font-semibold">드레스룸 가상 캔버스가 비어있습니다.</p>
                    <p className="text-[11px] text-stone-400 leading-normal max-w-[200px] mx-auto">
                      왼쪽 리스트의 '코디 보드에 매칭하기' 버튼을 눌러 옷들을 레이어링 매치해보세요!
                    </p>
                  </div>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                    {/* Visual overlap stack */}
                    <div className="relative w-full h-full flex flex-col items-center justify-center">
                      {selectedCodiIds.map((cId, idx) => {
                        const item = clothes.find((c) => c.id === cId);
                        if (!item) return null;

                        // Shift stacked items dynamically with transforms
                        const rotate = (idx % 2 === 0 ? 3 : -3) * idx;
                        const translateY = idx * -14;
                        const zIndex = 10 + idx;

                        return (
                          <div
                            key={cId}
                            style={{
                              transform: `translateY(${translateY}px) rotate(${rotate}deg)`,
                              zIndex: zIndex,
                            }}
                            className="absolute w-36 h-44 bg-white rounded-xl shadow-md border border-stone-200 p-2 flex flex-col justify-between transition duration-300"
                          >
                            <div className="flex-1 bg-stone-50 rounded-lg flex items-center justify-center overflow-hidden max-h-[85%] relative">
                              {item.imageUrl ? (
                                <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                              ) : (
                                <ClothingIcon category={item.category} colorHex={item.colorHex} size={64} />
                              )}
                              <span className="absolute top-1 right-1 text-[8px] bg-stone-900 border text-white font-medium px-1 rounded">
                                {CATEGORY_LABELS[item.category]}
                              </span>
                            </div>
                            <p className="text-[10px] text-stone-800 font-medium truncate text-center pt-1.5 leading-none">
                              {item.name}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Codi Details Form */}
              {selectedCodiIds.length > 0 && (
                <div className="space-y-3.5 pt-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-stone-500 mb-1">코디 컬렉션 시즌</label>
                      <select
                        value={codiSeason}
                        onChange={(e) => setCodiSeason(e.target.value as Season)}
                        className="bg-white border border-stone-300/70 text-stone-700 py-1.5 px-3 rounded-lg text-xs font-semibold outline-none w-full"
                      >
                        <option value="봄">봄 시즌</option>
                        <option value="여름">여름 시즌</option>
                        <option value="가을">가을 시즌</option>
                        <option value="겨울">겨울 시즌</option>
                        <option value="사계절">사계절 공용</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-stone-500 mb-1">스타일 명칭</label>
                      <input
                        type="text"
                        value={codiName}
                        onChange={(e) => setCodiName(e.target.value)}
                        placeholder="예: 화창한 주말 데이트 단가라"
                        className="bg-white border border-stone-300/70 py-1.5 px-3 rounded-lg text-xs text-stone-800 outline-none w-full"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-stone-500 mb-1">코디 스타일 노트 (메모)</label>
                    <textarea
                      value={codiNote}
                      onChange={(e) => setCodiNote(e.target.value)}
                      placeholder="이 조합의 핵심 포인트 및 잡화 매칭 방식을 한 행으로 기입해보세요..."
                      className="bg-white border border-stone-300/70 py-2 px-3 rounded-xl text-xs text-stone-800 outline-none w-full h-16 resize-none"
                    />
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={handleSaveOutfits}
              disabled={selectedCodiIds.length === 0}
              className="w-full py-3.5 bg-[#2D2926] hover:bg-[#1e1b19] disabled:bg-stone-300 disabled:cursor-not-allowed text-white text-[11px] uppercase tracking-[0.25em] font-bold rounded-lg mt-5 shadow transition duration-200 cursor-pointer text-center"
            >
              SAVE ENSEMBLE (코디 저장)
            </button>
          </div>

          {/* AI Intelligence Coordination Engine (Gemini) */}
          <div className="bg-white border border-stone-200/80 p-6 rounded-3xl space-y-4">
            <div className="flex items-center justify-between pb-1 ">
              <div className="flex items-center gap-1.5 text-stone-800">
                <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500/20" />
                <h4 className="text-xs font-bold tracking-wider uppercase">AI 스마트 코디 매칭</h4>
              </div>
              <span className="text-[9px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">Gemini</span>
            </div>

            <p className="text-xs text-stone-500 leading-relaxed">
              현재 보유 중인 {clothes.length}벌의 가상 의상 데이터와 사용자가 원하는 무드를 결합하여 AI 스마트 스타일리스트가 믹스앤매치 세트를 추천해 줍니다.
            </p>

            <div className="space-y-3 pt-1 text-xs">
              <input
                type="text"
                placeholder="예: 이번주 금요일 격식있는 미팅용 코디 제안"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-lg text-stone-800 placeholder-stone-400 outline-none focus:border-stone-400"
              />

              {aiError && (
                <p className="text-[10px] text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-100">
                  {aiError}
                </p>
              )}

              <button
                type="button"
                onClick={handleTriggerAiRecommendation}
                disabled={isAiLoading || clothes.length === 0}
                className="w-full py-2.5 bg-amber-50/70 hover:bg-amber-100/80 border border-amber-300 text-amber-950 font-bold rounded-xl tracking-wider transition text-xs flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {isAiLoading ? (
                  <>
                    <div className="w-3 h-3 border-2 border-amber-950 border-t-transparent rounded-full animate-spin" />
                    AI 스타일 큐레이팅 중...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-amber-600 fill-amber-600/15 animate-pulse" />
                    AI 맞춤 코디추천 받아보기
                  </>
                )}
              </button>
            </div>

            {/* AI Recommendation Result Slider */}
            {aiResults.length > 0 && (
              <div className="space-y-3.5 pt-3 border-t border-stone-100 max-h-72 overflow-y-auto">
                <p className="text-[10px] font-bold text-amber-900">✨ AI 스타일리스트 제안조합 :</p>
                {aiResults.map((rec, ri) => (
                  <div
                    key={ri}
                    className="bg-amber-50/30 border border-amber-200/50 p-3.5 rounded-2xl relative space-y-2 text-xs"
                  >
                    <div>
                      <h5 className="font-bold text-stone-900 font-serif italic text-sm">{rec.name}</h5>
                      <span className="text-[10px] text-amber-800 font-medium">{rec.vibe}</span>
                    </div>

                    <p className="text-[11px] text-stone-600 leading-relaxed font-sans">
                      {rec.commentary}
                    </p>

                    <button
                      onClick={() => handleApplyAiRecommendation(rec)}
                      className="w-full py-1.5 bg-white border border-amber-200 hover:bg-amber-50 rounded-lg text-[10px] text-stone-700 font-semibold flex items-center justify-center gap-1"
                    >
                      이 세트 코디캔버스에 올리기 <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* future wishlist planner section (Conforms to MVP 4: 쇼핑이 필요한 아이템 따로 저장) */}
          <div id="shopping-wishlist" className="bg-[#FDFCFB] border border-stone-200 p-6 rounded-3xl space-y-5">
            <div className="flex items-center gap-2 pb-1.5 border-b border-stone-100">
              <div className="p-1 px-2.5 bg-stone-100 rounded-lg text-stone-700">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold tracking-wider uppercase text-stone-850">미래 쇼핑 위시리스트</h4>
                <p className="text-[10px] text-stone-400">내 옷장에 부족해 구매 검토 중인 위시리스트</p>
              </div>
            </div>

            {/* Wishlist adding mini-form */}
            <form onSubmit={handleAddWishlist} className="space-y-3 bg-stone-50 p-3.5 rounded-2xl border border-stone-200/60 font-sans">
              <input
                type="text"
                required
                value={newWishName}
                onChange={(e) => setNewWishName(e.target.value)}
                placeholder="어떤 의식템이 필요한가요? (예: 캐시미어 가디건)"
                className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg text-xs text-stone-800 outline-none"
              />

              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newWishCategory}
                  onChange={(e) => setNewWishCategory(e.target.value as ClothingCategory)}
                  className="bg-white border border-stone-200 text-stone-700 py-1.5 px-2 rounded-lg text-[11px] outline-none"
                >
                  {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>{label}</option>
                  ))}
                </select>

                <select
                  value={newWishSeason}
                  onChange={(e) => setNewWishSeason(e.target.value as Season)}
                  className="bg-white border border-stone-200 text-stone-700 py-1.5 px-2 rounded-lg text-[11px] outline-none"
                >
                  <option value="봄">봄 용</option>
                  <option value="여름">여름 용</option>
                  <option value="가을">가을 용</option>
                  <option value="겨울">겨울 용</option>
                  <option value="사계절">사계절용</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newWishPrice}
                  onChange={(e) => setNewWishPrice(e.target.value)}
                  placeholder="예상 가격대 (예: 5만원대)"
                  className="w-full px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-[11px] text-stone-800 outline-none"
                />

                <select
                  value={newWishPriority}
                  onChange={(e) => setNewWishPriority(e.target.value as '상' | '중' | '하')}
                  className="bg-white border border-stone-200 text-stone-700 py-1.5 px-2 rounded-lg text-[11px] outline-none"
                >
                  <option value="상">우선순위: 상</option>
                  <option value="중">우선순위: 중</option>
                  <option value="하">우선순위: 하</option>
                </select>
              </div>

              <input
                type="text"
                value={newWishWhy}
                onChange={(e) => setNewWishWhy(e.target.value)}
                placeholder="영입이 필요한 이유 (예: 가디건 레이어드 룩 완성용)"
                className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg text-[10px] text-stone-800 outline-none"
              />

              <button
                type="submit"
                className="w-full py-2 bg-stone-900 text-white rounded-lg text-[11px] font-bold hover:bg-stone-800 cursor-pointer"
              >
                + 비망록 리스트에 추가
              </button>
            </form>

            {/* Wishlist Loop */}
            {wishlist.length === 0 ? (
              <p className="text-[11px] text-stone-400 text-center py-4">위시리스트가 깔끔하게 비어있습니다.</p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {wishlist.map((wish) => (
                  <div
                    key={wish.id}
                    className={`p-4 border rounded-2xl transition duration-200 flex flex-col justify-between ${
                      wish.hasBought
                        ? 'bg-stone-50 border-stone-200 text-stone-400 line-through'
                        : 'bg-white border-stone-200/85 text-stone-800 shadow-xs hover:border-amber-700/30'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={wish.hasBought}
                            onChange={() => handleToggleBoughtWish(wish.id)}
                            className="w-4 h-4 rounded text-[#B19470] focus:ring-stone-400 border-stone-300 cursor-pointer"
                            id={`wishcheck-${wish.id}`}
                          />
                          <label
                            htmlFor={`wishcheck-${wish.id}`}
                            className={`font-semibold text-xs cursor-pointer ${
                              wish.hasBought ? 'text-stone-400 line-through' : 'text-stone-900'
                            }`}
                          >
                            {wish.name}
                          </label>
                        </div>
                        <button
                          onClick={() => handleDeleteWish(wish.id)}
                          className="p-1 hover:bg-stone-100 text-stone-400 hover:text-stone-700 rounded-full cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1 text-[9px] font-bold text-stone-500">
                        <span className="bg-stone-100 px-1.5 py-0.5 rounded text-stone-600">
                          {CATEGORY_LABELS[wish.category]}
                        </span>
                        <span className="bg-stone-100 px-1.5 py-0.5 rounded text-stone-600">
                          {wish.season}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded ${
                          wish.priority === '상' ? 'bg-amber-100 text-amber-900' : 'bg-stone-100 text-stone-600'
                        }`}>
                          우선순위 {wish.priority}
                        </span>
                        {wish.estimatedPrice && (
                          <span className="bg-stone-100 px-1.5 py-0.5 rounded text-stone-600 font-mono">
                            {wish.estimatedPrice}
                          </span>
                        )}
                      </div>

                      {wish.whyNeeded && (
                        <p className={`text-[10px] italic pt-1 ${wish.hasBought ? 'text-stone-400' : 'text-stone-500'}`}>
                          " {wish.whyNeeded} "
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </main>

      {/* Elegant Micro-footer with editorial signatures (Conforms to Design Philosophy) */}
      <footer className="h-16 border-t border-stone-200 mt-20 flex items-center justify-between px-6 md:px-12 bg-white shrink-0 text-[10px] uppercase tracking-widest font-bold opacity-45">
        <span>Curator Studio Vers 1.10 / Autumn Integration</span>
        <span>Aesthetic Design by Senior Fullstack Studio</span>
      </footer>

      {/* Add Cloathing Dialog Overlay */}
      {isAddModalOpen && (
        <AddClothingModal
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddClothes}
        />
      )}
    </div>
  );
}
