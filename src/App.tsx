import { useState, useEffect, type SetStateAction } from 'react';
import {
  Home, Search, Calendar, MapPin, User, Settings,
  LogOut, LayoutDashboard, Ticket, Users, ShieldCheck,
  ChevronRight, Bell, MessageSquare,
  Heart, Star, Filter, AlertCircle, CheckCircle2,
  Plus, Info, Clock, X, Send,
  CreditCard, RefreshCcw, Map as MapIcon
} from 'lucide-react';

// --- Global Constants ---
const ROLES = { USER: 'USER', ORG: 'ORG', ADM: 'ADM' };
const SEAT_GRADES = {
  R: { price: 150000, color: 'bg-purple-600', textColor: 'text-purple-600' },
  S: { price: 120000, color: 'bg-blue-500', textColor: 'text-blue-500' },
  A: { price: 80000, color: 'bg-emerald-500', textColor: 'text-emerald-500' }
};

// --- Mock Data ---
const MOCK_PERFORMANCES = Array.from({ length: 12 }).map((_, i) => ({
  id: i + 1,
  title: i === 0 ? "2024 뮤지컬 <더 아트>" : `공연 프로그램 시리즈 - ${i + 1}`,
  venue: i % 2 === 0 ? '서울 예술의전당' : '부산 드림씨어터',
  date: '2024.03.15 - 2024.05.20',
  img: `https://picsum.photos/seed/perf${i}/400/500`,
  grade: 'R/S/A',
  rating: (4.2 + Math.random() * 0.7).toFixed(1),
  price: "80,000원 ~",
  tags: ["뮤지컬", "단독판매"]
}));

const MOCK_VENUES = [
  { id: 1, name: '예술의전당', x: 30, y: 40, status: '공연중' },
  { id: 2, name: '세종문화회관', x: 50, y: 20, status: '준비중' },
  { id: 3, name: '부산 드림씨어터', x: 70, y: 80, status: '공연중' },
  { id: 4, name: '블루스퀘어', x: 45, y: 45, status: '공연중' },
];

