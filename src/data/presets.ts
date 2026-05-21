import { ClothingItem, WishlistItem, Outfit } from '../types';

export const PRESET_CLOTHES: ClothingItem[] = [
  {
    id: 'pc-1',
    name: '클래식 더블 바바리 트렌치',
    category: 'outer',
    seasons: ['봄', '가을'],
    color: '소프트 베이지',
    colorHex: '#e7d9c9',
    material: '개버딘 코튼',
    style: '클래식 포멀',
    imageUrl: '',
    createdAt: new Date().toISOString(),
    memo: '유행을 타지 않는 정통 핏의 베이지 트렌치코트입니다. 셔츠와 슬랙스 위에 가볍게 툭 걸치기 좋습니다.'
  },
  {
    id: 'pc-2',
    name: '워싱 옥스포드 코튼 셔츠',
    category: 'top',
    seasons: ['봄', '가을', '사계절'],
    color: '스카이 블루',
    colorHex: '#bae6fd',
    material: '코튼 100%',
    style: '이지 캐주얼',
    imageUrl: '',
    createdAt: new Date().toISOString(),
    memo: '고밀도 옥스포드 원단으로 워싱감이 내추럴하며 소매를 롤업해서 입었을 때 멋스럽습니다.'
  },
  {
    id: 'pc-3',
    name: '파리지엥 스퀘어 보트넥 줄무늬 티',
    category: 'top',
    seasons: ['봄', '여름'],
    color: '네이비 스트라이프',
    colorHex: '#1e3a8a',
    material: '탄탄한 미니쮸리 면',
    style: '이지 캐주얼',
    imageUrl: '',
    createdAt: new Date().toISOString(),
    memo: '보트넥 스타일로 쇄골 라인이 여리해 보이는 단가라 반팔 티셔츠입니다.'
  },
  {
    id: 'pc-4',
    name: '인디고 생지 데님 와이드 팬츠',
    category: 'bottom',
    seasons: ['봄', '가을', '겨울'],
    color: '다크 인디고',
    colorHex: '#1d4ed8',
    material: '데님 12온스',
    style: '이지 캐주얼',
    imageUrl: '',
    createdAt: new Date().toISOString(),
    memo: '이염 방지 가공이 된 탄탄한 논스트레치 생지 와이드 진입니다.'
  },
  {
    id: 'pc-5',
    name: '크림 핀턱 세미 와이드 슬랙스',
    category: 'bottom',
    seasons: ['봄', '여름', '가을'],
    color: '크림 아이보리',
    colorHex: '#fafaf9',
    material: '폴리 레이온 스판 혼방',
    style: '젠틀 미니멀',
    imageUrl: '',
    createdAt: new Date().toISOString(),
    memo: '찰랑거리면서도 구김이 가지 않는 촉감적인 핀턱 크림 슬랙스입니다.'
  },
  {
    id: 'pc-6',
    name: '로맨틱 링클 티어드 쉬폰 원피스',
    category: 'dress',
    seasons: ['봄', '여름', '가을'],
    color: '페일 로즈',
    colorHex: '#fed7aa',
    material: '시폰 폴리에스터',
    style: '러블리 페미닌',
    imageUrl: '',
    createdAt: new Date().toISOString(),
    memo: '가벼운 주름 가공이 들어간 러플 단 원피스로, 단독으로 입거나 가디건 안에 입기 좋습니다.'
  },
  {
    id: 'pc-7',
    name: '천연 양가죽 메리제인 로퍼 플랫',
    category: 'shoes',
    seasons: ['봄', '여름', '가을'],
    color: '로맨틱 메를로 레드',
    colorHex: '#991b1b',
    material: '쉬프스킨 가죽',
    style: '러블리 페미닌',
    imageUrl: '',
    createdAt: new Date().toISOString(),
    memo: '발볼이 편안한 메리제인 슈즈로 은은한 광택과 딥한 와인 컬러가 포인트입니다.'
  },
  {
    id: 'pc-8',
    name: '천연 버터 자개 체인 파우치 미니백',
    category: 'accessory',
    seasons: ['사계절'],
    color: '버터 크림',
    colorHex: '#fef08a',
    material: '비건 레더',
    style: '젠틀 미니멀',
    imageUrl: '',
    createdAt: new Date().toISOString(),
    memo: '자개 느낌 체인이 페미닌한 한낮에도 격식있는 디너에도 포인트가 되는 미니 숄더백.'
  }
];

export const PRESET_WISHLIST: WishlistItem[] = [
  {
    id: 'pw-1',
    name: '캐시미어 반폴라 니트',
    category: 'top',
    season: '겨울',
    color: '오트밀 밀크',
    colorHex: '#e7e5e4',
    whyNeeded: '겨울철 트렌치나 무스탕 코트 내부 레이어드로 입을 고급스럽고 따뜻한 이너가 필요함.',
    priority: '상',
    estimatedPrice: '89,000원',
    hasBought: false,
    createdAt: new Date().toISOString()
  },
  {
    id: 'pw-2',
    name: '미니멀 싱글 스웨이드 가죽 재킷',
    category: 'outer',
    season: '가을',
    color: '모카 샌드 브라운',
    colorHex: '#78350f',
    whyNeeded: '가을 코디 믹스앤매치를 위해 라이트한 오버핏 가죽 자켓 영입 희망.',
    priority: '중',
    estimatedPrice: '169,000원',
    hasBought: false,
    createdAt: new Date().toISOString()
  }
];

export const PRESET_OUTFITS: Outfit[] = [
  {
    id: 'po-1',
    name: '스카이블루 & 크림 미니멀 시크룩',
    items: ['pc-2', 'pc-5', 'pc-1', 'pc-8'], // 셔츠, 슬랙스, 트렌치, 백
    styleNote: '크림 슬랙스와 연블루 셔츠 조합은 진리이며, 가벼운 크림 트렌치를 얹고 포인트 버터백을 들어 깔끔하게 완성합니다.',
    season: '봄',
    createdAt: new Date().toISOString()
  },
  {
    id: 'po-2',
    name: '보트넥 스트라이프 데일리 프렌치룩',
    items: ['pc-3', 'pc-4', 'pc-7'], // 보트넥티, 데님팬츠, 메리제인슈즈
    styleNote: '스트라이프 티와 인디고 와이드 진으로 내추럴한 파리지엥 감성을 내고, 딥레드 메리제인 슈즈로 화사한 칼라 포인트를 완성해줍니다.',
    season: '가을',
    createdAt: new Date().toISOString()
  }
];
