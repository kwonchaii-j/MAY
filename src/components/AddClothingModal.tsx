import React, { useState } from 'react';
import { ClothingItem, ClothingCategory, Season, CATEGORY_LABELS } from '../types';
import { Sparkles, Upload, Loader2, Camera, X } from 'lucide-react';

interface AddClothingModalProps {
  onClose: () => void;
  onAdd: (item: ClothingItem) => void;
}

export const AddClothingModal: React.FC<AddClothingModalProps> = ({ onClose, onAdd }) => {
  const [activeTab, setActiveTab] = useState<'ai' | 'manual'>('ai');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Manual & AI response fields for editing
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ClothingCategory>('top');
  const [selectedSeasons, setSelectedSeasons] = useState<Season[]>(['사계절']);
  const [color, setColor] = useState('');
  const [colorHex, setColorHex] = useState('#64748b');
  const [material, setMaterial] = useState('');
  const [style, setStyle] = useState('');
  const [memo, setMemo] = useState('');
  const [imageBase64, setImageBase64] = useState('');
  const [imageMime, setImageMime] = useState('');

  // Handle local image file upload and converting to base64
  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('이미지 파일은 5MB 이하만 업로드 가능합니다.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const [meta, base64] = result.split(',64,'); // wait, standard split is ','
        const commaIndex = result.indexOf(',');
        const contentMime = result.substring(5, result.indexOf(';'));
        const contentBase64 = result.substring(commaIndex + 1);
        
        setImageMime(contentMime);
        setImageBase64(contentBase64);
      };
      reader.readAsDataURL(file);
    }
  };

  // Run AI Auto Tagging API
  const handleAiAnalyze = async () => {
    if (!aiPrompt.trim() && !imageBase64) {
      setErrorMsg('내용을 간단히 적어주시거나 옷 사진을 첨부해 주세요.');
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg('');

    try {
      const response = await fetch('/api/gemini/analyze-item', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: aiPrompt,
          imageBase64: imageBase64 || undefined,
          imageMime: imageMime || undefined,
        }),
      });

      const data = await response.json();
      if (data.success && data.analyzed) {
        const parsed = data.analyzed;
        setName(parsed.name || '');
        setCategory((parsed.category as ClothingCategory) || 'top');
        setSelectedSeasons((parsed.seasons as Season[]) || ['사계절']);
        setColor(parsed.color || '');
        setColorHex(parsed.colorHex || '#64748b');
        setMaterial(parsed.material || '');
        setStyle(parsed.style || '');
        setMemo(parsed.memo || '');
        
        // Switch to manual view so the user can inspect the AI-generated clothing form and adjust if needed
        setActiveTab('manual');
      } else {
        if (data.error === 'API_KEY_MISSING') {
          // Graceful fallback already implemented inside backend, but let's notify
          setErrorMsg(data.message || 'AI 분석 오류');
        } else {
          setErrorMsg(data.error || 'AI 분석에 실패했습니다. 올바른 형식인지 다시 입력해보세요.');
        }
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('서버와 유선망 통신 도중 에러가 발생하였습니다.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleSeason = (season: Season) => {
    if (season === '사계절') {
      setSelectedSeasons(['사계절']);
    } else {
      const filtered = selectedSeasons.filter(s => s !== '사계절');
      if (filtered.includes(season)) {
        const next = filtered.filter(s => s !== season);
        setSelectedSeasons(next.length === 0 ? ['사계절'] : next);
      } else {
        setSelectedSeasons([...filtered, season]);
      }
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('옷 이름을 작성해주십시오.');
      return;
    }

    const newItem: ClothingItem = {
      id: 'item-' + Date.now(),
      name: name.trim(),
      category: category,
      seasons: selectedSeasons,
      color: color || '모노톤',
      colorHex: colorHex || '#475569',
      material: material || '기본원단',
      style: style || '캐주얼',
      imageUrl: imageBase64 ? `data:${imageMime};base64,${imageBase64}` : '',
      createdAt: new Date().toISOString(),
      memo: memo.trim() || undefined
    };

    onAdd(newItem);
    onClose();
  };

  const PRESET_COLORS = [
    { name: '화이트', hex: '#fafaf9' },
    { name: '아이보리/크림', hex: '#fef3c7' },
    { name: '베이지', hex: '#dfd5c6' },
    { name: '와인레드', hex: '#991b1b' },
    { name: '페일핑크', hex: '#fecdd3' },
    { name: '라일락', hex: '#f3e8ff' },
    { name: '스카이블루', hex: '#bae6fd' },
    { name: '카키', hex: '#4d7c0f' },
    { name: '브라운/모카', hex: '#78350f' },
    { name: '멜란지 그레이', hex: '#94a3b8' },
    { name: '네이비', hex: '#1e3a8a' },
    { name: '차콜', hex: '#334155' },
    { name: '매트블랙', hex: '#0f172a' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-stone-50 border border-stone-200 rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto overflow-x-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-stone-200 flex items-center justify-between bg-stone-50/80 sticky top-0 backdrop-blur">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-50 rounded-xl text-amber-700">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-stone-900">내 옷장에 의상 추가하기</h2>
              <p className="text-xs text-stone-500">스마트 AI 분석 등록 또는 직접 작성이 가능합니다.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-stone-100 rounded-full text-stone-500 hover:text-stone-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="px-6 py-2 bg-stone-100 border-b border-stone-200/60 flex gap-2">
          <button
            onClick={() => setActiveTab('ai')}
            className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-medium transition duration-200 flex items-center justify-center gap-2 ${
              activeTab === 'ai'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500/20" />
            AI 스마트 인식 등록
          </button>
          <button
            onClick={() => setActiveTab('manual')}
            className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-medium transition duration-200 flex items-center justify-center gap-2 ${
              activeTab === 'manual'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
            }`}
          >
            직접 명세 등록
          </button>
        </div>

        <div className="p-6 flex-1 overflow-y-auto">
          {/* AI TAB */}
          {activeTab === 'ai' && (
            <div className="space-y-6">
              <div className="bg-amber-50/50 border border-amber-200/60 p-4 rounded-2xl flex gap-3 text-stone-700 text-sm">
                <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-amber-900">AI 스마트 매핑 혜택</span>
                  <p className="text-stone-600 leading-relaxed mt-0.5">
                    "여름에 입는 화사한 살구색 린넨 반팔 블라우스"처럼 옷의 외관 특징, 느낌, 계절을 자유롭게 한국어로 적으시거나 사진을 올리시면 AI가 완벽하게 분류해 드립니다!
                  </p>
                </div>
              </div>

              {/* Upload Section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-1 flex flex-col items-center justify-center border-2 border-dashed border-stone-200 rounded-2xl p-4 bg-white hover:bg-stone-50 hover:border-stone-300 transition relative group h-44">
                  {imageBase64 ? (
                    <div className="absolute inset-0 p-2 flex flex-col items-center">
                      <img
                        src={`data:${imageMime};base64,${imageBase64}`}
                        alt="Preview"
                        className="w-full h-full object-cover rounded-xl"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setImageBase64('');
                          setImageMime('');
                        }}
                        className="absolute top-3 right-3 p-1 bg-black/60 hover:bg-black/80 text-white rounded-full transition"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer flex flex-col items-center text-stone-500 hover:text-amber-700">
                      <Camera className="w-8 h-8 mb-2" />
                      <span className="text-xs font-medium text-center">직접 촬영 / 이미지 첨부</span>
                      <span className="text-[10px] text-stone-400 mt-1">파일 선택 (5MB 이하)</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageFile}
                      />
                    </label>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-stone-700 mb-2">옷 설명 기입 (구체적일수록 완벽 분류)</label>
                  <textarea
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="예시: 딥블루 자수가 달린 루즈한 기모 가을 원피스"
                    className="w-full h-32 px-4 py-3 bg-white border border-stone-200 focus:border-stone-400 focus:ring-1 focus:ring-stone-400 rounded-xl text-stone-800 text-sm placeholder-stone-400 outline-none resize-none"
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl">
                  {errorMsg}
                </div>
              )}

              <button
                onClick={handleAiAnalyze}
                disabled={isAnalyzing}
                className="w-full py-3.5 bg-stone-900 rounded-xl font-medium text-white text-sm hover:bg-stone-800 disabled:bg-stone-400 flex items-center justify-center gap-2 group shadow-lg transition active:translate-y-0.5"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                    AI 스타일리스트가 의류를 해독하는 중...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300 fill-amber-300/20 group-hover:scale-110 transition" />
                    AI로 분석하여 자동 채우기
                  </>
                )}
              </button>
            </div>
          )}

          {/* MANUAL TAB */}
          {activeTab === 'manual' && (
            <form onSubmit={handleSave} className="space-y-5">
              {/* Image Preview (Optional) */}
              {imageBase64 && (
                <div className="flex items-center gap-4 bg-stone-100 p-3.5 rounded-2xl border border-stone-200/50">
                  <img
                    src={`data:${imageMime};base64,${imageBase64}`}
                    alt="Current"
                    className="w-16 h-16 object-cover rounded-xl border border-stone-300 shadow-sm"
                  />
                  <div className="flex-1">
                    <span className="text-xs font-medium text-stone-500">첨부된 사진 대표 이미지</span>
                    <p className="text-[10px] text-stone-400">폼 저장시 이 실제 촬영본 사진이 옷장에 저장됩니다.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setImageBase64('');
                      setImageMime('');
                    }}
                    className="p-1 text-stone-400 hover:text-stone-600 rounded-full hover:bg-stone-200 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-2">의류 명칭 <span className="text-amber-600">*</span></label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="예: 마일드 더블 오버 코트"
                    className="w-full px-4 py-2.5 bg-white border border-stone-200 focus:border-stone-400 focus:ring-1 focus:ring-stone-400 rounded-xl text-stone-800 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-2">의상 대분류 <span className="text-amber-600">*</span></label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ClothingCategory)}
                    className="w-full px-4 py-2.5 bg-white border border-stone-200 focus:border-stone-400 focus:ring-1 focus:ring-stone-400 rounded-xl text-stone-800 text-sm outline-none"
                  >
                    {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                      <option key={val} value={val}>{label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Seasons Selector */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-2.5">매칭 계절 <span className="text-xs text-stone-400 font-normal">(중복 선택 가능)</span></label>
                <div className="flex gap-2">
                  {(['봄', '여름', '가을', '겨울', '사계절'] as Season[]).map((season) => {
                    const isSelected = selectedSeasons.includes(season);
                    return (
                      <button
                        type="button"
                        key={season}
                        onClick={() => toggleSeason(season)}
                        className={`flex-1 py-2 rounded-xl text-xs font-semibold transition ${
                          isSelected
                            ? 'bg-stone-900 border border-stone-900 text-white shadow-sm'
                            : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
                        }`}
                      >
                        {season}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Material and Style */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-2">원 단 / 소 재</label>
                  <input
                    type="text"
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    placeholder="예: 니트 / 린넨 / 헤링본 울"
                    className="w-full px-4 py-2.5 bg-white border border-stone-200 focus:border-stone-400 focus:ring-1 focus:ring-stone-400 rounded-xl text-stone-800 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-2">추천 무드 / 스타일</label>
                  <input
                    type="text"
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                    placeholder="예: 프렌치 시크 / 놈코어 / 로맨틱"
                    className="w-full px-4 py-2.5 bg-white border border-stone-200 focus:border-stone-400 focus:ring-1 focus:ring-stone-400 rounded-xl text-stone-800 text-sm outline-none"
                  />
                </div>
              </div>

              {/* Color Field */}
              <div className="space-y-2.5">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-semibold text-stone-700">컬러 팔레트 및 명칭</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={colorHex}
                      onChange={(e) => setColorHex(e.target.value)}
                      className="w-6 h-6 rounded cursor-pointer border border-stone-300"
                    />
                    <span className="text-xs font-mono text-stone-500">{colorHex.toUpperCase()}</span>
                  </div>
                </div>
                
                <input
                  type="text"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder="예: 헤이즐넛 카라멜 브라운"
                  className="w-full px-4 py-2.5 bg-white border border-stone-200 focus:border-stone-400 focus:ring-1 focus:ring-stone-400 rounded-xl text-stone-800 text-sm outline-none mb-2"
                />

                <div className="flex flex-wrap gap-2 py-0.5">
                  {PRESET_COLORS.map((c) => {
                    const isSelected = colorHex.toLowerCase() === c.hex.toLowerCase();
                    return (
                      <button
                        type="button"
                        key={c.name}
                        onClick={() => {
                          setColor(c.name);
                          setColorHex(c.hex);
                        }}
                        style={{ backgroundColor: c.hex }}
                        className={`w-7 h-7 rounded-full border shadow-inner transition ${
                          isSelected ? 'scale-125 border-stone-900 ring-2 ring-stone-900/10' : 'border-stone-300 hover:scale-110'
                        }`}
                        title={c.name}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Memo */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-2">큐레이팅 가이드 / 메모</label>
                <textarea
                  value={memo}
                  onChange={(e) => setMemo(e.target.value)}
                  placeholder="예: 목티 위에 레이어링했을 때 가장 부드럽고 예쁘게 넥 라인이 떨어집니다."
                  className="w-full h-20 px-4 py-2.5 bg-white border border-stone-200 focus:border-stone-400 focus:ring-1 focus:ring-stone-400 rounded-xl text-stone-800 text-sm placeholder-stone-400 outline-none resize-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-stone-200">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 border border-stone-200 rounded-xl text-sm font-medium text-stone-600 hover:bg-stone-100 transition"
                >
                  취소하기
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-sm font-medium transition shadow-md active:translate-y-0.5"
                >
                  내 손안의 옷장에 고이 저장
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