const App = () => {
  // --- Navigation & Auth State ---
  const [flow, setFlow] = useState('TOC'); // TOC, AUTH, APP
  const [role, setRole] = useState<string | null>(null);
  const [page, setPage] = useState('HOME'); // USER: HOME, SEARCH, MAP, DETAIL, SEAT, PAY, MY, CHAT / ORG: DASH, REG, SALES / ADM: DASH, USERS
  const [authStep, setAuthStep] = useState('LOGIN'); // LOGIN, JOIN, RESET, VERIFY

  // --- Functional State ---
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSeats, setSelectedSeats] = useState<{ id: string; grade: string }[]>([]);
  const [timer, setTimer] = useState(300);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [modal, setModal] = useState<{ type: string; data?: any } | null>(null); // { type, data }
  const [toasts, setToasts] = useState<{ id: number; msg: string; type: string }[]>([]);
  const [wishlist, setWishlist] = useState([1, 3]);
  const [chatInput, setChatInput] = useState('');
  const [chats, setChats] = useState([{ id: 1, sender: 'System', text: '공연 정보 및 매너 채팅을 준수해 주세요.' }]);

  // --- Timer Logic ---
  useEffect(() => {
    let interval: number | undefined;
    if (isTimerActive && timer > 0) {
      interval = setInterval(() => setTimer(t => t - 1), 1000);
    } else if (timer === 0) {
      handleTimerExpiry();
    }
    return () => clearInterval(interval);
  }, [isTimerActive, timer]);

  const handleTimerExpiry = () => {
    setIsTimerActive(false);
    setSelectedSeats([]);
    setTimer(300);
    showToast("선점 시간이 만료되어 좌석이 해제되었습니다.", "error");
  };

  const showToast = (msg: string, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  };

  const navigateTo = (p: SetStateAction<string>) => {
    setIsLoading(true);
    setTimeout(() => {
      setPage(p);
      setIsLoading(false);
      window.scrollTo(0, 0);
    }, 400);
  };

  // --- Components ---

  const LoadingSkeleton = () => (
    <div className="animate-pulse space-y-4">
      <div className="h-64 bg-slate-200 rounded-2xl w-full"></div>
      <div className="h-6 bg-slate-200 rounded w-3/4"></div>
      <div className="h-4 bg-slate-200 rounded w-1/2"></div>
    </div>
  );

  const ToastContainer = () => (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => (
        <div key={t.id} className={`flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl text-white font-medium min-w-[320px] animate-in fade-in slide-in-from-bottom-4 ${t.type === 'error' ? 'bg-red-600' : 'bg-slate-900'}`}>
          {t.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle2 size={20} className="text-emerald-400" />}
          {t.msg}
        </div>
      ))}
    </div>
  );

  const GlobalModal = () => {
    if (!modal) return null;
    return (
      <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setModal(null)}></div>
        <div className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">
          <div className="p-8">
            {modal.type === 'CONFIRM_REFUND' && (
              <div className="space-y-4">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600"><AlertCircle /></div>
                <h3 className="text-xl font-bold">정말 환불하시겠습니까?</h3>
                <p className="text-slate-500 text-sm">공연 1일 전까지 취소 시 100% 환불 가능하며, 이후에는 수수료가 발생합니다.</p>
                <div className="flex gap-3 pt-4">
                  <button onClick={() => setModal(null)} className="flex-1 py-3 font-bold text-slate-500 bg-slate-100 rounded-xl">취소</button>
                  <button onClick={() => { setModal(null); showToast("환불 요청이 완료되었습니다."); }} className="flex-1 py-3 font-bold text-white bg-red-600 rounded-xl">환불하기</button>
                </div>
              </div>
            )}
            {modal.type === 'ADM_REJECT' && (
              <div className="space-y-4">
                <h3 className="text-xl font-bold">호스트 반려 사유 입력</h3>
                <textarea placeholder="반려 사유를 상세히 입력해 주세요." className="w-full h-32 p-4 rounded-xl border border-slate-200 outline-none focus:ring-2 ring-indigo-500/20"></textarea>
                <div className="flex gap-3">
                  <button onClick={() => setModal(null)} className="flex-1 py-3 font-bold text-slate-500 bg-slate-100 rounded-xl">취소</button>
                  <button onClick={() => { setModal(null); showToast("반려 처리가 완료되었습니다."); }} className="flex-1 py-3 font-bold text-white bg-slate-900 rounded-xl">반려 확정</button>
                </div>
              </div>
            )}
            {modal.type === 'LOCATION_AUTH' && (
              <div className="space-y-6 text-center">
                <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 mx-auto"><MapIcon size={32} /></div>
                <div>
                  <h3 className="text-xl font-bold">위치 정보 권한 요청</h3>
                  <p className="text-slate-500 text-sm mt-2">가까운 공연장 정보를 제공하기 위해 현재 위치 접근 권한이 필요합니다.</p>
                </div>
                <button onClick={() => { setModal(null); showToast("위치 권한이 승인되었습니다."); }} className="w-full py-4 font-bold text-white bg-indigo-600 rounded-xl">허용하기</button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // --- Views ---

  const TOCView = () => (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-8">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-200">
            <Ticket size={32} />
          </div>
          <div className="space-y-4">
            <h1 className="text-5xl font-black text-slate-900 leading-tight">넥스트 제너레이션 <br />예매 플랫폼</h1>
            <p className="text-lg text-slate-600">피그마의 정적 한계를 넘은 완벽한 인터랙션 프로토타입. 모든 역할과 여정을 지금 바로 테스트해 보세요.</p>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex -space-x-3">
              {[1, 2, 3, 4].map(i => <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-200 overflow-hidden"><img src={`https://i.pravatar.cc/100?u=${i}`} alt="" /></div>)}
            </div>
            <p className="text-sm text-slate-500 font-medium">현재 1,200+ 명의 주최사가 함께하고 있습니다.</p>
          </div>
        </div>
        <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl border border-slate-100 space-y-4 relative">
          <div className="absolute -top-6 -right-6 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl"></div>
          <h3 className="text-xl font-bold text-slate-900 mb-6">시작할 여정(Flow) 선택</h3>
          {[
            { id: 'AUTH', title: '공통: 인증/가입', desc: '회원가입, 역할 선택, 이메일 인증', icon: <User className="text-blue-500" /> },
            { id: 'USER', title: 'USER: 탐색 및 예매', role: ROLES.USER, desc: '검색, 실시간 좌석도, 결제, 마이페이지', icon: <Search className="text-indigo-500" /> },
            { id: 'ORG', title: 'ORG: 주최사 운영', role: ROLES.ORG, desc: '공연 등록, 매출 통계, 예매자 관리', icon: <LayoutDashboard className="text-emerald-500" /> },
            { id: 'ADM', title: 'ADM: 시스템 관리', role: ROLES.ADM, desc: '승인 반려 모달, 회원 제재, 감사 로그', icon: <ShieldCheck className="text-purple-500" /> }
          ].map(item => (
            <button
              key={item.id}
              onClick={() => {
                if (item.id === 'AUTH') {
                  setFlow('AUTH');
                  setAuthStep('LOGIN');
                } else {
                  if (item.role) {
                    setRole(item.role);
                    setFlow('APP');
                    navigateTo(item.role === ROLES.USER ? 'HOME' : item.role === ROLES.ORG ? 'ORG_DASH' : 'ADM_DASH');
                  }
                }
              }}
              className="w-full flex items-center gap-5 p-5 rounded-2xl border border-slate-50 hover:border-indigo-100 hover:bg-indigo-50/50 transition-all text-left group"
            >
              <div className="w-14 h-14 rounded-xl bg-slate-50 flex items-center justify-center group-hover:bg-white transition-colors shadow-sm text-slate-600">
                {item.icon}
              </div>
              <div className="flex-1">
                <div className="font-bold text-slate-800 flex items-center justify-between">
                  {item.title} <ChevronRight size={18} className="text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />
                </div>
                <div className="text-sm text-slate-500 mt-0.5">{item.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const AuthView = () => (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">
      <div className="hidden lg:flex flex-1 bg-slate-900 p-16 text-white flex-col justify-between relative overflow-hidden">
        <div className="relative z-10 space-y-12">
          <div className="text-2xl font-bold flex items-center gap-2 cursor-pointer" onClick={() => setFlow('TOC')}><Ticket /> TICKETY</div>
          <div className="space-y-6">
            <h2 className="text-6xl font-black leading-tight">더 스마트한 <br />공연 문화의 시작</h2>
            <p className="text-xl text-slate-400">하나의 계정으로 모든 공연과 전시를 관리하세요.</p>
          </div>
        </div>
        <div className="relative z-10 flex items-center gap-4 p-6 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-md max-w-sm">
          <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center font-bold">99%</div>
          <p className="text-sm text-slate-300 font-medium">사용자 만족도 기반의 <br />신뢰할 수 있는 예매 시스템</p>
        </div>
        <div className="absolute -bottom-20 -left-20 w-[600px] h-[600px] bg-indigo-600/20 rounded-full blur-[120px]"></div>
      </div>
      <div className="flex-1 p-8 lg:p-24 flex items-center justify-center">
        <div className="max-w-md w-full space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
          {authStep === 'LOGIN' && (
            <>
              <div className="space-y-2">
                <h2 className="text-4xl font-bold text-slate-900">로그인</h2>
                <p className="text-slate-500 font-medium">서비스 이용을 위해 로그인해 주세요.</p>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">이메일 주소</label>
                  <input type="email" placeholder="name@company.com" className="w-full p-4 rounded-xl border border-slate-200 outline-none focus:ring-2 ring-indigo-500/20 transition-all" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">비밀번호</label>
                    <button onClick={() => setAuthStep('RESET')} className="text-xs font-bold text-indigo-600">비밀번호 찾기</button>
                  </div>
                  <input type="password" placeholder="••••••••" className="w-full p-4 rounded-xl border border-slate-200 outline-none focus:ring-2 ring-indigo-500/20 transition-all" />
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="remember" className="w-5 h-5 rounded accent-indigo-600 border-slate-300" />
                  <label htmlFor="remember" className="text-sm font-medium text-slate-600">자동 로그인</label>
                </div>
              </div>
              <div className="space-y-4">
                <button onClick={() => { setRole(ROLES.USER); setFlow('APP'); navigateTo('HOME'); }} className="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100">로그인</button>
                <div className="relative py-4">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
                  <div className="relative flex justify-center text-xs font-bold text-slate-400 uppercase"><span className="bg-white px-3">또는 간편 로그인</span></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <button onClick={() => setModal({ type: 'LOCATION_AUTH' })} className="flex items-center justify-center gap-3 p-4 border border-slate-200 rounded-xl hover:bg-slate-50 font-bold text-sm">카카오</button>
                  <button className="flex items-center justify-center gap-3 p-4 border border-slate-200 rounded-xl hover:bg-slate-50 font-bold text-sm">네이버</button>
                </div>
              </div>
              <p className="text-center text-sm text-slate-500 font-medium">
                아직 계정이 없으신가요? <button onClick={() => setAuthStep('JOIN')} className="text-indigo-600 font-bold hover:underline">회원가입</button>
              </p>
            </>
          )}

          {authStep === 'JOIN' && (
            <>
              <button onClick={() => setAuthStep('LOGIN')} className="flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-slate-900 transition-colors"><ChevronRight size={18} className="rotate-180" /> 로그인으로 돌아가기</button>
              <div className="space-y-2">
                <h2 className="text-4xl font-bold text-slate-900">회원가입</h2>
                <p className="text-slate-500 font-medium">활동하실 역할을 선택해 주세요.</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <button className="p-6 border-2 border-indigo-600 bg-indigo-50 rounded-2xl text-left space-y-3">
                  <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white"><User size={20} /></div>
                  <div className="font-bold text-slate-900">일반 사용자</div>
                  <div className="text-xs text-slate-500 leading-relaxed">공연 탐색 및 <br />티켓 예매 서비스 이용</div>
                </button>
                <button className="p-6 border-2 border-slate-100 rounded-2xl text-left space-y-3 hover:border-slate-200 transition-all">
                  <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600"><LayoutDashboard size={20} /></div>
                  <div className="font-bold text-slate-900">주최사</div>
                  <div className="text-xs text-slate-500 leading-relaxed">공연 등록 및 <br />판매 통계 관리 이용</div>
                </button>
              </div>
              <div className="space-y-4">
                <input type="text" placeholder="성함" className="w-full p-4 rounded-xl border border-slate-200 outline-none focus:ring-2 ring-indigo-500/20" />
                <input type="email" placeholder="이메일 주소" className="w-full p-4 rounded-xl border border-slate-200 outline-none focus:ring-2 ring-indigo-500/20" />
                <input type="password" placeholder="비밀번호 설정" className="w-full p-4 rounded-xl border border-slate-200 outline-none focus:ring-2 ring-indigo-500/20" />
              </div>
              <button onClick={() => { setAuthStep('VERIFY'); showToast("인증 이메일이 발송되었습니다."); }} className="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all">다음 단계</button>
            </>
          )}

          {authStep === 'VERIFY' && (
            <div className="text-center space-y-8 animate-in zoom-in-95">
              <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 mx-auto animate-bounce"><Send size={40} /></div>
              <div className="space-y-3">
                <h2 className="text-3xl font-bold text-slate-900">이메일을 확인해 주세요!</h2>
                <p className="text-slate-500 leading-relaxed font-medium px-4">입력하신 메일 주소로 인증 링크를 보냈습니다. <br />인증 완료 후 서비스를 바로 이용하실 수 있습니다.</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl text-sm font-bold text-slate-600">test@email.com</div>
              <div className="space-y-3 pt-4">
                <button onClick={() => { setRole(ROLES.USER); setFlow('APP'); navigateTo('HOME'); }} className="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl">인증 완료 확인</button>
                <button onClick={() => showToast("이메일이 재발송되었습니다.")} className="w-full py-4 text-slate-400 font-bold hover:bg-slate-50 rounded-xl transition-all">메일이 오지 않았나요? 재발송</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const Layout = ({ children }: { children: React.ReactNode }) => (
    <div className="min-h-screen bg-slate-50">
      <div className="fixed left-0 top-0 h-screen w-64 bg-slate-900 text-white p-6 z-50 flex flex-col justify-between">
        <div className="space-y-8">
          <div className="text-2xl font-bold flex items-center gap-2 px-2 cursor-pointer" onClick={() => setFlow('TOC')}><Ticket className="text-indigo-400" /> TICKETY</div>
          <nav className="space-y-2">
            {role === ROLES.USER && (
              <>
                <NavItem icon={<Home size={20} />} label="탐색 홈" active={page === 'HOME'} onClick={() => navigateTo('HOME')} />
                <NavItem icon={<Search size={20} />} label="검색/필터" active={page === 'SEARCH'} onClick={() => navigateTo('SEARCH')} />
                <NavItem icon={<MapIcon size={20} />} label="위치 기반 공연장" active={page === 'MAP'} onClick={() => navigateTo('MAP')} />
                <NavItem icon={<MessageSquare size={20} />} label="내 채팅방" active={page === 'CHAT'} onClick={() => navigateTo('CHAT')} />
                <NavItem icon={<Heart size={20} />} label="찜 목록" active={page === 'WISH'} onClick={() => navigateTo('WISH')} />
                <NavItem icon={<User size={20} />} label="마이페이지" active={page === 'MY'} onClick={() => navigateTo('MY')} />
              </>
            )}
            {role === ROLES.ORG && (
              <>
                <NavItem icon={<LayoutDashboard size={20} />} label="주최사 대시보드" active={page === 'ORG_DASH'} onClick={() => navigateTo('ORG_DASH')} />
                <NavItem icon={<Plus size={20} />} label="공연/가격 등록" active={page === 'ORG_REG'} onClick={() => navigateTo('ORG_REG')} />
                <NavItem icon={<Users size={20} />} label="판매 및 예매자" active={page === 'ORG_SALES'} onClick={() => navigateTo('ORG_SALES')} />
              </>
            )}
            {role === ROLES.ADM && (
              <>
                <NavItem icon={<ShieldCheck size={20} />} label="관리자 대시보드" active={page === 'ADM_DASH'} onClick={() => navigateTo('ADM_DASH')} />
                <NavItem icon={<Users size={20} />} label="회원/호스트 관리" active={page === 'ADM_USERS'} onClick={() => navigateTo('ADM_USERS')} />
                <NavItem icon={<RefreshCcw size={20} />} label="감사 로그" active={page === 'ADM_LOG'} onClick={() => navigateTo('ADM_LOG')} />
              </>
            )}
          </nav>
        </div>
        <button onClick={() => setFlow('AUTH')} className="flex items-center gap-3 p-3 rounded-xl text-slate-400 hover:bg-white/5 hover:text-white transition-all font-bold">
          <LogOut size={20} /> 로그아웃
        </button>
      </div>
      <header className="fixed top-0 right-0 left-64 h-20 bg-white/80 backdrop-blur-md border-b border-slate-100 z-40 px-8 flex items-center justify-between">
        <div className="flex-1 max-w-xl">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
            <input
              type="text"
              placeholder="어떤 공연을 찾으시나요?"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={() => navigateTo('SEARCH')}
              className="w-full h-12 bg-slate-100 rounded-full pl-12 pr-6 outline-none focus:ring-4 ring-indigo-500/10 transition-all font-medium"
            />
            {searchTerm && (
              <div className="absolute top-14 left-0 right-0 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                {['뮤지컬 <더 아트>', '더 아트 티켓 오픈', '명작 시리즈'].map((item, i) => (
                  <div key={i} onClick={() => { setSearchTerm(item); navigateTo('SEARCH'); }} className="p-4 hover:bg-slate-50 cursor-pointer font-medium text-slate-700 flex items-center gap-3"><Search size={16} className="text-slate-300" /> {item}</div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-4 pl-8">
          <button className="p-2.5 text-slate-500 hover:bg-slate-100 rounded-xl relative transition-all"><Bell size={22} /><span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span></button>
          <div className="w-px h-6 bg-slate-200 mx-2"></div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-bold text-slate-900">홍길동님</div>
              <div className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">{role} Account</div>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden border-2 border-indigo-100 shadow-sm"><img src="https://i.pravatar.cc/100?u=me" alt="" /></div>
          </div>
        </div>
      </header>
      <div className="pl-64 pt-20">
        {isLoading ? (
          <div className="p-12 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <LoadingSkeleton /><LoadingSkeleton /><LoadingSkeleton />
          </div>
        ) : (
          <div className="p-8 max-w-7xl mx-auto animate-in fade-in duration-500">
            {children}
          </div>
        )}
      </div>
      <ToastContainer />
      <GlobalModal />
    </div>
  );

  const NavItem = ({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) => (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 p-3.5 rounded-xl font-bold transition-all ${active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
    >
      {icon} <span className="text-sm">{label}</span>
    </button>
  );

  // --- Sub Views ---

  const UserHome = () => (
    <div className="space-y-12">
      <section className="relative h-[480px] rounded-[3rem] overflow-hidden bg-slate-900 group">
        <img src="https://images.unsplash.com/photo-1514525253361-bee243870d2c?auto=format&fit=crop&q=80&w=1600" className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-[2s]" alt="" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>
        <div className="absolute bottom-12 left-12 max-w-xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-white text-xs font-bold border border-white/20">
            <Star size={14} className="text-yellow-400" /> 이번 주 가장 주목받는 공연
          </div>
          <h2 className="text-5xl font-black text-white leading-tight">2024 뮤지컬 <br />&lt;더 아트 : 명작의 탄생&gt;</h2>
          <p className="text-lg text-slate-300 font-medium leading-relaxed">전 세계가 열광한 마스터피스가 한국에 상륙했습니다. <br />단 2개월간의 화려한 무대를 경험하세요.</p>
          <div className="flex gap-4">
            <button onClick={() => navigateTo('DETAIL')} className="px-8 py-4 bg-white text-slate-900 font-bold rounded-2xl hover:bg-indigo-50 transition-all flex items-center gap-2 shadow-xl shadow-white/10">지금 예매하기 <ChevronRight size={18} /></button>
            <button className="px-8 py-4 bg-white/10 backdrop-blur-md text-white border border-white/20 font-bold rounded-2xl hover:bg-white/20 transition-all">상세 정보</button>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-2"><Calendar className="text-indigo-600" /> 실시간 인기 공연</h3>
          <button className="text-sm font-bold text-slate-400 hover:text-indigo-600 transition-colors">전체보기</button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {MOCK_PERFORMANCES.slice(0, 4).map(perf => (
            <div key={perf.id} onClick={() => navigateTo('DETAIL')} className="group cursor-pointer space-y-4">
              <div className="relative aspect-[3/4] rounded-3xl overflow-hidden shadow-xl shadow-slate-200">
                <img src={perf.img} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <button
                  onClick={(e) => { e.stopPropagation(); setWishlist(w => w.includes(perf.id) ? w.filter(id => id !== perf.id) : [...w, perf.id]); showToast(wishlist.includes(perf.id) ? "찜 해제되었습니다." : "찜 목록에 추가되었습니다."); }}
                  className={`absolute top-4 right-4 p-2.5 rounded-full backdrop-blur-md border border-white/20 transition-all ${wishlist.includes(perf.id) ? 'bg-red-500 text-white border-red-400' : 'bg-white/20 text-white hover:bg-white hover:text-red-500'}`}
                >
                  <Heart size={18} fill={wishlist.includes(perf.id) ? "currentColor" : "none"} />
                </button>
                <div className="absolute top-4 left-4 flex gap-1">
                  {perf.tags.map(t => <span key={t} className="px-2 py-1 bg-slate-900/80 backdrop-blur-md text-[10px] font-bold text-white rounded-lg">{t}</span>)}
                </div>
              </div>
              <div className="px-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{perf.venue}</span>
                  <div className="flex items-center gap-1 text-[10px] font-bold text-yellow-500"><Star size={10} fill="currentColor" /> {perf.rating}</div>
                </div>
                <h4 className="font-bold text-slate-900 line-clamp-1 group-hover:text-indigo-600 transition-colors">{perf.title}</h4>
                <p className="text-sm font-bold text-slate-500 mt-1">{perf.price}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  const MapView = () => (
    <div className="h-[calc(100vh-160px)] flex gap-8">
      <div className="w-96 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-lg">주변 공연장 <span className="text-indigo-600 text-sm ml-1">4</span></h3>
          <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-400"><Filter size={18} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {MOCK_VENUES.map(v => (
            <div key={v.id} className="p-4 rounded-2xl border border-slate-50 hover:border-indigo-100 hover:bg-indigo-50/50 cursor-pointer transition-all group">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold text-slate-800">{v.name}</h4>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${v.status === '공연중' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>{v.status}</span>
              </div>
              <p className="text-xs text-slate-500 mb-3 flex items-center gap-1"><MapPin size={12} /> 서울특별시 중구 세종대로 175</p>
              {v.status === '공연중' && (
                <div className="flex items-center gap-2 p-2 bg-white rounded-xl border border-indigo-100">
                  <img src={MOCK_PERFORMANCES[0].img} className="w-8 h-10 object-cover rounded" alt="" />
                  <div className="flex-1 overflow-hidden">
                    <div className="text-[10px] font-bold text-indigo-600 truncate">뮤지컬 &lt;더 아트&gt;</div>
                    <div className="text-[9px] text-slate-400 font-medium">잔여 42석</div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="flex-1 bg-slate-200 rounded-3xl overflow-hidden relative shadow-inner">
        {/* Mock Map Background */}
        <div className="absolute inset-0 bg-indigo-50 flex items-center justify-center opacity-40">
          <div className="grid grid-cols-20 grid-rows-20 w-full h-full">
            {Array.from({ length: 400 }).map((_, i) => <div key={i} className="border border-indigo-100/30"></div>)}
          </div>
        </div>
        {MOCK_VENUES.map(v => (
          <div
            key={v.id}
            style={{ left: `${v.x}%`, top: `${v.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
            onClick={() => showToast(`${v.name} 공연장 상세 정보`)}
          >
            <div className="relative">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white shadow-xl transition-all group-hover:scale-110 ${v.status === '공연중' ? 'bg-indigo-600' : 'bg-slate-400'}`}>
                <Ticket size={20} />
              </div>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1 bg-white rounded-lg shadow-xl border border-slate-100 text-[10px] font-black text-slate-800 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                {v.name}
              </div>
            </div>
          </div>
        ))}
        <button className="absolute bottom-8 right-8 p-4 bg-white rounded-2xl shadow-2xl border border-slate-100 font-bold flex items-center gap-2 hover:bg-slate-50 transition-all text-sm">
          <RefreshCcw size={16} /> 현재 위치에서 검색
        </button>
      </div>
    </div>
  );

  const SeatMapView = () => {
    const rows = 'ABCDEFGHIJKLMN'.split('');
    const cols = Array.from({ length: 15 }).map((_, i) => i + 1);

    const toggleSeat = (id: string, grade: string) => {
      if (selectedSeats.find(s => s.id === id)) {
        setSelectedSeats(prev => prev.filter(s => s.id !== id));
      } else {
        if (selectedSeats.length >= 4) {
          showToast("최대 4매까지 선택할 수 있습니다.", "error");
          return;
        }
        setSelectedSeats(prev => [...prev, { id, grade }]);
        setIsTimerActive(true);
      }
    };

    return (
      <div className="h-[calc(100vh-140px)] flex gap-8 -mt-4">
        <div className="flex-1 bg-slate-900 rounded-[3rem] p-12 overflow-auto flex flex-col items-center relative shadow-2xl">
          <div className="w-[600px] h-12 bg-white/10 rounded-b-[100px] flex items-center justify-center text-[10px] font-black text-white/40 tracking-[0.5em] mb-20 border-x border-b border-white/5">STAGE</div>
          <div className="inline-block p-12 bg-white/5 rounded-[2.5rem] border border-white/5 backdrop-blur-sm">
            {rows.map((row, ridx) => (
              <div key={row} className="flex gap-2.5 mb-2.5 items-center">
                <div className="w-6 text-[10px] font-black text-white/30">{row}</div>
                {cols.map(col => {
                  const id = `${row}${col}`;
                  const grade = ridx < 4 ? 'R' : ridx < 9 ? 'S' : 'A';
                  const isSelected = selectedSeats.find(s => s.id === id);
                  const isUnavailable = (ridx * col) % 7 === 0;

                  return (
                    <button
                      key={id}
                      disabled={isUnavailable}
                      onClick={() => toggleSeat(id, grade)}
                      className={`
                        w-7 h-7 rounded-md text-[8px] flex items-center justify-center transition-all duration-300
                        ${isUnavailable ? 'bg-white/5 text-transparent cursor-not-allowed' :
                          isSelected ? 'bg-white text-indigo-900 ring-4 ring-indigo-500/50 scale-125 z-10 font-black' :
                            `${SEAT_GRADES[grade].color} opacity-40 hover:opacity-100 hover:scale-110 text-transparent hover:text-white font-bold hover:shadow-lg`}
                      `}
                      title={`${id} [${grade}석]`}
                    >
                      {col}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-8 bg-black/40 backdrop-blur-xl px-8 py-4 rounded-full border border-white/10">
            {Object.entries(SEAT_GRADES).map(([grade, info]) => (
              <div key={grade} className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-sm ${info.color}`}></div>
                <span className="text-xs font-bold text-white/70">{grade}석 {info.price.toLocaleString()}원</span>
              </div>
            ))}
          </div>
        </div>

        <div className="w-96 bg-white rounded-[3rem] border border-slate-100 shadow-xl flex flex-col overflow-hidden">
          <div className="p-8 border-b border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">선택한 좌석</h3>
              <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold">{selectedSeats.length}/4매</span>
            </div>
            {isTimerActive && (
              <div className={`p-4 rounded-2xl flex items-center justify-between animate-pulse ${timer < 60 ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-slate-50 text-slate-900 border border-slate-100'}`}>
                <div className="flex items-center gap-2 text-xs font-bold"><Clock size={16} /> 좌석 점유 중</div>
                <div className="text-lg font-mono font-black">{Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}</div>
              </div>
            )}
          </div>
          <div className="flex-1 p-8 overflow-y-auto space-y-4">
            {selectedSeats.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-300 space-y-4">
                <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center"><Ticket size={32} /></div>
                <p className="text-sm font-bold">좌석을 선택해 주세요</p>
              </div>
            ) : (
              selectedSeats.map(seat => (
                <div key={seat.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between animate-in slide-in-from-right-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-1.5 h-10 rounded-full ${SEAT_GRADES[seat.grade as keyof typeof SEAT_GRADES].color}`}></div>
                    <div>
                      <div className="font-black text-slate-900">{seat.id}</div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase">{seat.grade}석 일반</div>
                    </div>
                  </div>
                  <div className="font-black text-slate-900">{SEAT_GRADES[seat.grade as keyof typeof SEAT_GRADES].price.toLocaleString()}원</div>
                </div>
              ))
            )}
          </div>
          <div className="p-8 bg-slate-50 border-t border-slate-100 space-y-6">
            <div className="flex justify-between items-end">
              <span className="text-sm font-bold text-slate-400">최종 결제 금액</span>
              <span className="text-3xl font-black text-indigo-600">
                {selectedSeats.reduce((acc, s) => acc + SEAT_GRADES[s.grade as keyof typeof SEAT_GRADES].price, 0).toLocaleString()}
                <span className="text-sm ml-1">원</span>
              </span>
            </div>
            <button
              disabled={selectedSeats.length === 0}
              onClick={() => navigateTo('PAY')}
              className={`w-full py-5 rounded-2xl font-black text-lg shadow-2xl transition-all ${selectedSeats.length > 0 ? 'bg-indigo-600 text-white shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-1' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
            >
              예매하기
            </button>
          </div>
        </div>
      </div>
    );
  };

  const PaymentView = () => (
    <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 pt-12">
      <div className="space-y-8">
        <h2 className="text-3xl font-bold">결제 수단 선택</h2>
        <div className="grid grid-cols-1 gap-4">
          {[
            { id: 'card', name: '신용/체크카드', icon: <CreditCard size={20} /> },
            { id: 'kakao', name: '카카오페이', icon: <div className="w-5 h-5 bg-yellow-400 rounded-md"></div> },
            { id: 'naver', name: '네이버페이', icon: <div className="w-5 h-5 bg-emerald-500 rounded-md"></div> }
          ].map(p => (
            <button key={p.id} className={`flex items-center gap-4 p-5 rounded-2xl border-2 transition-all ${p.id === 'card' ? 'border-indigo-600 bg-indigo-50' : 'border-slate-100 hover:border-slate-200'}`}>
              <div className="text-slate-600">{p.icon}</div>
              <span className="font-bold text-slate-800">{p.name}</span>
              {p.id === 'card' && <CheckCircle2 size={18} className="ml-auto text-indigo-600" />}
            </button>
          ))}
        </div>
        <div className="p-6 bg-slate-100 rounded-3xl space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-700"><Info size={16} /> 취소 및 환불 규정</div>
          <p className="text-xs text-slate-500 leading-relaxed">예매 취소는 관람 1일 전까지 가능하며, 취소 일자별 수수료가 상이합니다. 자세한 내용은 고객센터를 확인해 주세요.</p>
        </div>
      </div>
      <div className="bg-white rounded-[3rem] p-8 border border-slate-100 shadow-xl h-fit space-y-8">
        <h3 className="text-xl font-bold">예매 요약</h3>
        <div className="flex gap-4">
          <img src={MOCK_PERFORMANCES[0].img} className="w-20 h-28 object-cover rounded-xl" alt="" />
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900">뮤지컬 &lt;더 아트&gt;</h4>
            <p className="text-xs text-slate-500 font-bold">2024.03.16 (토) 18:30</p>
            <p className="text-xs text-slate-500 font-bold">서울 예술의전당 오페라극장</p>
            <div className="flex gap-2">
              {selectedSeats.map(s => <span key={s.id} className="px-2 py-0.5 bg-slate-100 rounded text-[10px] font-black">{s.id}</span>)}
            </div>
          </div>
        </div>
        <div className="border-t border-slate-100 pt-6 space-y-4">
          <div className="flex justify-between text-sm font-medium">
            <span className="text-slate-400">티켓 금액</span>
            <span className="text-slate-900">{selectedSeats.reduce((acc, s) => acc + SEAT_GRADES[s.grade as keyof typeof SEAT_GRADES].price, 0).toLocaleString()}원</span>
          </div>
          <div className="flex justify-between text-sm font-medium">
            <span className="text-slate-400">예매 수수료</span>
            <span className="text-slate-900">{(selectedSeats.length * 2000).toLocaleString()}원</span>
          </div>
          <div className="flex justify-between items-end pt-4">
            <span className="text-sm font-black text-slate-900">총 결제 금액</span>
            <span className="text-3xl font-black text-indigo-600">
              {(selectedSeats.reduce((acc, s) => acc + SEAT_GRADES[s.grade as keyof typeof SEAT_GRADES].price, 0) + (selectedSeats.length * 2000)).toLocaleString()}원
            </span>
          </div>
        </div>
        <button
          onClick={() => {
            setIsLoading(true);
            setTimeout(() => {
              navigateTo('PAY_SUCCESS');
              setIsLoading(false);
              showToast("결제가 정상적으로 완료되었습니다.");
            }, 1500);
          }}
          className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
        >
          결제하기
        </button>
      </div>
    </div>
  );

  const PaySuccessView = () => (
    <div className="max-w-xl mx-auto py-24 text-center space-y-8 animate-in zoom-in-95">
      <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-xl shadow-emerald-100 border-4 border-white">
        <CheckCircle2 size={48} />
      </div>
      <div className="space-y-2">
        <h2 className="text-4xl font-black text-slate-900">예매 성공!</h2>
        <p className="text-slate-500 font-medium">즐거운 관람 되시기 바랍니다.</p>
      </div>
      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm text-left space-y-4">
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">예매 번호</span>
          <span className="font-black text-slate-900">TK-240315-9821</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">공연</span>
          <span className="font-black text-slate-900">뮤지컬 &lt;더 아트&gt;</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">좌석</span>
          <span className="font-black text-slate-900">{selectedSeats.map(s => s.id).join(', ')}</span>
        </div>
      </div>
      <div className="flex gap-4">
        <button onClick={() => navigateTo('HOME')} className="flex-1 py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all">홈으로</button>
        <button onClick={() => navigateTo('MY')} className="flex-1 py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100">예매 내역 확인</button>
      </div>
    </div>
  );

  const OrgDashView = () => (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">주최사 대시보드</h2>
          <p className="text-slate-500 font-medium mt-1">등록한 공연들의 실시간 판매 현황입니다.</p>
        </div>
        <button onClick={() => navigateTo('ORG_REG')} className="flex items-center gap-2 px-6 py-3.5 bg-indigo-600 text-white font-black rounded-2xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all">
          <Plus size={20} /> 공연 등록하기
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: '활성 공연', value: '4', change: '+1', icon: <Ticket className="text-indigo-600" /> },
          { label: '누적 예매자', value: '1,248', change: '+12%', icon: <Users className="text-blue-600" /> },
          { label: '총 매출액', value: '₩158.4M', change: '+₩4.2M', icon: <CreditCard className="text-emerald-600" /> },
          { label: '평균 판매율', value: '78.2%', change: '+3.1%', icon: <Star className="text-orange-500" /> }
        ].map((item, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center">{item.icon}</div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.change.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>{item.change}</span>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{item.label}</div>
              <div className="text-3xl font-black text-slate-900">{item.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-lg">최근 등록 공연 관리</h3>
            <button className="text-xs font-bold text-slate-400 hover:text-indigo-600">전체보기</button>
          </div>
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                <th className="px-8 py-4">공연명</th>
                <th className="px-8 py-4 text-center">상태</th>
                <th className="px-8 py-4">판매율</th>
                <th className="px-8 py-4 text-right">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {MOCK_PERFORMANCES.slice(0, 5).map(p => (
                <tr key={p.id} className="group hover:bg-slate-50 transition-colors">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <img src={p.img} className="w-10 h-10 rounded-lg object-cover" alt="" />
                      <div className="font-bold text-slate-800 text-sm truncate max-w-[200px]">{p.title}</div>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-center">
                    <span className={`px-2 py-1 rounded-lg text-[10px] font-bold ${p.id % 3 === 0 ? 'bg-orange-100 text-orange-600' : 'bg-indigo-100 text-indigo-600'}`}>
                      {p.id % 3 === 0 ? '승인대기' : '판매중'}
                    </span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500" style={{ width: `${40 + p.id * 5}%` }}></div>
                      </div>
                      <span className="text-[10px] font-black text-slate-400">{40 + p.id * 5}%</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-lg transition-all"><Settings size={18} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white space-y-8">
          <h3 className="text-xl font-bold">판매 알림 <span className="text-indigo-400 text-sm ml-1">NEW</span></h3>
          <div className="space-y-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex gap-4 items-start">
                <div className="w-2 h-2 rounded-full bg-indigo-500 mt-2"></div>
                <div>
                  <p className="text-sm font-medium leading-relaxed">뮤지컬 &lt;더 아트&gt; - <span className="font-bold">홍길*님</span> 외 2명이 R석을 예매했습니다.</p>
                  <span className="text-[10px] font-bold text-slate-500">방금 전</span>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full py-4 bg-white/10 hover:bg-white/20 transition-all rounded-2xl text-sm font-bold border border-white/10">알림 설정</button>
        </div>
      </div>
    </div>
  );

  const ChatView = () => (
    <div className="h-[calc(100vh-160px)] flex gap-8">
      <div className="w-80 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col overflow-hidden">
        <div className="p-6 border-b border-slate-100 font-bold">채팅 목록</div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 cursor-pointer flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">아트</div>
            <div className="flex-1 overflow-hidden">
              <div className="text-xs font-bold text-slate-900 truncate">뮤지컬 &lt;더 아트&gt; 공식방</div>
              <div className="text-[10px] text-indigo-600 font-medium truncate">신규 메시지가 있습니다.</div>
            </div>
          </div>
        </div>
      </div>
      <div className="flex-1 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="font-bold">뮤지컬 &lt;더 아트&gt; 공식 오픈채팅</div>
            <span className="px-2 py-0.5 bg-slate-100 rounded text-[10px] font-bold text-slate-400">2.4k 참여중</span>
          </div>
          <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-400"><X size={18} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-slate-50/50">
          {chats.map(chat => (
            <div key={chat.id} className={`flex ${chat.sender === 'Me' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[70%] p-4 rounded-2xl text-sm font-medium shadow-sm ${chat.sender === 'Me' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'}`}>
                {chat.text}
              </div>
            </div>
          ))}
        </div>
        <div className="p-6 border-t border-slate-100 bg-white">
          <div className="flex gap-3">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyPress={(e) => { if (e.key === 'Enter' && chatInput.trim()) { setChats([...chats, { id: Date.now(), sender: 'Me', text: chatInput }]); setChatInput(''); } }}
              placeholder="메시지를 입력하세요 (예매자 전용)"
              className="flex-1 h-12 bg-slate-100 rounded-xl px-4 outline-none focus:ring-2 ring-indigo-500/20 font-medium"
            />
            <button
              onClick={() => { if (chatInput.trim()) { setChats([...chats, { id: Date.now(), sender: 'Me', text: chatInput }]); setChatInput(''); } }}
              className="w-12 h-12 bg-indigo-600 text-white rounded-xl flex items-center justify-center hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const AdmDashView = () => (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">시스템 관리 센터</h2>
          <p className="text-slate-500 font-medium mt-1">호스트 승인 대기 건 및 시스템 로그를 확인하세요.</p>
        </div>
        <div className="flex gap-3">
          <div className="p-4 bg-red-50 text-red-600 border border-red-100 rounded-2xl flex items-center gap-3">
            <AlertCircle size={20} />
            <div className="text-xs font-bold uppercase tracking-wider">Critical Issues: 0</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-slate-100 font-bold">호스트 입점 승인 대기 <span className="text-indigo-600 ml-1">2</span></div>
          <div className="divide-y divide-slate-50">
            {[
              { name: '(주)아트컴퍼니', email: 'contact@artcom.kr', date: '2024.03.14' },
              { name: '드림홀리데이', email: 'hello@dreamh.com', date: '2024.03.15' }
            ].map((host, i) => (
              <div key={i} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 font-bold">H</div>
                  <div>
                    <div className="font-bold text-slate-800">{host.name}</div>
                    <div className="text-xs text-slate-400">{host.email} • {host.date}</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setModal({ type: 'ADM_REJECT' })} className="px-4 py-2 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold hover:bg-red-50 hover:text-red-600 transition-all">반려</button>
                  <button onClick={() => showToast(`${host.name} 승인 처리되었습니다.`)} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-all">승인</button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
          <div className="p-8 border-b border-slate-100 font-bold">회원 상태 및 제재 목록</div>
          <div className="p-8 space-y-4 flex-1">
            {[
              { name: '김철수', reason: '좌석 점유 반복', status: 'Warning' },
              { name: '이영희', reason: '불법 프로그램 의심', status: 'Banned' }
            ].map((u, i) => (
              <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-200"></div>
                  <div>
                    <div className="font-bold text-slate-800">{u.name} <span className="text-[10px] text-slate-400 ml-1">UID: 48210{i}</span></div>
                    <div className="text-xs text-slate-500 font-medium">{u.reason}</div>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-lg text-[10px] font-bold ${u.status === 'Warning' ? 'bg-orange-100 text-orange-600' : 'bg-red-100 text-red-600'}`}>{u.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {flow === 'TOC' && <TOCView />}
      {flow === 'AUTH' && <AuthView />}
      {flow === 'APP' && (
        <Layout>
          {page === 'HOME' && <UserHome />}
          {page === 'SEARCH' && (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">검색 결과 <span className="text-indigo-600 ml-1">12</span></h2>
                <div className="flex gap-3">
                  <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl text-sm font-bold bg-white"><Filter size={16} /> 상세 필터</button>
                  <select className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-bold bg-white outline-none">
                    <option>추천순</option>
                    <option>최신순</option>
                    <option>가격 낮은순</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {MOCK_PERFORMANCES.map(p => (
                  <div key={p.id} onClick={() => navigateTo('DETAIL')} className="bg-white rounded-[2rem] overflow-hidden border border-slate-100 hover:shadow-2xl hover:shadow-slate-200 transition-all cursor-pointer group flex flex-col h-full">
                    <div className="aspect-[16/10] relative overflow-hidden shrink-0">
                      <img src={p.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    </div>
                    <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-bold rounded">New</span>
                          <span className="text-[10px] font-bold text-slate-400">{p.venue}</span>
                        </div>
                        <h4 className="font-bold text-slate-900 leading-snug group-hover:text-indigo-600 transition-colors">{p.title}</h4>
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                        <span className="font-black text-slate-900">{p.price}</span>
                        <button className="text-xs font-black text-indigo-600">자세히 보기</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {page === 'MAP' && <MapView />}
          {page === 'DETAIL' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              <div className="space-y-8">
                <div className="aspect-[3/4] rounded-[3rem] overflow-hidden shadow-2xl relative group">
                  <img src={MOCK_PERFORMANCES[0].img} className="w-full h-full object-cover" alt="" />
                  <button className="absolute bottom-8 right-8 w-16 h-16 bg-white/20 backdrop-blur-xl border border-white/20 rounded-full flex items-center justify-center text-white hover:bg-white hover:text-red-500 transition-all"><Heart size={24} /></button>
                </div>
              </div>
              <div className="space-y-12 py-8">
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <span className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-xs font-bold uppercase tracking-widest">Musical</span>
                    <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold uppercase tracking-widest">8세 이상</span>
                  </div>
                  <h1 className="text-5xl font-black text-slate-900 leading-[1.1]">2024 뮤지컬 <br />&lt;더 아트 : 명작의 탄생&gt;</h1>
                  <div className="flex items-center gap-4 text-slate-500 font-bold">
                    <div className="flex items-center gap-1.5"><Calendar size={20} className="text-indigo-600" /> 2024.03.15 - 05.20</div>
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                    <div className="flex items-center gap-1.5"><MapPin size={20} className="text-indigo-600" /> 예술의전당</div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <h3 className="font-bold text-lg">회차 선택</h3>
                    <span className="text-xs font-bold text-slate-400">잔여석 124석</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {['14:00 (토)', '18:30 (토)', '15:00 (일)', '19:00 (일)'].map((time, i) => (
                      <button key={i} className={`p-5 rounded-2xl border-2 text-left transition-all ${i === 1 ? 'border-indigo-600 bg-indigo-50' : 'border-slate-100 hover:border-slate-200'}`}>
                        <div className="text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wider">March 16, 2024</div>
                        <div className={`font-black text-lg ${i === 1 ? 'text-indigo-600' : 'text-slate-800'}`}>{time}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-6 bg-slate-100 rounded-3xl flex items-center justify-between">
                    <div className="text-sm font-bold text-slate-500">최저가 티켓 (A석)</div>
                    <div className="text-xl font-black text-slate-900">80,000원</div>
                  </div>
                  <button onClick={() => navigateTo('SEAT')} className="w-full py-6 bg-indigo-600 text-white font-black rounded-3xl text-xl shadow-2xl shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-1 transition-all">예매하기</button>
                </div>
              </div>
            </div>
          )}
          {page === 'SEAT' && <SeatMapView />}
          {page === 'PAY' && <PaymentView />}
          {page === 'PAY_SUCCESS' && <PaySuccessView />}
          {page === 'ORG_DASH' && <OrgDashView />}
          {page === 'ORG_REG' && (
            <div className="max-w-3xl mx-auto space-y-8 pt-8">
              <div className="flex items-center gap-4 text-slate-400 mb-8"><button onClick={() => navigateTo('ORG_DASH')} className="font-bold hover:text-slate-900">대시보드</button> <ChevronRight size={16} /> <span className="font-bold text-slate-900">공연 등록</span></div>
              <h2 className="text-3xl font-black">공연 및 정책 등록</h2>
              <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm space-y-8">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-widest">공연 제목</label>
                    <input type="text" placeholder="제목을 입력하세요" className="w-full p-4 rounded-xl border border-slate-200 outline-none focus:ring-2 ring-indigo-500/20" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-widest">장르</label>
                    <select className="w-full p-4 rounded-xl border border-slate-200 outline-none focus:ring-2 ring-indigo-500/20 bg-white">
                      <option>뮤지컬</option>
                      <option>연극</option>
                      <option>콘서트</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-widest">가격 정책 (R / S / A)</label>
                  <div className="flex gap-4">
                    <input type="text" placeholder="R석 가격" className="flex-1 p-4 rounded-xl border border-slate-200" />
                    <input type="text" placeholder="S석 가격" className="flex-1 p-4 rounded-xl border border-slate-200" />
                    <input type="text" placeholder="A석 가격" className="flex-1 p-4 rounded-xl border border-slate-200" />
                  </div>
                </div>
                <div className="p-6 border-2 border-dashed border-slate-100 rounded-3xl flex flex-col items-center justify-center text-slate-400 space-y-3 cursor-pointer hover:border-indigo-200 hover:bg-indigo-50 transition-all">
                  <Plus size={32} />
                  <span className="text-sm font-bold">공연 포스터 이미지 업로드 (최대 5MB)</span>
                </div>
                <button onClick={() => { showToast("공연 등록 승인 요청이 제출되었습니다."); navigateTo('ORG_DASH'); }} className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl text-lg hover:bg-indigo-700 transition-all">제출 및 승인 요청</button>
              </div>
            </div>
          )}
          {page === 'CHAT' && <ChatView />}
          {page === 'ADM_DASH' && <AdmDashView />}
          {page === 'MY' && (
            <div className="space-y-10">
              <h2 className="text-3xl font-black">마이페이지</h2>
              <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm flex items-center gap-8">
                <div className="w-24 h-24 rounded-full bg-slate-100 overflow-hidden border-4 border-white shadow-lg"><img src="https://i.pravatar.cc/100?u=me" alt="" /></div>
                <div className="flex-1">
                  <h3 className="text-2xl font-black text-slate-900">홍길동 <span className="text-sm font-bold text-indigo-600 ml-2">Gold Grade</span></h3>
                  <p className="text-sm font-medium text-slate-500">test@email.com • 010-1234-5678</p>
                </div>
                <div className="flex gap-4">
                  <div className="text-center px-6 py-4 bg-slate-50 rounded-2xl">
                    <div className="text-xs font-bold text-slate-400 mb-1">보유 포인트</div>
                    <div className="font-black text-indigo-600">5,000P</div>
                  </div>
                  <div className="text-center px-6 py-4 bg-slate-50 rounded-2xl">
                    <div className="text-xs font-bold text-slate-400 mb-1">쿠폰</div>
                    <div className="font-black text-indigo-600">3장</div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <h4 className="text-xl font-bold">최근 예매 내역 <span className="text-sm text-slate-400 ml-1">1</span></h4>
                <div className="bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-sm flex items-center gap-6">
                  <img src={MOCK_PERFORMANCES[0].img} className="w-24 h-32 object-cover rounded-2xl" alt="" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-1 bg-indigo-600 text-white text-[10px] font-bold rounded">예매완료</span>
                      <span className="text-[10px] font-bold text-slate-400">TK-240315-9821</span>
                    </div>
                    <h5 className="text-lg font-black text-slate-900">뮤지컬 &lt;더 아트&gt;</h5>
                    <p className="text-xs font-bold text-slate-500 mt-1">2024.03.16 (토) 18:30 • R석 1매</p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button onClick={() => setModal({ type: 'CONFIRM_REFUND' })} className="px-6 py-3 bg-red-50 text-red-600 font-bold rounded-xl text-xs hover:bg-red-100 transition-all">환불 신청</button>
                    <button className="px-6 py-3 bg-slate-900 text-white font-bold rounded-xl text-xs">티켓 확인</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </Layout>
      )}
    </>
  );
};

export default App;