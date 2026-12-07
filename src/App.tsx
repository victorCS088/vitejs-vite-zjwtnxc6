// @ts-nocheck
import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInAnonymously,
  signInWithCustomToken,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  updateProfile
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  getDoc,
  onSnapshot
} from 'firebase/firestore';
import {
  Dumbbell,
  Swords,
  Footprints,
  Plus,
  Trash2,
  Edit3,
  Camera,
  Scale,
  Calendar,
  TrendingUp,
  Award,
  Share2,
  UserPlus,
  LogIn,
  LogOut,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Flame,
  Clock,
  Activity,
  X,
  Save,
  BarChart3,
  BookOpen,
  Sun,
  Moon,
  Copy,
  Sparkles,
  Check,
  Utensils,
  Calculator,
  Apple,
  Target,
  LayoutGrid,
  Zap,
  CheckSquare,
  Droplets,
  FileDown,
  History,
  Users,
  MessageCircle,
  Send,
  Search,
  Lock,
  AtSign,
  ShieldCheck,
  UserCheck,
  UserX
} from 'lucide-react';

// ============================================================================
// CONFIGURAÇÃO DO FIREBASE (CONECTADO AO SEU PROJETO RITMO-08)
// ============================================================================
const firebaseConfig =
  typeof __firebase_config !== 'undefined'
    ? JSON.parse(__firebase_config)
    : {
        apiKey: 'AIzaSyCz3UaX-_U8INHXYJDhr-hcIcY9f4vxAMM',
        authDomain: 'ritmo-08.firebaseapp.com',
        projectId: 'ritmo-08',
        storageBucket: 'ritmo-08.firebasestorage.app',
        messagingSenderId: '784721239111',
        appId: '1:784721239111:web:b351ad150dad5932ade562'
      };

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'evofit-pro-v1';

// ============================================================================
// BANCO NUTRICIONAL BASE (VALORES POR 100g / 100ml)
// ============================================================================
const DEFAULT_FOODS = [
  { id: 'f1', name: 'Arroz Branco Cozido', kcal: 128, prot: 2.5, carb: 28.1, fat: 0.2, unit: 'g' },
  { id: 'f2', name: 'Arroz Integral Cozido', kcal: 124, prot: 2.6, carb: 25.8, fat: 1.0, unit: 'g' },
  { id: 'f3', name: 'Peito de Frango Grelhado', kcal: 159, prot: 32.0, carb: 0.0, fat: 2.5, unit: 'g' },
  { id: 'f4', name: 'Patinho Moído Grelhado', kcal: 219, prot: 35.9, carb: 0.0, fat: 7.3, unit: 'g' },
  { id: 'f5', name: 'Ovo Inteiro Cozido/Mexido', kcal: 146, prot: 13.3, carb: 0.6, fat: 9.5, unit: 'g' },
  { id: 'f6', name: 'Clara de Ovo', kcal: 52, prot: 10.9, carb: 0.7, fat: 0.2, unit: 'g' },
  { id: 'f7', name: 'Feijão Carioca Cozido', kcal: 76, prot: 4.8, carb: 13.6, fat: 0.5, unit: 'g' },
  { id: 'f8', name: 'Batata Doce Cozida', kcal: 77, prot: 0.6, carb: 18.4, fat: 0.1, unit: 'g' },
  { id: 'f9', name: 'Batata Inglesa Cozida', kcal: 52, prot: 1.2, carb: 11.9, fat: 0.1, unit: 'g' },
  { id: 'f10', name: 'Banana Prata', kcal: 98, prot: 1.3, carb: 26.0, fat: 0.1, unit: 'g' },
  { id: 'f11', name: 'Aveia em Flocos', kcal: 394, prot: 13.9, carb: 66.6, fat: 8.5, unit: 'g' },
  { id: 'f12', name: 'Whey Protein Concentrado', kcal: 400, prot: 80.0, carb: 10.0, fat: 6.0, unit: 'g' },
  { id: 'f13', name: 'Pão Francês', kcal: 300, prot: 8.0, carb: 58.6, fat: 3.1, unit: 'g' },
  { id: 'f14', name: 'Pão de Forma Integral', kcal: 253, prot: 9.4, carb: 49.9, fat: 3.7, unit: 'g' },
  { id: 'f15', name: 'Tapioca (Goma Hidratada)', kcal: 240, prot: 0.0, carb: 60.0, fat: 0.0, unit: 'g' },
  { id: 'f16', name: 'Azeite de Oliva Extra Virgem', kcal: 884, prot: 0.0, carb: 0.0, fat: 100.0, unit: 'ml' },
  { id: 'f17', name: 'Pasta de Amendoim Integral', kcal: 588, prot: 25.0, carb: 20.0, fat: 50.0, unit: 'g' },
  { id: 'f18', name: 'Leite Desnatado', kcal: 35, prot: 3.4, carb: 5.0, fat: 0.1, unit: 'ml' },
  { id: 'f19', name: 'Iogurte Natural Desnatado', kcal: 41, prot: 4.1, carb: 5.8, fat: 0.2, unit: 'g' },
  { id: 'f20', name: 'Filé de Tilápia Grelhado', kcal: 128, prot: 26.2, carb: 0.0, fat: 2.7, unit: 'g' }
];

const MEAL_CATEGORIES = ['Café da Manhã', 'Almoço', 'Lanche da Tarde', 'Pré/Pós-Treino', 'Jantar', 'Ceia'];
const MOTIVATIONAL_QUOTES = [
  'Disciplina transforma esforço em resultado.',
  'Um treino de cada vez, um dia mais forte.',
  'Constância vence a intensidade sem direção.',
  'Seu único limite é a sua própria entrega.',
  'Corpo forte, mente blindada, evolução diária.'
];
const MARTIAL_MODALITIES = ['Jiu-Jitsu', 'Muay Thai', 'Boxe', 'Wrestling / Grappling', 'MMA'];
const CARDIO_MODALITIES = ['Bicicleta', 'Esteira', 'Elíptico', 'Escada', 'Corrida', 'Corda'];
const DANCE_HIIT_MODALITIES = [
  'FitDance',
  'Forró',
  'Zumba',
  'HIIT',
  'Ritmos',
  'Spinning / Bike Indoor',
  'Treino Funcional',
  'Cross Training',
  'Jump / Trampolim',
  'Pilates / Mobilidade',
  'Outra Modalidade'
];
const SPLIT_PRESETS = {
  Fullbody: ['Treino Único (Fullbody)'],
  AB: ['Treino A', 'Treino B'],
  ABC: ['Treino A', 'Treino B', 'Treino C'],
  ABCD: ['Treino A', 'Treino B', 'Treino C', 'Treino D'],
  ABCDE: ['Treino A', 'Treino B', 'Treino C', 'Treino D', 'Treino E']
};
const WEEKDAYS_LIST = [
  { key: '1', label: 'Segunda-feira', short: 'Seg' },
  { key: '2', label: 'Terça-feira', short: 'Ter' },
  { key: '3', label: 'Quarta-feira', short: 'Qua' },
  { key: '4', label: 'Quinta-feira', short: 'Qui' },
  { key: '5', label: 'Sexta-feira', short: 'Sex' },
  { key: '6', label: 'Sábado', short: 'Sáb' },
  { key: '0', label: 'Domingo', short: 'Dom' }
];

// ============================================================================
// UTILITÁRIOS DE DATA, IMAGEM E CÁLCULOS
// ============================================================================
const getTodayISO = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().split('T')[0];
};

const addDaysISO = (isoStr, days) => {
  const [y, m, d] = isoStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const formatDateBR = (isoStr) => {
  if (!isoStr) return '';
  const [y, m, d] = isoStr.split('-');
  return `${d}/${m}/${y}`;
};

const compressImageToBase64 = (file, maxWidth = 480, quality = 0.72) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

// ============================================================================
// COMPONENTE PRINCIPAL: EVOFIT PRO
// ============================================================================
export default function App() {
  // Autenticação & Perfil
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', username: '', email: '', password: '' });
  const [authLoading, setAuthLoading] = useState(false);
  const [userProfile, setUserProfile] = useState({ displayName: '', username: '', avatarBase64: '' });
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileForm, setProfileForm] = useState({ displayName: '', username: '', avatarBase64: '' });

  // Controle de Acesso Exclusivo (Admin / Aprovação de Usuários)
  const [accessControlList, setAccessControlList] = useState([]);
  const [appOwnerUid, setAppOwnerUid] = useState(null);
  const [accessSettingsLoaded, setAccessSettingsLoaded] = useState(false);
  const [preApproveEmail, setPreApproveEmail] = useState('');

  // Tema & Navegação
  const [isDark, setIsDark] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('totalDay'); // totalDay | training | routines | nutrition | evolution | progressAnalytics | friendsChat | manual
  const [trainingSubTab, setTrainingSubTab] = useState('daily'); // daily | weekly | monthly | log
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Dados Firestore Isolados por Usuário
  const [workouts, setWorkouts] = useState([]);
  const [routines, setRoutines] = useState([]);
  const [bodyLogs, setBodyLogs] = useState([]);
  const [meals, setMeals] = useState([]);
  const [customFoods, setCustomFoods] = useState([]);
  const [hydrationByDate, setHydrationByDate] = useState({});
  const [habitsByDate, setHabitsByDate] = useState({});

  // Estados de Amigos (Nome Único) & Chat Privado
  const [publicUsernames, setPublicUsernames] = useState([]);
  const [friendsList, setFriendsList] = useState([]);
  const [friendSearchInput, setFriendSearchInput] = useState('');
  const [selectedChatFriend, setSelectedChatFriend] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [shareWorkoutModalData, setShareWorkoutModalData] = useState(null);

  // Divisão de Treino & Ciclo de 60 Dias
  const [selectedSplitType, setSelectedSplitType] = useState('ABC');
  const [weeklyDayMapping, setWeeklyDayMapping] = useState({});
  const [cycleStartDate, setCycleStartDate] = useState(getTodayISO());

  // Estados de Datas e Filtros
  const [totalDayDateISO, setTotalDayDateISO] = useState(getTodayISO());
  const [dailyDateISO, setDailyDateISO] = useState(getTodayISO());
  const [selectedMonthISO, setSelectedMonthISO] = useState(getTodayISO().slice(0, 7));
  const [nutritionDate, setNutritionDate] = useState(getTodayISO());

  // Formulário de Registro/Edição de Treino
  const [editingWorkoutId, setEditingWorkoutId] = useState(null);
  const [workoutForm, setWorkoutForm] = useState({
    date: getTodayISO(),
    title: 'Treino A - Peito & Tríceps',
    includeStrength: true,
    exercises: [
      {
        id: 'ex-1',
        name: 'Supino Reto',
        sets: [
          { reps: 10, weight: 40, rpe: 8 },
          { reps: 10, weight: 40, rpe: 8 },
          { reps: 8, weight: 45, rpe: 9 }
        ]
      }
    ],
    includeMartial: false,
    martial: { modality: 'Jiu-Jitsu', duration: 60, rpe: 8, notes: '' },
    includeCardio: false,
    cardio: {
      modality: 'Esteira',
      duration: 30,
      distance: 4.5,
      calories: 320,
      incline: '',
      speed: '',
      resistance: '',
      rpm: '',
      level: '',
      steps: ''
    },
    includeGroupClass: false,
    groupClass: { modality: 'FitDance', customName: '', duration: 50, rpe: 8, calories: 400 }
  });

  // Editor de Fichas
  const [editingRoutineId, setEditingRoutineId] = useState(null);
  const [routineForm, setRoutineForm] = useState({
    name: '',
    splitTag: 'Treino A',
    exercises: [{ id: 'rex-1', name: '', defaultSets: 3, defaultReps: 10, defaultWeight: 20 }]
  });
  const [showRoutineEditor, setShowRoutineEditor] = useState(false);

  // Formulário de Alimentação
  const [calorieGoal, setCalorieGoal] = useState(2400);
  const [proteinGoal, setProteinGoal] = useState(160);
  const [mealForm, setMealForm] = useState({
    mealName: 'Almoço',
    foodId: 'f1',
    grams: 150
  });
  const [showCustomFoodForm, setShowCustomFoodForm] = useState(false);
  const [customFoodForm, setCustomFoodForm] = useState({
    name: '',
    kcal: '',
    prot: '',
    carb: '',
    fat: '',
    unit: 'g'
  });

  // Formulário de Corpo, Fotos & Antropometria
  const [bodyForm, setBodyForm] = useState({
    date: getTodayISO(),
    weight: '',
    height: '175',
    age: '28',
    sex: 'M',
    bodyFat: '',
    bmr: '',
    neck: '',
    shoulders: '',
    chest: '',
    waist: '',
    abdomen: '',
    hips: '',
    armRight: '',
    armLeft: '',
    forearm: '',
    thighRight: '',
    thighLeft: '',
    calf: '',
    photoBase64: '',
    notes: ''
  });
  const [savingBody, setSavingBody] = useState(false);

  // Filtros de Acompanhar Evolução
  const [analyticsStartDate, setAnalyticsStartDate] = useState(addDaysISO(getTodayISO(), -90));
  const [analyticsEndDate, setAnalyticsEndDate] = useState(getTodayISO());
  const [selectedMetricKey, setSelectedMetricKey] = useState('weight');
  const [compareDateA, setCompareDateA] = useState('');
  const [compareDateB, setCompareDateB] = useState('');

  // ==========================================================================
  // INICIALIZAÇÃO DA AUTENTICAÇÃO E LISTENERS DO FIRESTORE
  // ==========================================================================
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Erro na autenticação:', err);
      } finally {
        setAuthReady(true);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    const unsubWorkouts = onSnapshot(
      collection(db, 'artifacts', appId, 'users', user.uid, 'workouts'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || 0) - (a.createdAt || 0));
        setWorkouts(list);
      },
      (err) => console.error(err)
    );

    const unsubRoutines = onSnapshot(
      collection(db, 'artifacts', appId, 'users', user.uid, 'routines'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        setRoutines(list);
      },
      (err) => console.error(err)
    );

    const unsubBody = onSnapshot(
      collection(db, 'artifacts', appId, 'users', user.uid, 'bodyLogs'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || 0) - (a.createdAt || 0));
        setBodyLogs(list);
      },
      (err) => console.error(err)
    );

    const unsubMeals = onSnapshot(
      collection(db, 'artifacts', appId, 'users', user.uid, 'meals'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        setMeals(list);
      },
      (err) => console.error(err)
    );

    const unsubCustomFoods = onSnapshot(
      collection(db, 'artifacts', appId, 'users', user.uid, 'customFoods'),
      (snap) => {
        setCustomFoods(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => console.error(err)
    );

    const unsubProfile = onSnapshot(
      doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'profile'),
      (snap) => {
        if (snap.exists()) {
          setUserProfile((prev) => ({ ...prev, ...snap.data() }));
        }
      },
      (err) => console.error(err)
    );

    const unsubSchedule = onSnapshot(
      doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'trainingSchedule'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data.splitType) setSelectedSplitType(data.splitType);
          if (data.weeklyDays) setWeeklyDayMapping(data.weeklyDays);
          if (data.cycleStartDate) setCycleStartDate(data.cycleStartDate);
        }
      },
      (err) => console.error(err)
    );

    const unsubHydration = onSnapshot(
      doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'hydration'),
      (snap) => {
        if (snap.exists() && snap.data().logs) {
          setHydrationByDate(snap.data().logs);
        }
      },
      (err) => console.error(err)
    );

    const unsubHabits = onSnapshot(
      doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'dailyHabits'),
      (snap) => {
        if (snap.exists() && snap.data().logs) {
          setHabitsByDate(snap.data().logs);
        }
      },
      (err) => console.error(err)
    );

    const unsubGoals = onSnapshot(
      doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'nutritionGoals'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data.calorieGoal) setCalorieGoal(data.calorieGoal);
          if (data.proteinGoal) setProteinGoal(data.proteinGoal);
        }
      },
      (err) => console.error(err)
    );

    const unsubFriends = onSnapshot(
      collection(db, 'artifacts', appId, 'users', user.uid, 'friends'),
      (snap) => {
        setFriendsList(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => console.error(err)
    );

    const unsubAccessOwner = onSnapshot(
      doc(db, 'artifacts', appId, 'public', 'data', 'appSettings', 'accessControl'),
      (snap) => {
        if (snap.exists()) {
          setAppOwnerUid(snap.data().ownerUid || null);
        } else {
          setAppOwnerUid(null);
        }
        setAccessSettingsLoaded(true);
      },
      (err) => {
        console.error(err);
        setAccessSettingsLoaded(true);
      }
    );

    const unsubAccessList = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'accessUsers'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.requestedAt || 0) - (a.requestedAt || 0));
        setAccessControlList(list);
      },
      (err) => console.error(err)
    );

    return () => {
      unsubWorkouts();
      unsubRoutines();
      unsubBody();
      unsubMeals();
      unsubCustomFoods();
      unsubProfile();
      unsubSchedule();
      unsubHydration();
      unsubHabits();
      unsubGoals();
      unsubFriends();
      unsubAccessOwner();
      unsubAccessList();
    };
  }, [user]);

  useEffect(() => {
    if (!user || !selectedChatFriend) {
      setChatMessages([]);
      return;
    }
    const threadId = [user.uid, selectedChatFriend.uid].sort().join('_');
    const unsubChat = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'chats', threadId, 'messages'),
      (snap) => {
        const msgs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        msgs.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        setChatMessages(msgs);
      },
      (err) => console.error(err)
    );
    return () => unsubChat();
  }, [user, selectedChatFriend]);

  // Constantes de Hábitos Diários e Métricas Antropométricas
  const DAILY_HABIT_ITEMS = [
    { key: 'creatine', label: 'Creatina Tomada' },
    { key: 'sleep', label: 'Sono de Qualidade (7h+)' },
    { key: 'mobility', label: 'Alongamento / Mobilidade' },
    { key: 'protein', label: 'Meta de Proteína Batida' }
  ];

  const METRIC_OPTIONS = [
    { key: 'weight', label: 'Peso (kg)', unit: 'kg', color: '#10b981' },
    { key: 'bodyFat', label: '% Gordura (BF)', unit: '%', color: '#f59e0b' },
    { key: 'bmr', label: 'Gasto Basal (TMB)', unit: 'kcal', color: '#6366f1' },
    { key: 'leanMass', label: 'Massa Magra', unit: 'kg', color: '#059669' },
    { key: 'imc', label: 'IMC', unit: 'kg/m²', color: '#8b5cf6' },
    { key: 'waist', label: 'Cintura', unit: 'cm', color: '#ec4899' },
    { key: 'abdomen', label: 'Abdômen', unit: 'cm', color: '#f43f5e' },
    { key: 'chest', label: 'Tórax', unit: 'cm', color: '#0ea5e9' },
    { key: 'shoulders', label: 'Ombros', unit: 'cm', color: '#3b82f6' },
    { key: 'armRight', label: 'Braço Direito', unit: 'cm', color: '#14b8a6' },
    { key: 'thighRight', label: 'Coxa Direita', unit: 'cm', color: '#eab308' },
    { key: 'calf', label: 'Panturrilha', unit: 'cm', color: '#64748b' }
  ];

  // ==========================================================================
  // CÁLCULOS DERIVADOS & MEMOS
  // ==========================================================================
  const allFoods = useMemo(() => [...DEFAULT_FOODS, ...customFoods], [customFoods]);

  const latestRecordedWeight = useMemo(() => {
    const withWeight = bodyLogs.find((b) => b.weight !== null && b.weight !== undefined && Number(b.weight) > 0);
    return withWeight ? Number(withWeight.weight) : null;
  }, [bodyLogs]);

  const idealWaterMl = useMemo(() => {
    if (latestRecordedWeight) {
      return Math.round(latestRecordedWeight * 35);
    }
    return 2500;
  }, [latestRecordedWeight]);

  // Treino do Dia Automático
  const todayRoutine = useMemo(() => {
    const todayKey = String(new Date().getDay());
    const mappedId = weeklyDayMapping[todayKey];
    if (mappedId === 'REST') {
      return { isRest: true, name: 'Dia de Descanso' };
    }
    if (mappedId) {
      const found = routines.find((r) => r.id === mappedId);
      if (found) return found;
    }
    if (routines.length === 0) return null;
    if (workouts.length === 0) return routines[0];
    const lastWorkoutTitle = (workouts[0]?.title || '').toLowerCase();
    const lastIdx = routines.findIndex(
      (r) =>
        lastWorkoutTitle.includes((r.name || '').toLowerCase()) ||
        lastWorkoutTitle.includes((r.splitTag || '').toLowerCase())
    );
    if (lastIdx === -1) return routines[0];
    return routines[(lastIdx + 1) % routines.length];
  }, [weeklyDayMapping, routines, workouts]);

  // Ofensiva (Streak de dias seguidos ativos)
  const streakStats = useMemo(() => {
    const activeDatesSet = new Set();
    workouts.forEach((w) => w.date && activeDatesSet.add(w.date));
    meals.forEach((m) => m.date && activeDatesSet.add(m.date));
    Object.entries(habitsByDate).forEach(([dt, obj]) => {
      if (obj && Object.values(obj).some(Boolean)) activeDatesSet.add(dt);
    });

    const today = getTodayISO();
    let currentStreak = 0;
    let cursor = activeDatesSet.has(today) ? today : addDaysISO(today, -1);
    while (activeDatesSet.has(cursor)) {
      currentStreak += 1;
      cursor = addDaysISO(cursor, -1);
    }

    const sortedDates = Array.from(activeDatesSet).sort();
    let bestStreak = currentStreak;
    let run = 0;
    let prevDate = null;
    sortedDates.forEach((dt) => {
      if (prevDate && addDaysISO(prevDate, 1) === dt) {
        run += 1;
      } else {
        run = 1;
      }
      if (run > bestStreak) bestStreak = run;
      prevDate = dt;
    });

    return { currentStreak, bestStreak };
  }, [workouts, meals, habitsByDate]);

  // Ciclo de 60 dias da ficha atual
  const cycleStatus = useMemo(() => {
    const start = new Date(`${cycleStartDate}T00:00:00`);
    const now = new Date(`${getTodayISO()}T00:00:00`);
    const diffDays = Math.max(1, Math.floor((now - start) / (1000 * 60 * 60 * 24)) + 1);
    return {
      daysElapsed: diffDays,
      remaining: Math.max(0, 60 - diffDays),
      isWarning: diffDays >= 50 && diffDays < 60,
      isExpired: diffDays >= 60
    };
  }, [cycleStartDate]);

  // Resumo Total do Dia
  const totalDaySummary = useMemo(() => {
    const dayWorkouts = workouts.filter((w) => w.date === totalDayDateISO);
    const dayMeals = meals.filter((m) => m.date === totalDayDateISO);
    const caloriesIn = Math.round(dayMeals.reduce((acc, m) => acc + (Number(m.kcal) || 0), 0));
    const proteinTotal = +dayMeals.reduce((acc, m) => acc + (Number(m.prot) || 0), 0).toFixed(1);
    const caloriesBurned = Math.round(
      dayWorkouts.reduce(
        (acc, w) => acc + (Number(w.cardio?.calories) || 0) + (Number(w.groupClass?.calories) || 0),
        0
      )
    );
    return {
      workouts: dayWorkouts,
      meals: dayMeals,
      caloriesIn,
      proteinTotal,
      caloriesBurned,
      calorieBalance: caloriesIn - caloriesBurned
    };
  }, [workouts, meals, totalDayDateISO]);

  // Visão Diária de Treinos
  const dailyViewData = useMemo(() => {
    return {
      workouts: workouts.filter((w) => w.date === dailyDateISO)
    };
  }, [workouts, dailyDateISO]);

  // Visão Semanal de Treinos
  const weeklyViewData = useMemo(() => {
    const now = new Date(`${dailyDateISO}T00:00:00`);
    const dayOfWeek = now.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const mondayISO = addDaysISO(dailyDateISO, diffToMonday);
    const labels = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
    const days = labels.map((label, idx) => {
      const iso = addDaysISO(mondayISO, idx);
      const dayWorkouts = workouts.filter((w) => w.date === iso);
      return {
        iso,
        label,
        dayNum: iso.slice(8, 10),
        workouts: dayWorkouts,
        trained: dayWorkouts.length > 0
      };
    });

    const weekWorkouts = days.flatMap((d) => d.workouts);
    const totalTonnage = Math.round(weekWorkouts.reduce((acc, w) => acc + (Number(w.totalTonnage) || 0), 0));
    const totalActiveMinutes = Math.round(
      weekWorkouts.reduce(
        (acc, w) =>
          acc +
          (Number(w.martial?.duration) || 0) +
          (Number(w.cardio?.duration) || 0) +
          (Number(w.groupClass?.duration) || 0),
        0
      )
    );

    return {
      days,
      totalSessions: weekWorkouts.length,
      activeDays: days.filter((d) => d.trained).length,
      totalTonnage,
      totalActiveMinutes
    };
  }, [workouts, dailyDateISO]);

  // Visão Mensal de Treinos
  const monthlyViewData = useMemo(() => {
    const monthWorkouts = workouts.filter((w) => (w.date || '').startsWith(selectedMonthISO));
    const tonnage = Math.round(monthWorkouts.reduce((acc, w) => acc + (Number(w.totalTonnage) || 0), 0));
    const martialSessions = monthWorkouts.filter((w) => Boolean(w.martial)).length;
    const cardioKm = +monthWorkouts.reduce((acc, w) => acc + (Number(w.cardio?.distance) || 0), 0).toFixed(1);

    const [y, m] = selectedMonthISO.split('-').map(Number);
    const daysInMonth = new Date(y, m, 0).getDate();
    const calendarDays = Array.from({ length: daysInMonth }, (_, idx) => {
      const day = idx + 1;
      const iso = `${selectedMonthISO}-${String(day).padStart(2, '0')}`;
      const dayWs = monthWorkouts.filter((w) => w.date === iso);
      return {
        day,
        iso,
        hasStrength: dayWs.some((w) => w.exercises?.length > 0),
        hasMartial: dayWs.some((w) => Boolean(w.martial)),
        hasCardio: dayWs.some((w) => Boolean(w.cardio) || Boolean(w.groupClass))
      };
    });

    return {
      totalSessions: monthWorkouts.length,
      tonnage,
      martialSessions,
      cardioKm,
      calendarDays
    };
  }, [workouts, selectedMonthISO]);

  // Resumo Diário de Nutrição
  const dailyNutritionSummary = useMemo(() => {
    const dayMeals = meals.filter((m) => m.date === nutritionDate);
    const totals = dayMeals.reduce(
      (acc, m) => ({
        kcal: acc.kcal + (Number(m.kcal) || 0),
        prot: +(acc.prot + (Number(m.prot) || 0)).toFixed(1),
        carb: +(acc.carb + (Number(m.carb) || 0)).toFixed(1),
        fat: +(acc.fat + (Number(m.fat) || 0)).toFixed(1)
      }),
      { kcal: 0, prot: 0, carb: 0, fat: 0 }
    );

    const grouped = MEAL_CATEGORIES.map((category) => {
      const items = dayMeals.filter((m) => m.mealName === category);
      return {
        category,
        items,
        subtotalKcal: Math.round(items.reduce((acc, i) => acc + (Number(i.kcal) || 0), 0))
      };
    }).filter((g) => g.items.length > 0);

    return { totals, grouped };
  }, [meals, nutritionDate]);

  const currentMealPreview = useMemo(() => {
    const food = allFoods.find((f) => f.id === mealForm.foodId) || allFoods[0];
    const factor = (Number(mealForm.grams) || 0) / 100;
    return {
      food,
      kcal: Math.round((Number(food.kcal) || 0) * factor),
      prot: +((Number(food.prot) || 0) * factor).toFixed(1),
      carb: +((Number(food.carb) || 0) * factor).toFixed(1),
      fat: +((Number(food.fat) || 0) * factor).toFixed(1)
    };
  }, [allFoods, mealForm]);

  // Cálculos Antropométricos
  const computedBodyMetrics = useMemo(() => {
    const w = Number(bodyForm.weight);
    const hCm = Number(bodyForm.height);
    const bf = Number(bodyForm.bodyFat);
    const age = Number(bodyForm.age) || 28;
    const imc = w > 0 && hCm > 0 ? +(w / Math.pow(hCm / 100, 2)).toFixed(1) : null;
    const leanMass = w > 0 && bf > 0 ? +(w * (1 - bf / 100)).toFixed(1) : null;
    let autoBmr = null;
    if (leanMass) {
      autoBmr = Math.round(370 + 21.6 * leanMass);
    } else if (w > 0 && hCm > 0) {
      autoBmr = Math.round(10 * w + 6.25 * hCm - 5 * age + (bodyForm.sex === 'F' ? -161 : 5));
    }
    return { imc, leanMass, autoBmr };
  }, [bodyForm]);

  // Evolução Filtrada & Comparação
  const filteredEvolutionLogs = useMemo(() => {
    return [...bodyLogs]
      .filter((b) => (!analyticsStartDate || b.date >= analyticsStartDate) && (!analyticsEndDate || b.date <= analyticsEndDate))
      .sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  }, [bodyLogs, analyticsStartDate, analyticsEndDate]);

  useEffect(() => {
    if (bodyLogs.length >= 2) {
      if (!compareDateB) setCompareDateB(bodyLogs[0].id);
      if (!compareDateA) setCompareDateA(bodyLogs[1].id);
    } else if (bodyLogs.length === 1) {
      if (!compareDateA) setCompareDateA(bodyLogs[0].id);
      if (!compareDateB) setCompareDateB(bodyLogs[0].id);
    }
  }, [bodyLogs, compareDateA, compareDateB]);

  const compareLogA = useMemo(() => bodyLogs.find((b) => b.id === compareDateA) || null, [bodyLogs, compareDateA]);
  const compareLogB = useMemo(() => bodyLogs.find((b) => b.id === compareDateB) || null, [bodyLogs, compareDateB]);

  // ==========================================================================
  // HANDLERS DE TREINO, FICHAS, NUTRIÇÃO, HIDRATAÇÃO & CORPO
  // ==========================================================================
  const formatCardioExtras = (cardio) => {
    if (!cardio) return '';
    const parts = [];
    if (cardio.incline) parts.push(`Incl. ${cardio.incline}%`);
    if (cardio.speed) parts.push(`${cardio.speed} km/h`);
    if (cardio.resistance) parts.push(`Resist. ${cardio.resistance}`);
    if (cardio.rpm) parts.push(`${cardio.rpm} RPM`);
    if (cardio.level) parts.push(`Nível ${cardio.level}`);
    if (cardio.steps) parts.push(`${cardio.steps} degraus`);
    return parts.length > 0 ? ` (${parts.join(' • ')})` : '';
  };

  const getPreviousExercisePerformance = (exerciseName) => {
    const clean = (exerciseName || '').trim().toLowerCase();
    if (clean.length < 3) return null;
    let lastMatch = null;
    let bestWeight = 0;

    workouts.forEach((w) => {
      if (editingWorkoutId && w.id === editingWorkoutId) return;
      (w.exercises || []).forEach((ex) => {
        if ((ex.name || '').trim().toLowerCase() === clean) {
          if (!lastMatch) {
            lastMatch = { date: w.date, sets: ex.sets || [] };
          }
          (ex.sets || []).forEach((s) => {
            const wt = Number(s.weight) || 0;
            if (wt > bestWeight) bestWeight = wt;
          });
        }
      });
    });

    if (!lastMatch) return null;
    return { ...lastMatch, bestWeight };
  };

  const addExerciseToForm = () => {
    setWorkoutForm((prev) => ({
      ...prev,
      exercises: [
        ...prev.exercises,
        {
          id: `ex-${Date.now()}`,
          name: '',
          sets: [{ reps: 10, weight: 20, rpe: 8 }]
        }
      ]
    }));
  };

  const removeExerciseFromForm = (exId) => {
    setWorkoutForm((prev) => ({
      ...prev,
      exercises: prev.exercises.filter((e) => e.id !== exId)
    }));
  };

  const updateExerciseName = (exId, name) => {
    setWorkoutForm((prev) => ({
      ...prev,
      exercises: prev.exercises.map((e) => (e.id === exId ? { ...e, name } : e))
    }));
  };

  const addSetToExercise = (exId) => {
    setWorkoutForm((prev) => ({
      ...prev,
      exercises: prev.exercises.map((e) => {
        if (e.id !== exId) return e;
        const lastSet = e.sets[e.sets.length - 1] || { reps: 10, weight: 20, rpe: 8 };
        return { ...e, sets: [...e.sets, { ...lastSet }] };
      })
    }));
  };

  const removeSetFromExercise = (exId, setIndex) => {
    setWorkoutForm((prev) => ({
      ...prev,
      exercises: prev.exercises.map((e) =>
        e.id === exId ? { ...e, sets: e.sets.filter((_, idx) => idx !== setIndex) } : e
      )
    }));
  };

  const updateSetField = (exId, setIndex, field, value) => {
    setWorkoutForm((prev) => ({
      ...prev,
      exercises: prev.exercises.map((e) => {
        if (e.id !== exId) return e;
        const updatedSets = e.sets.map((s, idx) =>
          idx === setIndex ? { ...s, [field]: Number(value) || 0 } : s
        );
        return { ...e, sets: updatedSets };
      })
    }));
  };

  const handleSaveWorkout = async (e) => {
    e.preventDefault();
    if (!user) return;
    try {
      const validExercises = workoutForm.includeStrength
        ? workoutForm.exercises.filter((ex) => ex.name.trim() !== '')
        : [];
      const totalTonnage = validExercises.reduce(
        (sum, ex) =>
          sum +
          (ex.sets || []).reduce(
            (sSum, s) => sSum + (Number(s.reps) || 0) * (Number(s.weight) || 0),
            0
          ),
        0
      );

      const payload = {
        date: workoutForm.date,
        title: workoutForm.title.trim() || 'Treino do Dia',
        exercises: validExercises,
        totalTonnage: Math.round(totalTonnage),
        martial: workoutForm.includeMartial
          ? {
              ...workoutForm.martial,
              duration: Number(workoutForm.martial.duration) || 0,
              rpe: Number(workoutForm.martial.rpe) || 8,
              internalLoad:
                (Number(workoutForm.martial.duration) || 0) * (Number(workoutForm.martial.rpe) || 8)
            }
          : null,
        cardio: workoutForm.includeCardio
          ? {
              ...workoutForm.cardio,
              duration: Number(workoutForm.cardio.duration) || 0,
              distance: Number(workoutForm.cardio.distance) || 0,
              calories: Number(workoutForm.cardio.calories) || 0
            }
          : null,
        groupClass: workoutForm.includeGroupClass
          ? {
              ...workoutForm.groupClass,
              displayModality:
                workoutForm.groupClass.modality === 'Outra Modalidade' && workoutForm.groupClass.customName.trim()
                  ? workoutForm.groupClass.customName.trim()
                  : workoutForm.groupClass.modality,
              duration: Number(workoutForm.groupClass.duration) || 0,
              rpe: Number(workoutForm.groupClass.rpe) || 8,
              calories: Number(workoutForm.groupClass.calories) || 0
            }
          : null,
        updatedAt: Date.now()
      };

      const workoutsCol = collection(db, 'artifacts', appId, 'users', user.uid, 'workouts');
      if (editingWorkoutId) {
        await updateDoc(doc(workoutsCol, editingWorkoutId), payload);
        showToast('Treino atualizado com sucesso!');
      } else {
        await addDoc(workoutsCol, { ...payload, createdAt: Date.now() });
        showToast('Treino registrado com sucesso!');
      }
      setEditingWorkoutId(null);
      setDailyDateISO(workoutForm.date);
      setTrainingSubTab('daily');
    } catch (err) {
      showToast('Erro ao salvar treino.', 'error');
    }
  };

  const startEditingWorkout = (w) => {
    setEditingWorkoutId(w.id);
    setWorkoutForm({
      date: w.date || getTodayISO(),
      title: w.title || '',
      includeStrength: (w.exercises || []).length > 0,
      exercises:
        (w.exercises || []).length > 0
          ? w.exercises
          : [{ id: 'ex-1', name: '', sets: [{ reps: 10, weight: 20, rpe: 8 }] }],
      includeMartial: Boolean(w.martial),
      martial: w.martial || { modality: 'Jiu-Jitsu', duration: 60, rpe: 8, notes: '' },
      includeCardio: Boolean(w.cardio),
      cardio: {
        modality: 'Esteira',
        duration: 30,
        distance: 4.5,
        calories: 320,
        incline: '',
        speed: '',
        resistance: '',
        rpm: '',
        level: '',
        steps: '',
        ...(w.cardio || {})
      },
      includeGroupClass: Boolean(w.groupClass),
      groupClass: w.groupClass || { modality: 'FitDance', customName: '', duration: 50, rpe: 8, calories: 400 }
    });
    setActiveTab('training');
    setTrainingSubTab('log');
  };

  const handleDeleteWorkout = async (workoutId) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'workouts', workoutId));
      showToast('Treino removido.');
    } catch (err) {
      showToast('Erro ao excluir treino.', 'error');
    }
  };

  const loadRoutineIntoWorkoutForm = (routine) => {
    setEditingWorkoutId(null);
    setWorkoutForm({
      date: getTodayISO(),
      title: routine.name,
      includeStrength: true,
      exercises: (routine.exercises || []).map((ex, i) => ({
        id: `ex-${Date.now()}-${i}`,
        name: ex.name,
        sets: Array.from({ length: Number(ex.defaultSets) || 3 }, () => ({
          reps: Number(ex.defaultReps) || 10,
          weight: Number(ex.defaultWeight) || 0,
          rpe: 8
        }))
      })),
      includeMartial: false,
      martial: { modality: 'Jiu-Jitsu', duration: 60, rpe: 8, notes: '' },
      includeCardio: false,
      cardio: {
        modality: 'Esteira',
        duration: 30,
        distance: 4.5,
        calories: 320,
        incline: '',
        speed: '',
        resistance: '',
        rpm: '',
        level: '',
        steps: ''
      },
      includeGroupClass: false,
      groupClass: { modality: 'FitDance', customName: '', duration: 50, rpe: 8, calories: 400 }
    });
    setActiveTab('training');
    setTrainingSubTab('log');
  };

  // Handlers de Divisão e Fichas
  const handleSelectSplitType = async (splitKey) => {
    setSelectedSplitType(splitKey);
    if (!user) return;
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'trainingSchedule'),
        { splitType: splitKey },
        { merge: true }
      );
      showToast(`Divisão ${splitKey} selecionada!`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveWeeklyMapping = async (dayKey, routineId) => {
    const updated = { ...weeklyDayMapping, [dayKey]: routineId };
    setWeeklyDayMapping(updated);
    if (!user) return;
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'trainingSchedule'),
        { weeklyDays: updated },
        { merge: true }
      );
      showToast('Cronograma semanal atualizado!');
    } catch (err) {
      console.error(err);
    }
  };

  const handleRenewCycle = async () => {
    const today = getTodayISO();
    setCycleStartDate(today);
    if (!user) return;
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'trainingSchedule'),
        { cycleStartDate: today },
        { merge: true }
      );
      showToast('Ciclo renovado para o Dia 1 de 60!');
    } catch (err) {
      console.error(err);
    }
  };

  const openNewRoutineEditor = (slotTag = 'Treino A') => {
    setEditingRoutineId(null);
    setRoutineForm({
      name: `${slotTag} - `,
      splitTag: slotTag,
      exercises: [{ id: `rex-${Date.now()}`, name: '', defaultSets: 3, defaultReps: 10, defaultWeight: 20 }]
    });
    setShowRoutineEditor(true);
  };

  const openEditRoutineEditor = (routine) => {
    setEditingRoutineId(routine.id);
    setRoutineForm({
      name: routine.name,
      splitTag: routine.splitTag || 'Treino A',
      exercises:
        (routine.exercises || []).length > 0
          ? routine.exercises
          : [{ id: `rex-${Date.now()}`, name: '', defaultSets: 3, defaultReps: 10, defaultWeight: 20 }]
    });
    setShowRoutineEditor(true);
  };

  const addExerciseToRoutineForm = () => {
    setRoutineForm((prev) => ({
      ...prev,
      exercises: [
        ...prev.exercises,
        { id: `rex-${Date.now()}`, name: '', defaultSets: 3, defaultReps: 10, defaultWeight: 20 }
      ]
    }));
  };

  const removeRoutineExercise = (id) => {
    setRoutineForm((prev) => ({
      ...prev,
      exercises: prev.exercises.filter((ex) => ex.id !== id)
    }));
  };

  const updateRoutineExercise = (id, field, value) => {
    setRoutineForm((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex) =>
        ex.id === id ? { ...ex, [field]: field === 'name' ? value : Number(value) || 0 } : ex
      )
    }));
  };

  const handleSaveRoutine = async (e) => {
    e.preventDefault();
    if (!user) return;
    try {
      const cleanExercises = routineForm.exercises.filter((ex) => ex.name.trim() !== '');
      const payload = {
        name: routineForm.name.trim(),
        splitTag: routineForm.splitTag,
        exercises: cleanExercises,
        updatedAt: Date.now()
      };
      const routinesCol = collection(db, 'artifacts', appId, 'users', user.uid, 'routines');
      if (editingRoutineId) {
        await updateDoc(doc(routinesCol, editingRoutineId), payload);
        showToast('Ficha atualizada!');
      } else {
        await addDoc(routinesCol, { ...payload, createdAt: Date.now() });
        showToast('Ficha criada com sucesso!');
      }
      setShowRoutineEditor(false);
      setEditingRoutineId(null);
    } catch (err) {
      showToast('Erro ao salvar ficha.', 'error');
    }
  };

  const duplicateRoutine = async (routine) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'routines'), {
        name: `${routine.name} (Cópia)`,
        splitTag: routine.splitTag || 'Treino A',
        exercises: routine.exercises || [],
        createdAt: Date.now()
      });
      showToast('Ficha duplicada!');
    } catch (err) {
      showToast('Erro ao duplicar ficha.', 'error');
    }
  };

  const handleDeleteRoutine = async (routineId) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'routines', routineId));
      showToast('Ficha excluída.');
    } catch (err) {
      showToast('Erro ao excluir ficha.', 'error');
    }
  };

  // Handlers de Hidratação, Hábitos & Alimentação
  const handleAddWater = async (dateISO, deltaMl) => {
    if (!user) return;
    const current = Number(hydrationByDate[dateISO]) || 0;
    const nextVal = Math.max(0, current + deltaMl);
    const updated = { ...hydrationByDate, [dateISO]: nextVal };
    setHydrationByDate(updated);
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'hydration'),
        { logs: updated },
        { merge: true }
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleHabit = async (dateISO, habitKey) => {
    if (!user) return;
    const dayObj = habitsByDate[dateISO] || {};
    const updatedDay = { ...dayObj, [habitKey]: !dayObj[habitKey] };
    const updated = { ...habitsByDate, [dateISO]: updatedDay };
    setHabitsByDate(updated);
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'dailyHabits'),
        { logs: updated },
        { merge: true }
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveNutritionGoals = async (newKcal, newProt) => {
    setCalorieGoal(newKcal);
    setProteinGoal(newProt);
    if (!user) return;
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'nutritionGoals'),
        { calorieGoal: newKcal, proteinGoal: newProt },
        { merge: true }
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddMeal = async (e) => {
    e.preventDefault();
    if (!user) return;
    try {
      await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'meals'), {
        date: nutritionDate,
        mealName: mealForm.mealName,
        foodName: currentMealPreview.food.name,
        grams: Number(mealForm.grams) || 100,
        unit: currentMealPreview.food.unit || 'g',
        kcal: currentMealPreview.kcal,
        prot: currentMealPreview.prot,
        carb: currentMealPreview.carb,
        fat: currentMealPreview.fat,
        createdAt: Date.now()
      });
      showToast('Alimento adicionado à refeição!');
    } catch (err) {
      showToast('Erro ao adicionar alimento.', 'error');
    }
  };

  const handleDeleteMeal = async (mealId) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'meals', mealId));
      showToast('Item removido.');
    } catch (err) {
      showToast('Erro ao remover item.', 'error');
    }
  };

  const handleAddCustomFood = async () => {
    if (!user || !customFoodForm.name.trim()) return;
    try {
      const ref = await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'customFoods'), {
        name: customFoodForm.name.trim(),
        kcal: Number(customFoodForm.kcal) || 0,
        prot: Number(customFoodForm.prot) || 0,
        carb: Number(customFoodForm.carb) || 0,
        fat: Number(customFoodForm.fat) || 0,
        unit: customFoodForm.unit || 'g'
      });
      setMealForm((prev) => ({ ...prev, foodId: ref.id }));
      setCustomFoodForm({ name: '', kcal: '', prot: '', carb: '', fat: '', unit: 'g' });
      setShowCustomFoodForm(false);
      showToast('Alimento personalizado cadastrado!');
    } catch (err) {
      showToast('Erro ao cadastrar alimento.', 'error');
    }
  };

  // Handlers de Fotos, Antropometria & Exportação PDF
  const handlePhotoUpload = async (e, target = 'body') => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const base64 = await compressImageToBase64(file);
      if (target === 'profile') {
        setProfileForm((prev) => ({ ...prev, avatarBase64: base64 }));
      } else {
        setBodyForm((prev) => ({ ...prev, photoBase64: base64 }));
      }
      showToast('Foto carregada e otimizada!');
    } catch (err) {
      showToast('Erro ao processar imagem.', 'error');
    }
  };

  const handleSaveBodyLog = async (e) => {
    e.preventDefault();
    if (!user) return;
    setSavingBody(true);
    try {
      const payload = {
        date: bodyForm.date,
        weight: bodyForm.weight ? Number(bodyForm.weight) : null,
        height: bodyForm.height ? Number(bodyForm.height) : null,
        bodyFat: bodyForm.bodyFat ? Number(bodyForm.bodyFat) : null,
        imc: computedBodyMetrics.imc,
        leanMass: computedBodyMetrics.leanMass,
        bmr: bodyForm.bmr ? Number(bodyForm.bmr) : computedBodyMetrics.autoBmr,
        neck: bodyForm.neck ? Number(bodyForm.neck) : null,
        shoulders: bodyForm.shoulders ? Number(bodyForm.shoulders) : null,
        chest: bodyForm.chest ? Number(bodyForm.chest) : null,
        waist: bodyForm.waist ? Number(bodyForm.waist) : null,
        abdomen: bodyForm.abdomen ? Number(bodyForm.abdomen) : null,
        hips: bodyForm.hips ? Number(bodyForm.hips) : null,
        armRight: bodyForm.armRight ? Number(bodyForm.armRight) : null,
        armLeft: bodyForm.armLeft ? Number(bodyForm.armLeft) : null,
        forearm: bodyForm.forearm ? Number(bodyForm.forearm) : null,
        thighRight: bodyForm.thighRight ? Number(bodyForm.thighRight) : null,
        thighLeft: bodyForm.thighLeft ? Number(bodyForm.thighLeft) : null,
        calf: bodyForm.calf ? Number(bodyForm.calf) : null,
        photoBase64: bodyForm.photoBase64 || '',
        notes: bodyForm.notes || '',
        createdAt: Date.now()
      };
      await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'bodyLogs'), payload);
      setBodyForm((prev) => ({ ...prev, photoBase64: '', notes: '' }));
      showToast('Avaliação física e foto salvas com sucesso!');
    } catch (err) {
      showToast('Erro ao salvar avaliação.', 'error');
    } finally {
      setSavingBody(false);
    }
  };

  const handleDeleteBodyLog = async (logId) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'bodyLogs', logId));
      showToast('Registro excluído.');
    } catch (err) {
      showToast('Erro ao excluir registro.', 'error');
    }
  };

  const exportEvolutionPDF = () => {
    const printWin = window.open('', '_blank', 'width=900,height=700');
    if (!printWin) {
      showToast('Permita pop-ups para gerar o relatório PDF.', 'error');
      return;
    }
    const rowsHtml = filteredEvolutionLogs
      .map(
        (b) => `
        <tr>
          <td>${formatDateBR(b.date)}</td>
          <td>${b.weight ?? '--'} kg</td>
          <td>${b.bodyFat ?? '--'} %</td>
          <td>${b.leanMass ?? '--'} kg</td>
          <td>${b.bmr ?? '--'} kcal</td>
          <td>${b.waist ?? '--'} cm</td>
          <td>${b.armRight ?? '--'} cm</td>
        </tr>`
      )
      .join('');

    printWin.document.write(`
      <html>
        <head>
          <title>Relatório de Evolução • Ritmo</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 32px; color: #0f172a; }
            h1 { color: #4f46e5; margin-bottom: 4px; }
            p.sub { color: #64748b; font-size: 13px; margin-bottom: 24px; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
            th, td { border: 1px solid #cbd5e1; padding: 10px; text-align: left; }
            th { background: #f1f5f9; }
          </style>
        </head>
        <body>
          <h1>Ritmo • Relatório de Evolução Física</h1>
          <p class="sub">Atleta: <strong>${displayName}</strong> • Período: ${formatDateBR(analyticsStartDate)} até ${formatDateBR(analyticsEndDate)} • Meta Hídrica: ${(idealWaterMl / 1000).toFixed(2)}L/dia</p>
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Peso</th>
                <th>BF %</th>
                <th>Massa Magra</th>
                <th>Gasto Basal</th>
                <th>Cintura</th>
                <th>Braço Dir.</th>
              </tr>
            </thead>
            <tbody>${rowsHtml || '<tr><td colspan="7">Nenhum registro no período.</td></tr>'}</tbody>
          </table>
          <script>window.onload = function() { window.print(); };</script>
        </body>
      </html>
    `);
    printWin.document.close();
  };

  // ==========================================================================
  // HANDLERS DE CONTA MULTI-USUÁRIO, NOME ÚNICO, AMIGOS E CHAT
  // ==========================================================================
  const normalizeUsername = (raw) =>
    (raw || '')
      .trim()
      .toLowerCase()
      .replace(/^@+/, '')
      .replace(/[^a-z0-9._]/g, '');

  const claimUniqueUsername = async (uid, rawUsername, displayNameVal, avatarVal = '') => {
    const clean = normalizeUsername(rawUsername);
    if (clean.length < 3) {
      throw new Error('O nome de usuário deve ter pelo menos 3 caracteres (letras, números, . ou _).');
    }
    const usernameDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'usernames', clean);
    const existingSnap = await getDoc(usernameDocRef);
    if (existingSnap.exists() && existingSnap.data().uid !== uid) {
      throw new Error(`O nome "@${clean}" já está em uso por outra pessoa. Escolha outro.`);
    }

    // Se o usuário já tinha um nome único anterior diferente, libera o antigo
    if (userProfile.username && userProfile.username !== clean) {
      try {
        const oldRef = doc(db, 'artifacts', appId, 'public', 'data', 'usernames', userProfile.username);
        const oldSnap = await getDoc(oldRef);
        if (oldSnap.exists() && oldSnap.data().uid === uid) {
          await deleteDoc(oldRef);
        }
      } catch (e) {
        console.error(e);
      }
    }

    await setDoc(usernameDocRef, {
      uid,
      username: clean,
      displayName: displayNameVal || clean,
      avatarBase64: avatarVal || '',
      updatedAt: Date.now()
    });
    return clean;
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      if (authMode === 'register') {
        const cleanUser = normalizeUsername(authForm.username);
        if (cleanUser.length < 3) {
          throw new Error('Escolha um nome de usuário único com pelo menos 3 caracteres.');
        }
        const checkRef = doc(db, 'artifacts', appId, 'public', 'data', 'usernames', cleanUser);
        const checkSnap = await getDoc(checkRef);
        if (checkSnap.exists()) {
          throw new Error(`O nome "@${cleanUser}" já está sendo utilizado por outro usuário.`);
        }

        const cred = await createUserWithEmailAndPassword(auth, authForm.email, authForm.password);
        const finalName = authForm.name.trim() || cleanUser;
        await updateProfile(cred.user, { displayName: finalName });
        await claimUniqueUsername(cred.user.uid, cleanUser, finalName, '');

        const profileDocRef = doc(db, 'artifacts', appId, 'users', cred.user.uid, 'settings', 'profile');
        await setDoc(
          profileDocRef,
          { displayName: finalName, username: cleanUser },
          { merge: true }
        );

        // Verifica se é o primeiro usuário (Dono/Admin) ou se foi pré-aprovado
        const adminConfigRef = doc(db, 'artifacts', appId, 'public', 'data', 'appSettings', 'accessControl');
        const adminSnap = await getDoc(adminConfigRef);
        const normalizedEmail = authForm.email.trim().toLowerCase();
        let initialStatus = 'pending';

        if (!adminSnap.exists() || !adminSnap.data().ownerUid) {
          await setDoc(
            adminConfigRef,
            { ownerUid: cred.user.uid, ownerEmail: normalizedEmail, createdAt: Date.now() },
            { merge: true }
          );
          initialStatus = 'approved';
        } else {
          const preDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'accessUsers', normalizedEmail);
          const preSnap = await getDoc(preDocRef);
          if (preSnap.exists() && preSnap.data().status === 'approved') {
            initialStatus = 'approved';
          }
        }

        await setDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'accessUsers', normalizedEmail),
          {
            uid: cred.user.uid,
            email: normalizedEmail,
            displayName: finalName,
            username: cleanUser,
            status: initialStatus,
            requestedAt: Date.now()
          },
          { merge: true }
        );

        showToast(
          initialStatus === 'approved'
            ? `Conta criada com sucesso! Bem-vindo, @${cleanUser}.`
            : `Cadastro enviado! Aguarde o administrador liberar seu acesso.`
        );
      } else {
        const cred = await signInWithEmailAndPassword(auth, authForm.email, authForm.password);
        const normalizedEmail = authForm.email.trim().toLowerCase();
        const userAccessRef = doc(db, 'artifacts', appId, 'public', 'data', 'accessUsers', normalizedEmail);
        const userAccessSnap = await getDoc(userAccessRef);
        if (!userAccessSnap.exists()) {
          await setDoc(
            userAccessRef,
            {
              uid: cred.user.uid,
              email: normalizedEmail,
              displayName: cred.user.displayName || normalizedEmail.split('@')[0],
              status: appOwnerUid === cred.user.uid ? 'approved' : 'pending',
              requestedAt: Date.now()
            },
            { merge: true }
          );
        }
        showToast('Login realizado com sucesso!');
      }
      setShowAuthModal(false);
      setAuthForm({ name: '', username: '', email: '', password: '' });
    } catch (err) {
      showToast(err.message || 'Erro ao autenticar. Verifique os dados.', 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);
      const googleUser = cred.user;
      const normalizedEmail = (googleUser.email || '').trim().toLowerCase();
      const finalName = googleUser.displayName || normalizedEmail.split('@')[0] || 'Atleta';

      const profileDocRef = doc(db, 'artifacts', appId, 'users', googleUser.uid, 'settings', 'profile');
      const existingProfileSnap = await getDoc(profileDocRef);
      const existingUsername = existingProfileSnap.exists() ? existingProfileSnap.data().username || '' : '';

      await setDoc(
        profileDocRef,
        {
          displayName: existingProfileSnap.exists() && existingProfileSnap.data().displayName
            ? existingProfileSnap.data().displayName
            : finalName,
          avatarBase64: existingProfileSnap.exists() && existingProfileSnap.data().avatarBase64
            ? existingProfileSnap.data().avatarBase64
            : googleUser.photoURL || ''
        },
        { merge: true }
      );

      // Verifica se é o primeiro usuário (Dono/Admin) ou se já está aprovado
      const adminConfigRef = doc(db, 'artifacts', appId, 'public', 'data', 'appSettings', 'accessControl');
      const adminSnap = await getDoc(adminConfigRef);
      let initialStatus = 'pending';

      if (!adminSnap.exists() || !adminSnap.data().ownerUid) {
        await setDoc(
          adminConfigRef,
          { ownerUid: googleUser.uid, ownerEmail: normalizedEmail, createdAt: Date.now() },
          { merge: true }
        );
        initialStatus = 'approved';
      } else if (adminSnap.data().ownerUid === googleUser.uid) {
        initialStatus = 'approved';
      } else {
        const preDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'accessUsers', normalizedEmail);
        const preSnap = await getDoc(preDocRef);
        if (preSnap.exists() && preSnap.data().status === 'approved') {
          initialStatus = 'approved';
        } else if (preSnap.exists() && preSnap.data().status === 'blocked') {
          initialStatus = 'blocked';
        }
      }

      if (normalizedEmail) {
        await setDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'accessUsers', normalizedEmail),
          {
            uid: googleUser.uid,
            email: normalizedEmail,
            displayName: finalName,
            username: existingUsername,
            status: initialStatus,
            requestedAt: Date.now()
          },
          { merge: true }
        );
      }

      setShowAuthModal(false);
      showToast(
        initialStatus === 'approved'
          ? `Conectado com Google! Bem-vindo, ${finalName}.`
          : 'Login com Google realizado! Aguarde a liberação do administrador.'
      );
    } catch (err) {
      showToast(err.message || 'Erro ao entrar com o Google.', 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      setSelectedChatFriend(null);
      await signOut(auth);
      setUser(null);
      setAuthMode('register');
      setShowAuthModal(true);
      showToast('Sessão encerrada! Escolha ou crie sua conta abaixo.');
    } catch (err) {
      console.error(err);
      setAuthMode('register');
      setShowAuthModal(true);
    }
  };

  const handleShareLink = () => {
    const url = window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      showToast('Link copiado! Envie aos amigos para cada um criar seu nome único.');
    } else {
      showToast('Copie o link da barra de endereços para compartilhar.');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!user) return;
    try {
      let claimedUsername = userProfile.username || '';
      if (profileForm.username.trim()) {
        claimedUsername = await claimUniqueUsername(
          user.uid,
          profileForm.username,
          profileForm.displayName.trim(),
          profileForm.avatarBase64
        );
      }
      const profileDocRef = doc(db, 'artifacts', appId, 'users', user.uid, 'settings', 'profile');
      await setDoc(
        profileDocRef,
        {
          displayName: profileForm.displayName.trim(),
          username: claimedUsername,
          avatarBase64: profileForm.avatarBase64
        },
        { merge: true }
      );
      setShowProfileModal(false);
      showToast('Perfil e nome único salvos com sucesso!');
    } catch (err) {
      showToast(err.message || 'Erro ao salvar perfil.', 'error');
    }
  };

  const handleAddFriendByUsername = async (e) => {
    e.preventDefault();
    if (!user) return;
    const cleanTarget = normalizeUsername(friendSearchInput);
    if (!cleanTarget) return;

    if (cleanTarget === userProfile.username) {
      showToast('Você não pode adicionar a si mesmo.', 'error');
      return;
    }

    if (friendsList.some((f) => f.username === cleanTarget)) {
      showToast(`@${cleanTarget} já está na sua lista de amigos.`);
      setFriendSearchInput('');
      return;
    }

    try {
      const targetDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'usernames', cleanTarget);
      const targetSnap = await getDoc(targetDocRef);
      if (!targetSnap.exists()) {
        showToast(`Nenhum usuário encontrado com o nome "@${cleanTarget}".`, 'error');
        return;
      }

      const targetData = targetSnap.data();
      const myFriendDoc = doc(db, 'artifacts', appId, 'users', user.uid, 'friends', targetData.uid);
      await setDoc(myFriendDoc, {
        uid: targetData.uid,
        username: targetData.username,
        displayName: targetData.displayName || targetData.username,
        avatarBase64: targetData.avatarBase64 || '',
        addedAt: Date.now()
      });

      // Também adiciona você na lista de contatos desse amigo se você já tiver um nome único
      if (userProfile.username) {
        try {
          const reverseFriendDoc = doc(db, 'artifacts', appId, 'users', targetData.uid, 'friends', user.uid);
          await setDoc(
            reverseFriendDoc,
            {
              uid: user.uid,
              username: userProfile.username,
              displayName: userProfile.displayName || userProfile.username,
              avatarBase64: userProfile.avatarBase64 || '',
              addedAt: Date.now()
            },
            { merge: true }
          );
        } catch (errReverse) {
          console.error(errReverse);
        }
      }

      setFriendSearchInput('');
      setSelectedChatFriend({
        uid: targetData.uid,
        username: targetData.username,
        displayName: targetData.displayName || targetData.username,
        avatarBase64: targetData.avatarBase64 || ''
      });
      showToast(`@${targetData.username} adicionado aos seus amigos!`);
    } catch (err) {
      showToast('Erro ao buscar ou adicionar amigo.', 'error');
    }
  };

  const handleRemoveFriend = async (friendUid) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'friends', friendUid));
      if (selectedChatFriend?.uid === friendUid) setSelectedChatFriend(null);
      showToast('Amigo removido da sua lista.');
    } catch (err) {
      showToast('Erro ao remover amigo.', 'error');
    }
  };

  const handleSendChatMessage = async (e, sharedCard = null) => {
    if (e) e.preventDefault();
    if (!user || !selectedChatFriend) return;
    const text = chatInput.trim();
    if (!text && !sharedCard) return;

    try {
      const threadId = [user.uid, selectedChatFriend.uid].sort().join('_');
      const msgsCol = collection(db, 'artifacts', appId, 'public', 'data', 'chats', threadId, 'messages');
      await addDoc(msgsCol, {
        senderUid: user.uid,
        senderName: userProfile.username ? `@${userProfile.username}` : displayName,
        text: text || (sharedCard ? `Compartilhou um treino: ${sharedCard.title}` : ''),
        sharedCard: sharedCard || null,
        createdAt: Date.now()
      });
      if (!sharedCard) setChatInput('');
      setShareWorkoutModalData(null);
      if (sharedCard) {
        showToast(`Treino compartilhado com @${selectedChatFriend.username}!`);
      }
    } catch (err) {
      showToast('Erro ao enviar mensagem.', 'error');
    }
  };

  // ==========================================================================
  // HANDLERS DO PAINEL DE CONTROLE DE ACESSO (ADMIN)
  // ==========================================================================
  const handleUpdateUserAccessStatus = async (emailKey, newStatus) => {
    if (!isOwnerAdmin) return;
    try {
      const targetRef = doc(db, 'artifacts', appId, 'public', 'data', 'accessUsers', emailKey);
      await updateDoc(targetRef, {
        status: newStatus,
        reviewedAt: Date.now()
      });
      showToast(
        newStatus === 'approved'
          ? `Acesso liberado para ${emailKey}!`
          : `Acesso bloqueado para ${emailKey}.`
      );
    } catch (err) {
      showToast('Erro ao atualizar permissão.', 'error');
    }
  };

  const handlePreApproveEmailSubmit = async (e) => {
    e.preventDefault();
    if (!isOwnerAdmin || !preApproveEmail.trim()) return;
    const cleanEmail = preApproveEmail.trim().toLowerCase();
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'accessUsers', cleanEmail),
        {
          email: cleanEmail,
          displayName: 'Pré-autorizado',
          status: 'approved',
          requestedAt: Date.now()
        },
        { merge: true }
      );
      setPreApproveEmail('');
      showToast(`E-mail ${cleanEmail} pré-autorizado!`);
    } catch (err) {
      showToast('Erro ao pré-autorizar e-mail.', 'error');
    }
  };

  const handleClaimAdminOwnership = async () => {
    if (!user || user.isAnonymous) return;
    try {
      const normalizedEmail = (user.email || '').toLowerCase();
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'appSettings', 'accessControl'),
        { ownerUid: user.uid, ownerEmail: normalizedEmail, createdAt: Date.now() },
        { merge: true }
      );
      if (normalizedEmail) {
        await setDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'accessUsers', normalizedEmail),
          {
            uid: user.uid,
            email: normalizedEmail,
            displayName,
            username: userProfile.username || '',
            status: 'approved',
            requestedAt: Date.now()
          },
          { merge: true }
        );
      }
      showToast('Você agora é o Administrador principal deste app!');
    } catch (err) {
      showToast('Erro ao ativar perfil administrador.', 'error');
    }
  };

  // ==========================================================================
  // TOKENS DE TEMA & NOME DE EXIBIÇÃO
  // ==========================================================================
  const theme = isDark
    ? {
        bg: 'bg-[#090d16] text-slate-100',
        sidebar: 'bg-[#0f1624]/95 backdrop-blur-xl border-slate-800/80',
        card: 'bg-[#111928]/90 border-slate-800/90 shadow-lg shadow-black/20',
        cardSubtle: 'bg-slate-800/60 border-slate-700/70',
        heading: 'text-white',
        muted: 'text-slate-400',
        input: 'bg-slate-950 border-slate-700 text-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20',
        btnSecondary: 'bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700/80',
        navInactive: 'text-slate-400 hover:bg-indigo-500/10 hover:text-indigo-300'
      }
    : {
        bg: 'bg-gradient-to-br from-indigo-50/60 via-slate-50 to-emerald-50/50 text-slate-800',
        sidebar: 'bg-white/95 backdrop-blur-xl border-indigo-100/80 shadow-sm',
        card: 'bg-white/95 border-indigo-100/80 shadow-md shadow-indigo-950/[0.03]',
        cardSubtle: 'bg-gradient-to-br from-slate-50 to-indigo-50/40 border-indigo-100/70',
        heading: 'text-slate-900',
        muted: 'text-slate-500',
        input: 'bg-white border-slate-300 text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20',
        btnSecondary: 'bg-white hover:bg-indigo-50/60 text-slate-700 border border-slate-200 shadow-xs',
        navInactive: 'text-slate-600 hover:bg-indigo-50/80 hover:text-indigo-700'
      };

  const displayName =
    userProfile.displayName || user?.displayName || (user?.isAnonymous ? 'Atleta Visitante' : user?.email?.split('@')[0] || 'Atleta');

  const isOwnerAdmin = Boolean(user && !user.isAnonymous && appOwnerUid === user.uid);

  const currentUserAccessRecord = useMemo(() => {
    if (!user || user.isAnonymous || !user.email) return null;
    const cleanEmail = user.email.toLowerCase();
    return accessControlList.find((item) => item.email === cleanEmail || item.uid === user.uid) || null;
  }, [user, accessControlList]);

  const isAccessBlockedOrPending =
    Boolean(user && !user.isAnonymous && appOwnerUid && !isOwnerAdmin && accessSettingsLoaded) &&
    currentUserAccessRecord?.status !== 'approved';

  const pendingRequestsCount = useMemo(
    () => accessControlList.filter((u) => u.status === 'pending').length,
    [accessControlList]
  );

  const canClaimAdmin = Boolean(user && !user.isAnonymous && !appOwnerUid && accessSettingsLoaded);

  const navItems = [
    { id: 'totalDay', label: 'Total do Dia', icon: CheckSquare },
    { id: 'training', label: 'Treino', icon: Dumbbell },
    { id: 'routines', label: 'Divisão & Fichas', icon: LayoutGrid },
    { id: 'nutrition', label: 'Alimentação', icon: Utensils },
    { id: 'evolution', label: 'Corpo & Fotos', icon: Camera },
    { id: 'progressAnalytics', label: 'Acompanhar Evolução', icon: TrendingUp },
    { id: 'friendsChat', label: 'Amigos & Chat', icon: MessageCircle },
    ...(isOwnerAdmin ? [{ id: 'accessControl', label: 'Controle de Acesso', icon: ShieldCheck }] : []),
    { id: 'manual', label: 'Manual de Uso', icon: BookOpen }
  ];

  if (!authReady) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${theme.bg}`}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-emerald-400 rounded-full animate-spin" />
          <p className="text-base font-extrabold bg-gradient-to-r from-indigo-600 to-emerald-500 bg-clip-text text-transparent">
            Carregando Ritmo...
          </p>
        </div>
      </div>
    );
  }

  // TELA DE BLOQUEIO / AGUARDANDO APROVAÇÃO DO ADMINISTRADOR
  if (isAccessBlockedOrPending) {
    const isRejected = currentUserAccessRecord?.status === 'blocked';
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${theme.bg}`}>
        <div className={`${theme.card} border rounded-3xl max-w-md w-full p-8 text-center space-y-5 shadow-2xl`}>
          <div
            className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center ${
              isRejected ? 'bg-rose-500/15 text-rose-600' : 'bg-amber-500/15 text-amber-500'
            }`}
          >
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className={`text-xl font-black ${theme.heading}`}>
              {isRejected ? 'Acesso Não Autorizado' : 'Aguardando Liberação do Dono'}
            </h2>
            <p className={`text-xs leading-relaxed ${theme.muted}`}>
              {isRejected
                ? `O administrador deste aplicativo não autorizou o acesso para o e-mail ${user.email}.`
                : `Seu cadastro (${user.email}) foi registrado! Como este é um aplicativo privado, o administrador precisa aprovar seu acesso antes de você entrar.`}
            </p>
          </div>
          <div className="pt-2 flex flex-col gap-2">
            <button
              onClick={handleLogout}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold"
            >
              Sair / Trocar de Conta
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col md:flex-row transition-colors duration-200 ${theme.bg}`}>
      {/* NOTIFICAÇÃO TOAST */}
      {toast && (
        <div
          className={`fixed bottom-20 md:bottom-6 right-4 z-50 px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-2.5 text-sm font-bold transition-all ${
            toast.type === 'error'
              ? 'bg-rose-600 text-white border-rose-500'
              : 'bg-gradient-to-r from-indigo-600 to-emerald-600 text-white border-indigo-400/40'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* BARRA LATERAL DESKTOP */}
      <aside className={`hidden md:flex md:w-72 md:flex-col md:fixed md:inset-y-0 border-r z-30 ${theme.sidebar}`}>
        <div className="p-6 flex items-center justify-between border-b border-inherit">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-emerald-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-black text-2xl sm:text-[28px] tracking-tight leading-none bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-500 bg-clip-text text-transparent">
                Ritmo
              </h1>
              <button
                type="button"
                onClick={() => setQuoteIndex((prev) => (prev + 1) % MOTIVATIONAL_QUOTES.length)}
                title="Clique para trocar a frase motivadora"
                className={`text-[11px] italic font-semibold text-left leading-snug mt-1 block hover:text-indigo-500 transition ${theme.muted}`}
              >
                "{MOTIVATIONAL_QUOTES[quoteIndex]}"
              </button>
            </div>
          </div>

          <button
            onClick={() => setIsDark(!isDark)}
            title="Alternar tema claro/escuro"
            className={`p-2 rounded-xl transition ${theme.btnSecondary}`}
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
          </button>
        </div>

        {/* Menu Principal */}
        <nav className="flex-1 px-4 py-5 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${
                  active
                    ? 'bg-gradient-to-r from-indigo-600 to-emerald-600 text-white shadow-md shadow-indigo-600/25'
                    : theme.navInactive
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </div>
                {item.id === 'accessControl' && pendingRequestsCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
                    {pendingRequestsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Cartão de Perfil & Conta Multiusuário */}
        <div className="p-4 border-t border-inherit space-y-3">
          <button
            onClick={() => {
              setProfileForm({
                displayName: userProfile.displayName || displayName,
                username: userProfile.username || '',
                avatarBase64: userProfile.avatarBase64 || ''
              });
              setShowProfileModal(true);
            }}
            className={`w-full flex items-center gap-3 p-2.5 rounded-2xl border text-left transition ${theme.cardSubtle} hover:border-indigo-500`}
          >
            {userProfile.avatarBase64 ? (
              <img
                src={userProfile.avatarBase64}
                alt="Perfil"
                className="w-10 h-10 rounded-full object-cover border-2 border-indigo-500"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-600 to-emerald-500 text-white font-extrabold flex items-center justify-center text-sm shadow-sm">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-extrabold truncate ${theme.heading}`}>{displayName}</p>
              <p className={`text-[11px] truncate ${theme.muted}`}>
                {userProfile.username ? `@${userProfile.username}` : 'Definir @nome único'}
              </p>
            </div>
            <Edit3 className={`w-4 h-4 shrink-0 ${theme.muted}`} />
          </button>

          {isOwnerAdmin && (
            <button
              type="button"
              onClick={() => setActiveTab('accessControl')}
              className="w-full py-2.5 px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-600 dark:text-amber-300 text-xs font-extrabold flex items-center justify-between transition"
            >
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                Painel Admin (Acessos)
              </span>
              {pendingRequestsCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black">
                  {pendingRequestsCount}
                </span>
              )}
            </button>
          )}

          {canClaimAdmin && (
            <button
              type="button"
              onClick={handleClaimAdminOwnership}
              className="w-full py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm"
            >
              <ShieldCheck className="w-4 h-4" />
              Ativar Meu Perfil Admin
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setShowAuthModal(true);
              }}
              className="col-span-1 py-2 px-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
            >
              <UserPlus className="w-3.5 h-3.5" />
              {user && !user.isAnonymous ? 'Trocar Conta' : 'Criar Conta'}
            </button>
            <button
              type="button"
              onClick={handleShareLink}
              className={`col-span-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${theme.btnSecondary}`}
            >
              <Share2 className="w-3.5 h-3.5 text-indigo-600" />
              Amigos
            </button>
          </div>
          {user && !user.isAnonymous && (
            <button
              type="button"
              onClick={handleLogout}
              className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${theme.btnSecondary}`}
            >
              <LogOut className="w-3.5 h-3.5 text-rose-500" />
              Sair da Conta Atual
            </button>
          )}
        </div>
      </aside>

      {/* CABEÇALHO MOBILE */}
      <header className={`md:hidden sticky top-0 z-30 px-4 py-3.5 border-b flex items-center justify-between ${theme.sidebar}`}>
        <div className="flex items-center gap-2.5 min-w-0 pr-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/25 shrink-0">
            <Zap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="font-black text-2xl tracking-tight leading-none block bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-500 bg-clip-text text-transparent">
              Ritmo
            </span>
            <p
              onClick={() => setQuoteIndex((prev) => (prev + 1) % MOTIVATIONAL_QUOTES.length)}
              className={`text-[10px] italic font-semibold truncate mt-0.5 ${theme.muted}`}
            >
              "{MOTIVATIONAL_QUOTES[quoteIndex]}"
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setAuthMode('register');
              setShowAuthModal(true);
            }}
            className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-[11px] font-extrabold shadow-xs"
          >
            {user && !user.isAnonymous ? 'Conta' : 'Criar Conta'}
          </button>
          {isOwnerAdmin && (
            <button
              onClick={() => setActiveTab('accessControl')}
              className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-600 dark:text-amber-300 relative"
              title="Painel Admin"
            >
              <ShieldCheck className="w-4 h-4" />
              {pendingRequestsCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-1 right-1" />
              )}
            </button>
          )}
          <button
            onClick={() => setIsDark(!isDark)}
            className={`p-2 rounded-xl ${theme.btnSecondary}`}
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
          </button>
          <button
            onClick={handleShareLink}
            className={`p-2 rounded-xl ${theme.btnSecondary}`}
            title="Compartilhar link"
          >
            <Share2 className="w-4 h-4 text-indigo-600" />
          </button>
          <button
            onClick={() => {
              setProfileForm({
                displayName: userProfile.displayName || displayName,
                username: userProfile.username || '',
                avatarBase64: userProfile.avatarBase64 || ''
              });
              setShowProfileModal(true);
            }}
            className="w-9 h-9 rounded-full overflow-hidden border-2 border-indigo-500 flex items-center justify-center bg-gradient-to-br from-indigo-600 to-emerald-500 text-white font-bold text-xs"
          >
            {userProfile.avatarBase64 ? (
              <img src={userProfile.avatarBase64} alt="Perfil" className="w-full h-full object-cover" />
            ) : (
              displayName.charAt(0).toUpperCase()
            )}
          </button>
        </div>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-1 md:pl-72 pb-24 md:pb-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 space-y-6">
          {/* BANNER AUTOMÁTICO: TREINO DO DIA */}
          <div
            className={`rounded-3xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg ${
              isDark
                ? 'bg-gradient-to-r from-indigo-950/90 via-violet-950/60 to-emerald-950/60 border-indigo-500/30 shadow-indigo-950/30'
                : 'bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-600 border-indigo-400/30 text-white shadow-indigo-600/20'
            }`}
          >
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md text-white flex items-center justify-center shrink-0 border border-white/25">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-100">
                    Olá, {displayName.split(' ')[0]}! • Treino de Hoje ({WEEKDAYS_LIST.find((d) => d.key === String(new Date().getDay()))?.label})
                  </span>
                  <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-white/20 text-white backdrop-blur-xs">
                    Divisão {selectedSplitType}
                  </span>
                  <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 flex items-center gap-1 shadow-xs">
                    <Flame className="w-3.5 h-3.5 fill-amber-600 text-amber-700" />
                    {streakStats.currentStreak} {streakStats.currentStreak === 1 ? 'dia seguido' : 'dias seguidos'}
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-black mt-1 text-white">
                  {todayRoutine
                    ? todayRoutine.isRest
                      ? 'Dia de Descanso & Recuperação Ativa'
                      : todayRoutine.name
                    : 'Configure sua ficha para começar'}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {todayRoutine && !todayRoutine.isRest ? (
                <button
                  onClick={() => loadRoutineIntoWorkoutForm(todayRoutine)}
                  className="px-5 py-3 rounded-2xl bg-white hover:bg-indigo-50 text-indigo-700 text-xs font-black transition shadow-md flex items-center gap-2"
                >
                  <Dumbbell className="w-4 h-4 text-emerald-600" />
                  Iniciar Treino de Hoje
                </button>
              ) : (
                <button
                  onClick={() => setActiveTab('routines')}
                  className="px-5 py-3 rounded-2xl bg-white/20 hover:bg-white/30 text-white border border-white/30 text-xs font-extrabold transition"
                >
                  Configurar Fichas
                </button>
              )}
            </div>
          </div>

          {/* ================================================================ */}
          {/* ABA 1: TOTAL DO DIA                                              */}
          {/* ================================================================ */}
          {activeTab === 'totalDay' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${theme.heading}`}>
                    Total do Dia
                  </h2>
                  <p className={`text-sm mt-1 ${theme.muted}`}>
                    Visão consolidada de treinos, alimentação, hidratação e registros corporais da data.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setTotalDayDateISO(addDaysISO(totalDayDateISO, -1))}
                    className={`p-2.5 rounded-xl ${theme.btnSecondary}`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <input
                    type="date"
                    value={totalDayDateISO}
                    onChange={(e) => setTotalDayDateISO(e.target.value)}
                    className={`px-3 py-2 rounded-xl border text-sm font-bold ${theme.input}`}
                  />
                  <button
                    onClick={() => setTotalDayDateISO(addDaysISO(totalDayDateISO, 1))}
                    className={`p-2.5 rounded-xl ${theme.btnSecondary}`}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Cards de Resumo Calórico e Treino */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className={`${theme.card} border rounded-2xl p-5`}>
                  <span className={`text-[11px] font-bold uppercase ${theme.muted}`}>Calorias Ingeridas</span>
                  <p className="text-3xl font-extrabold text-emerald-600 mt-1.5">
                    {totalDaySummary.caloriesIn} kcal
                  </p>
                  <p className={`text-xs mt-1 ${theme.muted}`}>
                    {totalDaySummary.proteinTotal}g de proteína no dia
                  </p>
                </div>

                <div className={`${theme.card} border rounded-2xl p-5`}>
                  <span className={`text-[11px] font-bold uppercase ${theme.muted}`}>Gasto em Cardio</span>
                  <p className="text-3xl font-extrabold text-amber-500 mt-1.5">
                    {totalDaySummary.caloriesBurned} kcal
                  </p>
                  <p className={`text-xs mt-1 ${theme.muted}`}>
                    {totalDaySummary.workouts.length} sessão(ões) registrada(s)
                  </p>
                </div>

                <div className={`${theme.card} border rounded-2xl p-5`}>
                  <span className={`text-[11px] font-bold uppercase ${theme.muted}`}>Saldo Calórico Líquido</span>
                  <p className={`text-3xl font-extrabold mt-1.5 ${theme.heading}`}>
                    {totalDaySummary.calorieBalance} kcal
                  </p>
                  <p className={`text-xs mt-1 ${theme.muted}`}>Ingerido − Gasto cardio</p>
                </div>
              </div>

              {/* Card de Hidratação Diária Inteligente (Baseado no Peso Corporal) */}
              {(() => {
                const drankMl = Number(hydrationByDate[totalDayDateISO]) || 0;
                const pct = Math.min(100, Math.round((drankMl / (idealWaterMl || 2500)) * 100));
                return (
                  <div className={`${theme.card} border rounded-2xl p-5 space-y-3`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-600 flex items-center justify-center">
                          <Droplets className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className={`text-sm font-extrabold ${theme.heading}`}>
                            Hidratação Diária • {(drankMl / 1000).toFixed(2)}L / {(idealWaterMl / 1000).toFixed(2)}L ({pct}%)
                          </h3>
                          <p className={`text-xs ${theme.muted}`}>
                            {latestRecordedWeight
                              ? `Meta ideal calculada pelo seu peso atual (${latestRecordedWeight} kg × 35ml)`
                              : 'Registre seu peso em "Corpo & Fotos" para personalizar sua meta exata'}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleAddWater(totalDayDateISO, -250)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold ${theme.btnSecondary}`}
                        >
                          -250ml
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddWater(totalDayDateISO, 250)}
                          className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-extrabold"
                        >
                          +250ml
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddWater(totalDayDateISO, 500)}
                          className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-extrabold"
                        >
                          +500ml
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddWater(totalDayDateISO, 1000)}
                          className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-extrabold"
                        >
                          +1L
                        </button>
                      </div>
                    </div>

                    <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-sky-500 rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })()}

              {/* Checklist de Hábitos & Ofensiva Diária */}
              {(() => {
                const dayHabits = habitsByDate[totalDayDateISO] || {};
                const completedCount = DAILY_HABIT_ITEMS.filter((h) => Boolean(dayHabits[h.key])).length;
                return (
                  <div className={`${theme.card} border rounded-2xl p-5 space-y-4`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
                          <Flame className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className={`text-sm font-extrabold ${theme.heading}`}>
                            Checklist Diário & Ofensiva ({completedCount}/{DAILY_HABIT_ITEMS.length})
                          </h3>
                          <p className={`text-xs ${theme.muted}`}>
                            Ofensiva atual: <strong className="text-amber-500">{streakStats.currentStreak} dias</strong> • Recorde pessoal: <strong>{streakStats.bestStreak} dias</strong>
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {DAILY_HABIT_ITEMS.map((habit) => {
                        const checked = Boolean(dayHabits[habit.key]);
                        return (
                          <button
                            key={habit.key}
                            type="button"
                            onClick={() => handleToggleHabit(totalDayDateISO, habit.key)}
                            className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition ${
                              checked
                                ? 'bg-emerald-600/15 border-emerald-500/50 text-emerald-700 dark:text-emerald-300'
                                : `${theme.cardSubtle} ${theme.heading}`
                            }`}
                          >
                            <div
                              className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 ${
                                checked
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : 'border-slate-400'
                              }`}
                            >
                              {checked && <Check className="w-3.5 h-3.5" />}
                            </div>
                            <span className="text-xs font-extrabold">{habit.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Treinos Realizados no Dia */}
              <div className={`${theme.card} border rounded-2xl p-6 space-y-4`}>
                <div className="flex items-center justify-between">
                  <h3 className={`font-extrabold text-base flex items-center gap-2 ${theme.heading}`}>
                    <Dumbbell className="w-4 h-4 text-emerald-600" />
                    Treinos Realizados ({totalDaySummary.workouts.length})
                  </h3>
                  <button
                    onClick={() => {
                      setWorkoutForm((prev) => ({ ...prev, date: totalDayDateISO }));
                      setActiveTab('training');
                      setTrainingSubTab('log');
                    }}
                    className="text-xs font-bold text-emerald-600 hover:underline"
                  >
                    + Lançar Treino
                  </button>
                </div>

                {totalDaySummary.workouts.length === 0 ? (
                  <p className={`text-sm ${theme.muted}`}>Nenhum treino registrado nesta data.</p>
                ) : (
                  <div className="space-y-3">
                    {totalDaySummary.workouts.map((w) => (
                      <div key={w.id} className={`p-4 rounded-xl border ${theme.cardSubtle}`}>
                        <div className="flex items-center justify-between gap-2">
                          <h4 className={`font-extrabold text-sm ${theme.heading}`}>{w.title}</h4>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-emerald-600">
                              {w.totalTonnage ? `${w.totalTonnage} kg levantados` : ''}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setShareWorkoutModalData({
                                  title: w.title,
                                  date: w.date,
                                  totalTonnage: w.totalTonnage || 0,
                                  summary: [
                                    w.exercises?.length ? `${w.exercises.length} exercícios` : null,
                                    w.martial ? `${w.martial.modality} (${w.martial.duration}min)` : null,
                                    w.cardio ? `${w.cardio.modality} (${w.cardio.duration}min)` : null,
                                    w.groupClass
                                      ? `${w.groupClass.displayModality || w.groupClass.modality} (${w.groupClass.duration}min)`
                                      : null
                                  ]
                                    .filter(Boolean)
                                    .join(' • ')
                                })
                              }
                              className="px-2.5 py-1 rounded-lg bg-indigo-600/15 text-indigo-600 dark:text-indigo-300 text-[11px] font-extrabold flex items-center gap-1 hover:bg-indigo-600 hover:text-white transition"
                              title="Enviar resumo deste treino no chat de um amigo"
                            >
                              <Share2 className="w-3 h-3" />
                              Compartilhar
                            </button>
                          </div>
                        </div>
                        {w.exercises?.length > 0 && (
                          <div className="mt-2 space-y-1 text-xs">
                            {w.exercises.map((ex, i) => (
                              <p key={i} className={theme.muted}>
                                <strong className={theme.heading}>{ex.name}:</strong>{' '}
                                {(ex.sets || []).map((s) => `${s.reps}x${s.weight}kg`).join(' | ')}
                              </p>
                            ))}
                          </div>
                        )}
                        {w.martial && (
                          <p className="text-xs text-amber-600 font-semibold mt-1">
                            Luta: {w.martial.modality} • {w.martial.duration} min (PSE {w.martial.rpe}/10)
                          </p>
                        )}
                        {w.cardio && (
                          <p className="text-xs text-sky-600 font-semibold mt-1">
                            Cardio: {w.cardio.modality} • {w.cardio.duration} min • {w.cardio.distance} km • {w.cardio.calories} kcal
                            {formatCardioExtras(w.cardio)}
                          </p>
                        )}
                        {w.groupClass && (
                          <p className="text-xs text-fuchsia-600 font-semibold mt-1">
                            Dança / HIIT: {w.groupClass.displayModality || w.groupClass.modality} • {w.groupClass.duration} min • PSE {w.groupClass.rpe}/10 • {w.groupClass.calories} kcal
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Refeições e Registro Corporal do Dia */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className={`${theme.card} border rounded-2xl p-6 space-y-3`}>
                  <div className="flex items-center justify-between">
                    <h3 className={`font-extrabold text-base flex items-center gap-2 ${theme.heading}`}>
                      <Utensils className="w-4 h-4 text-emerald-600" />
                      Refeições ({totalDaySummary.meals.length})
                    </h3>
                    <button
                      onClick={() => {
                        setNutritionDate(totalDayDateISO);
                        setActiveTab('nutrition');
                      }}
                      className="text-xs font-bold text-emerald-600 hover:underline"
                    >
                      + Adicionar Alimento
                    </button>
                  </div>
                  {totalDaySummary.meals.length === 0 ? (
                    <p className={`text-sm ${theme.muted}`}>Nenhuma refeição lançada nesta data.</p>
                  ) : (
                    <div className="space-y-2">
                      {totalDaySummary.meals.map((m) => (
                        <div key={m.id} className={`p-3 rounded-xl border flex justify-between text-xs ${theme.cardSubtle}`}>
                          <div>
                            <span className="font-bold text-emerald-600">{m.mealName}:</span>{' '}
                            <span className={`font-semibold ${theme.heading}`}>{m.foodName}</span> ({m.grams}
                            {m.unit || 'g'})
                          </div>
                          <span className={`font-extrabold ${theme.heading}`}>{m.kcal} kcal</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* ABA 8: CONTROLE DE ACESSO (EXCLUSIVO DO ADMINISTRADOR / DONO)    */}
          {/* ================================================================ */}
          {activeTab === 'accessControl' && isOwnerAdmin && (
            <div className="space-y-6">
              <div>
                <h2 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${theme.heading}`}>
                  Controle de Acesso & Aprovações
                </h2>
                <p className={`text-sm mt-1 ${theme.muted}`}>
                  Você é o administrador deste link. Aprove quem pode utilizar o aplicativo ou revogue acessos a qualquer momento.
                </p>
              </div>

              {/* Pré-autorizar um e-mail antes mesmo da pessoa entrar */}
              <form onSubmit={handlePreApproveEmailSubmit} className={`${theme.card} border rounded-2xl p-5 space-y-3`}>
                <label className={`block text-xs font-extrabold uppercase ${theme.muted}`}>
                  Pré-Autorizar E-mail (Liberação Imediata no Cadastro)
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="email"
                    required
                    placeholder="emaildoamigo@exemplo.com"
                    value={preApproveEmail}
                    onChange={(e) => setPreApproveEmail(e.target.value)}
                    className={`flex-1 px-4 py-2.5 rounded-xl border text-sm font-bold ${theme.input}`}
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <UserCheck className="w-4 h-4" />
                    Liberar E-mail
                  </button>
                </div>
              </form>

              {/* Lista de Solicitações e Usuários Cadastrados */}
              <div className={`${theme.card} border rounded-2xl p-6 space-y-4`}>
                <h3 className={`text-sm font-extrabold uppercase ${theme.muted}`}>
                  Usuários Cadastrados & Solicitações ({accessControlList.length})
                </h3>

                {accessControlList.length === 0 ? (
                  <p className={`text-xs ${theme.muted}`}>Nenhum usuário cadastrado além de você ainda.</p>
                ) : (
                  <div className="space-y-3">
                    {accessControlList.map((u) => {
                      const isMe = u.uid === user?.uid;
                      return (
                        <div
                          key={u.id}
                          className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${theme.cardSubtle}`}
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className={`text-sm font-extrabold ${theme.heading}`}>
                                {u.displayName || u.email}
                              </span>
                              {u.username && (
                                <span className="text-xs font-bold text-indigo-600">@{u.username}</span>
                              )}
                              {isMe && (
                                <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-extrabold">
                                  Você (Admin)
                                </span>
                              )}
                            </div>
                            <p className={`text-xs mt-0.5 ${theme.muted}`}>{u.email}</p>
                          </div>

                          {!isMe && (
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
                                  u.status === 'approved'
                                    ? 'bg-emerald-500/15 text-emerald-600'
                                    : u.status === 'blocked'
                                    ? 'bg-rose-500/15 text-rose-600'
                                    : 'bg-amber-500/15 text-amber-600'
                                }`}
                              >
                                {u.status === 'approved'
                                  ? 'Liberado'
                                  : u.status === 'blocked'
                                  ? 'Bloqueado'
                                  : 'Aguardando'}
                              </span>

                              {u.status !== 'approved' && (
                                <button
                                  onClick={() => handleUpdateUserAccessStatus(u.email, 'approved')}
                                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-1"
                                >
                                  <UserCheck className="w-3.5 h-3.5" />
                                  Aprovar
                                </button>
                              )}

                              {u.status !== 'blocked' && (
                                <button
                                  onClick={() => handleUpdateUserAccessStatus(u.email, 'blocked')}
                                  className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold flex items-center gap-1"
                                >
                                  <UserX className="w-3.5 h-3.5" />
                                  Bloquear
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* ABA 9: MANUAL DE USO INTERATIVO                                  */}
          {/* ================================================================ */}
          {/* ABA 2: TREINO (CONTADOR 60 DIAS + DIÁRIO + SEMANAL + MENSAL + LOG)*/}
          {/* ================================================================ */}
          {activeTab === 'training' && (
            <div className="space-y-6">
              {/* Banner Contador de Ciclo de 60 Dias */}
              <div
                className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  cycleStatus.isExpired
                    ? 'bg-rose-500/10 border-rose-500/40'
                    : cycleStatus.isWarning
                    ? 'bg-amber-500/10 border-amber-500/40'
                    : theme.card
                }`}
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-xs font-extrabold uppercase tracking-wider ${theme.heading}`}>
                      Ciclo da Ficha Atual: Dia {cycleStatus.daysElapsed} de 60
                    </span>
                    {cycleStatus.isExpired && (
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-extrabold">
                        Treino Vencido! Hora de renovar
                      </span>
                    )}
                    {cycleStatus.isWarning && (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-[11px] font-extrabold">
                        Faltam {cycleStatus.remaining} dias para vencer
                      </span>
                    )}
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        cycleStatus.isExpired
                          ? 'bg-rose-600'
                          : cycleStatus.isWarning
                          ? 'bg-amber-500'
                          : 'bg-emerald-600'
                      }`}
                      style={{ width: `${Math.min(100, Math.round((cycleStatus.daysElapsed / 60) * 100))}%` }}
                    />
                  </div>
                  <p className={`text-xs ${theme.muted}`}>
                    Iniciado em {formatDateBR(cycleStartDate)} • Recomendado trocar estímulos a cada 60 dias.
                  </p>
                </div>

                <button
                  onClick={handleRenewCycle}
                  className={`px-4 py-2.5 rounded-xl text-xs font-extrabold shrink-0 ${theme.btnSecondary}`}
                >
                  Renovar Ciclo (Dia 1)
                </button>
              </div>

              {/* Sub-abas Internas de Treino */}
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'daily', label: 'Diário' },
                  { id: 'weekly', label: 'Semanal' },
                  { id: 'monthly', label: 'Mensal' },
                  { id: 'log', label: editingWorkoutId ? 'Editando Treino' : '+ Registrar Treino' }
                ].map((sub) => (
                  <button
                    key={sub.id}
                    onClick={() => setTrainingSubTab(sub.id)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition ${
                      trainingSubTab === sub.id
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : theme.btnSecondary
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              {/* SUB-ABA: DIÁRIO */}
              {trainingSubTab === 'daily' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className={`text-lg font-extrabold ${theme.heading}`}>
                      Registro Individual ({formatDateBR(dailyDateISO)})
                    </h3>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setDailyDateISO(addDaysISO(dailyDateISO, -1))}
                        className={`p-2 rounded-xl ${theme.btnSecondary}`}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <input
                        type="date"
                        value={dailyDateISO}
                        onChange={(e) => setDailyDateISO(e.target.value)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-bold ${theme.input}`}
                      />
                      <button
                        onClick={() => setDailyDateISO(addDaysISO(dailyDateISO, 1))}
                        className={`p-2 rounded-xl ${theme.btnSecondary}`}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {dailyViewData.workouts.length === 0 ? (
                    <div className={`${theme.card} border rounded-2xl p-8 text-center space-y-3`}>
                      <p className={`text-sm ${theme.muted}`}>Nenhum treino registrado neste dia.</p>
                      <button
                        onClick={() => {
                          setEditingWorkoutId(null);
                          setWorkoutForm((prev) => ({ ...prev, date: dailyDateISO }));
                          setTrainingSubTab('log');
                        }}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold"
                      >
                        + Registrar Treino Nesta Data
                      </button>
                    </div>
                  ) : (
                    dailyViewData.workouts.map((w) => (
                      <div key={w.id} className={`${theme.card} border rounded-2xl p-5 space-y-3`}>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h4 className={`font-extrabold text-base ${theme.heading}`}>{w.title}</h4>
                            <p className="text-xs font-bold text-emerald-600">
                              {w.totalTonnage ? `Tonelagem: ${w.totalTonnage} kg` : 'Sessão registrada'}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => startEditingWorkout(w)}
                              className={`p-2 rounded-xl ${theme.btnSecondary}`}
                              title="Editar treino"
                            >
                              <Edit3 className="w-4 h-4 text-emerald-600" />
                            </button>
                            <button
                              onClick={() => handleDeleteWorkout(w.id)}
                              className={`p-2 rounded-xl ${theme.btnSecondary}`}
                              title="Excluir treino"
                            >
                              <Trash2 className="w-4 h-4 text-rose-500" />
                            </button>
                          </div>
                        </div>

                        {w.exercises?.length > 0 && (
                          <div className="space-y-2">
                            {w.exercises.map((ex, idx) => (
                              <div key={idx} className={`p-3 rounded-xl border text-xs ${theme.cardSubtle}`}>
                                <p className={`font-extrabold mb-1 ${theme.heading}`}>{ex.name}</p>
                                <div className="flex flex-wrap gap-1.5">
                                  {(ex.sets || []).map((s, sIdx) => (
                                    <span
                                      key={sIdx}
                                      className="px-2.5 py-1 rounded-lg bg-emerald-600/10 text-emerald-700 dark:text-emerald-300 font-bold"
                                    >
                                      S{sIdx + 1}: {s.reps} reps × {s.weight} kg
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {w.martial && (
                          <div className={`p-3 rounded-xl border text-xs ${theme.cardSubtle}`}>
                            <span className="font-extrabold text-amber-600">Luta ({w.martial.modality}):</span>{' '}
                            {w.martial.duration} min • PSE {w.martial.rpe}/10 (Carga Interna: {w.martial.internalLoad})
                          </div>
                        )}

                        {w.cardio && (
                          <div className={`p-3 rounded-xl border text-xs ${theme.cardSubtle}`}>
                            <span className="font-extrabold text-sky-600">Cardio ({w.cardio.modality}):</span>{' '}
                            {w.cardio.duration} min • {w.cardio.distance} km • {w.cardio.calories} kcal
                            {formatCardioExtras(w.cardio)}
                          </div>
                        )}

                        {w.groupClass && (
                          <div className={`p-3 rounded-xl border text-xs ${theme.cardSubtle}`}>
                            <span className="font-extrabold text-fuchsia-600">
                              Dança / HIIT ({w.groupClass.displayModality || w.groupClass.modality}):
                            </span>{' '}
                            {w.groupClass.duration} min • PSE {w.groupClass.rpe}/10 • {w.groupClass.calories} kcal
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* SUB-ABA: SEMANAL */}
              {trainingSubTab === 'weekly' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className={`${theme.card} border rounded-2xl p-4`}>
                      <span className={`text-[11px] font-bold uppercase ${theme.muted}`}>Treinos na Semana</span>
                      <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                        {weeklyViewData.totalSessions}
                      </p>
                    </div>
                    <div className={`${theme.card} border rounded-2xl p-4`}>
                      <span className={`text-[11px] font-bold uppercase ${theme.muted}`}>Dias Ativos</span>
                      <p className={`text-2xl font-extrabold mt-1 ${theme.heading}`}>
                        {weeklyViewData.activeDays} / 7
                      </p>
                    </div>
                    <div className={`${theme.card} border rounded-2xl p-4`}>
                      <span className={`text-[11px] font-bold uppercase ${theme.muted}`}>Tonelagem Semanal</span>
                      <p className={`text-2xl font-extrabold mt-1 ${theme.heading}`}>
                        {weeklyViewData.totalTonnage} kg
                      </p>
                    </div>
                    <div className={`${theme.card} border rounded-2xl p-4`}>
                      <span className={`text-[11px] font-bold uppercase ${theme.muted}`}>Lutas + Cardio</span>
                      <p className="text-2xl font-extrabold text-sky-600 mt-1">
                        {weeklyViewData.totalActiveMinutes} min
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-7 gap-3">
                    {weeklyViewData.days.map((d) => (
                      <div
                        key={d.iso}
                        onClick={() => {
                          setDailyDateISO(d.iso);
                          setTrainingSubTab('daily');
                        }}
                        className={`cursor-pointer rounded-2xl border p-4 transition ${
                          d.trained
                            ? 'bg-emerald-600/10 border-emerald-500/40'
                            : theme.card
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`text-xs font-extrabold ${theme.heading}`}>{d.label}</span>
                          <span className={`text-xs font-bold ${theme.muted}`}>Dia {d.dayNum}</span>
                        </div>
                        <div className="mt-3">
                          {d.trained ? (
                            <div className="space-y-1">
                              <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold">
                                {d.workouts.length} treino(s)
                              </span>
                              <p className={`text-[11px] font-semibold truncate ${theme.heading}`}>
                                {d.workouts[0].title}
                              </p>
                            </div>
                          ) : (
                            <span className={`text-[11px] ${theme.muted}`}>Descanso</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUB-ABA: MENSAL */}
              {trainingSubTab === 'monthly' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className={`text-lg font-extrabold ${theme.heading}`}>Estatística Mensal</h3>
                    <input
                      type="month"
                      value={selectedMonthISO}
                      onChange={(e) => setSelectedMonthISO(e.target.value)}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className={`${theme.card} border rounded-2xl p-4`}>
                      <span className={`text-[11px] font-bold uppercase ${theme.muted}`}>Total de Treinos</span>
                      <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                        {monthlyViewData.totalSessions}
                      </p>
                    </div>
                    <div className={`${theme.card} border rounded-2xl p-4`}>
                      <span className={`text-[11px] font-bold uppercase ${theme.muted}`}>Tonelagem Mês</span>
                      <p className={`text-2xl font-extrabold mt-1 ${theme.heading}`}>
                        {monthlyViewData.tonnage} kg
                      </p>
                    </div>
                    <div className={`${theme.card} border rounded-2xl p-4`}>
                      <span className={`text-[11px] font-bold uppercase ${theme.muted}`}>Treinos de Luta</span>
                      <p className="text-2xl font-extrabold text-amber-500 mt-1">
                        {monthlyViewData.martialSessions}
                      </p>
                    </div>
                    <div className={`${theme.card} border rounded-2xl p-4`}>
                      <span className={`text-[11px] font-bold uppercase ${theme.muted}`}>Distância Cardio</span>
                      <p className="text-2xl font-extrabold text-sky-600 mt-1">
                        {monthlyViewData.cardioKm} km
                      </p>
                    </div>
                  </div>

                  <div className={`${theme.card} border rounded-2xl p-5`}>
                    <h4 className={`text-xs font-extrabold uppercase mb-3 ${theme.muted}`}>
                      Calendário de Presença no Mês
                    </h4>
                    <div className="grid grid-cols-7 gap-2">
                      {monthlyViewData.calendarDays.map((cd) => {
                        const active = cd.hasStrength || cd.hasMartial || cd.hasCardio;
                        return (
                          <button
                            key={cd.iso}
                            onClick={() => {
                              setDailyDateISO(cd.iso);
                              setTrainingSubTab('daily');
                            }}
                            className={`p-2.5 rounded-xl border text-center transition ${
                              active
                                ? 'bg-emerald-600 text-white border-emerald-500 font-extrabold'
                                : `${theme.cardSubtle} ${theme.muted}`
                            }`}
                          >
                            <span className="text-xs">{cd.day}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-ABA: REGISTRAR / EDITAR TREINO */}
              {trainingSubTab === 'log' && (
                <form onSubmit={handleSaveWorkout} className={`${theme.card} border rounded-2xl p-6 space-y-6`}>
                  <div className="flex items-center justify-between">
                    <h3 className={`text-lg font-extrabold ${theme.heading}`}>
                      {editingWorkoutId ? 'Editar Treino Salvo' : 'Registrar Treino do Dia'}
                    </h3>
                    {editingWorkoutId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingWorkoutId(null);
                          setTrainingSubTab('daily');
                        }}
                        className="text-xs font-bold text-rose-500"
                      >
                        Cancelar Edição
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-xs font-bold mb-1.5 ${theme.muted}`}>Data do Treino</label>
                      <input
                        type="date"
                        value={workoutForm.date}
                        onChange={(e) => setWorkoutForm({ ...workoutForm, date: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-bold ${theme.input}`}
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-bold mb-1.5 ${theme.muted}`}>Título / Divisão</label>
                      <input
                        type="text"
                        placeholder="Ex: Treino A - Peito e Tríceps"
                        value={workoutForm.title}
                        onChange={(e) => setWorkoutForm({ ...workoutForm, title: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-bold ${theme.input}`}
                      />
                    </div>
                  </div>

                  {/* Opções de Modalidades no Mesmo Dia */}
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setWorkoutForm({ ...workoutForm, includeStrength: !workoutForm.includeStrength })
                      }
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold border flex items-center gap-2 ${
                        workoutForm.includeStrength
                          ? 'bg-emerald-600 text-white border-emerald-500'
                          : theme.btnSecondary
                      }`}
                    >
                      <Dumbbell className="w-4 h-4" />
                      Musculação
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setWorkoutForm({ ...workoutForm, includeMartial: !workoutForm.includeMartial })
                      }
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold border flex items-center gap-2 ${
                        workoutForm.includeMartial
                          ? 'bg-amber-600 text-white border-amber-500'
                          : theme.btnSecondary
                      }`}
                    >
                      <Swords className="w-4 h-4" />
                      Jiu-Jitsu / Muay Thai / Boxe
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setWorkoutForm({ ...workoutForm, includeCardio: !workoutForm.includeCardio })
                      }
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold border flex items-center gap-2 ${
                        workoutForm.includeCardio
                          ? 'bg-sky-600 text-white border-sky-500'
                          : theme.btnSecondary
                      }`}
                    >
                      <Footprints className="w-4 h-4" />
                      Cardio (Tempo, Distância & Kcal)
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setWorkoutForm({ ...workoutForm, includeGroupClass: !workoutForm.includeGroupClass })
                      }
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold border flex items-center gap-2 ${
                        workoutForm.includeGroupClass
                          ? 'bg-fuchsia-600 text-white border-fuchsia-500'
                          : theme.btnSecondary
                      }`}
                    >
                      <Flame className="w-4 h-4" />
                      FitDance / Forró / Zumba / HIIT
                    </button>
                  </div>

                  {/* BLOCO MUSCULAÇÃO */}
                  {workoutForm.includeStrength && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className={`text-sm font-extrabold ${theme.heading}`}>
                          Exercícios, Séries, Repetições & Cargas
                        </h4>
                        <button
                          type="button"
                          onClick={addExerciseToForm}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold"
                        >
                          + Exercício
                        </button>
                      </div>

                      <div className="space-y-4">
                        {workoutForm.exercises.map((ex, idx) => {
                          const prevStats = getPreviousExercisePerformance(ex.name);
                          return (
                            <div key={ex.id} className={`p-4 rounded-2xl border space-y-3 ${theme.cardSubtle}`}>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-extrabold text-emerald-600">#{idx + 1}</span>
                                <input
                                  type="text"
                                  placeholder="Nome do exercício (ex: Supino Reto)"
                                  value={ex.name}
                                  onChange={(e) => updateExerciseName(ex.id, e.target.value)}
                                  className={`flex-1 px-3 py-2 rounded-xl border text-sm font-bold ${theme.input}`}
                                />
                                {workoutForm.exercises.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => removeExerciseFromForm(ex.id)}
                                    className="p-2 text-slate-400 hover:text-rose-600"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>

                              {/* Histórico Anterior & Recorde (PR) Automático do Exercício */}
                              {prevStats && (
                                <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex flex-wrap items-center justify-between gap-2 text-xs">
                                  <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                                    <History className="w-3.5 h-3.5 shrink-0" />
                                    <span>
                                      Último ({formatDateBR(prevStats.date).slice(0, 5)}):{' '}
                                      <strong>
                                        {prevStats.sets.map((s) => `${s.reps}x${s.weight}kg`).join(' | ')}
                                      </strong>{' '}
                                      • Recorde: <strong>{prevStats.bestWeight}kg</strong>
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setWorkoutForm((prev) => ({
                                        ...prev,
                                        exercises: prev.exercises.map((item) =>
                                          item.id === ex.id
                                            ? {
                                                ...item,
                                                sets: prevStats.sets.map((s) => ({
                                                  reps: Number(s.reps) || 10,
                                                  weight: Number(s.weight) || 0,
                                                  rpe: Number(s.rpe) || 8
                                                }))
                                              }
                                            : item
                                        )
                                      }));
                                      showToast('Cargas do treino anterior copiadas!');
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px]"
                                  >
                                    Copiar Cargas
                                  </button>
                                </div>
                              )}

                              <div className="space-y-2">
                                {ex.sets.map((s, sIdx) => (
                                  <div key={sIdx} className="grid grid-cols-12 gap-2 items-center">
                                    <span className={`col-span-2 text-xs font-bold ${theme.muted}`}>
                                      Série {sIdx + 1}
                                    </span>
                                    <div className="col-span-4">
                                      <input
                                        type="number"
                                        placeholder="Reps"
                                        value={s.reps}
                                        onChange={(e) => updateSetField(ex.id, sIdx, 'reps', e.target.value)}
                                        className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold ${theme.input}`}
                                      />
                                    </div>
                                    <div className="col-span-4">
                                      <input
                                        type="number"
                                        step="0.5"
                                        placeholder="Carga (kg)"
                                        value={s.weight}
                                        onChange={(e) => updateSetField(ex.id, sIdx, 'weight', e.target.value)}
                                        className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold ${theme.input}`}
                                      />
                                    </div>
                                    <div className="col-span-2 flex justify-end">
                                      {ex.sets.length > 1 && (
                                        <button
                                          type="button"
                                          onClick={() => removeSetFromExercise(ex.id, sIdx)}
                                          className="text-slate-400 hover:text-rose-500"
                                        >
                                          <X className="w-4 h-4" />
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <button
                                type="button"
                                onClick={() => addSetToExercise(ex.id)}
                                className="text-xs font-bold text-emerald-600 hover:underline"
                              >
                                + Adicionar Série
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* BLOCO LUTAS */}
                  {workoutForm.includeMartial && (
                    <div className={`p-4 rounded-2xl border space-y-3 ${theme.cardSubtle}`}>
                      <h4 className="text-sm font-extrabold text-amber-600 flex items-center gap-2">
                        <Swords className="w-4 h-4" />
                        Treino de Luta / Artes Marciais
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Modalidade</label>
                          <select
                            value={workoutForm.martial.modality}
                            onChange={(e) =>
                              setWorkoutForm({
                                ...workoutForm,
                                martial: { ...workoutForm.martial, modality: e.target.value }
                              })
                            }
                            className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                          >
                            {MARTIAL_MODALITIES.map((m) => (
                              <option key={m} value={m}>
                                {m}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Duração (min)</label>
                          <input
                            type="number"
                            value={workoutForm.martial.duration}
                            onChange={(e) =>
                              setWorkoutForm({
                                ...workoutForm,
                                martial: { ...workoutForm.martial, duration: e.target.value }
                              })
                            }
                            className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                          />
                        </div>
                        <div>
                          <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Esforço PSE (1 a 10)</label>
                          <input
                            type="number"
                            min="1"
                            max="10"
                            value={workoutForm.martial.rpe}
                            onChange={(e) =>
                              setWorkoutForm({
                                ...workoutForm,
                                martial: { ...workoutForm.martial, rpe: e.target.value }
                              })
                            }
                            className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* BLOCO CARDIO */}
                  {workoutForm.includeCardio && (
                    <div className={`p-4 rounded-2xl border space-y-3 ${theme.cardSubtle}`}>
                      <h4 className="text-sm font-extrabold text-sky-600 flex items-center gap-2">
                        <Footprints className="w-4 h-4" />
                        Cardio (Tempo, Distância, Calorias & Ajustes do Aparelho)
                      </h4>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div>
                          <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Aparelho / Modalidade</label>
                          <select
                            value={workoutForm.cardio.modality}
                            onChange={(e) =>
                              setWorkoutForm({
                                ...workoutForm,
                                cardio: { ...workoutForm.cardio, modality: e.target.value }
                              })
                            }
                            className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                          >
                            {CARDIO_MODALITIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Tempo (min)</label>
                          <input
                            type="number"
                            value={workoutForm.cardio.duration}
                            onChange={(e) =>
                              setWorkoutForm({
                                ...workoutForm,
                                cardio: { ...workoutForm.cardio, duration: e.target.value }
                              })
                            }
                            className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                          />
                        </div>
                        <div>
                          <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Distância (km)</label>
                          <input
                            type="number"
                            step="0.1"
                            value={workoutForm.cardio.distance}
                            onChange={(e) =>
                              setWorkoutForm({
                                ...workoutForm,
                                cardio: { ...workoutForm.cardio, distance: e.target.value }
                              })
                            }
                            className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                          />
                        </div>
                        <div>
                          <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Calorias (kcal)</label>
                          <input
                            type="number"
                            value={workoutForm.cardio.calories}
                            onChange={(e) =>
                              setWorkoutForm({
                                ...workoutForm,
                                cardio: { ...workoutForm.cardio, calories: e.target.value }
                              })
                            }
                            className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                          />
                        </div>
                      </div>

                      {/* Variáveis Específicas por Aparelho de Cardio */}
                      {(workoutForm.cardio.modality === 'Esteira' || workoutForm.cardio.modality === 'Corrida') && (
                        <div className="grid grid-cols-2 gap-3 pt-1">
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>
                              Inclinação (%)
                            </label>
                            <input
                              type="number"
                              step="0.5"
                              placeholder="Ex: 5.0"
                              value={workoutForm.cardio.incline}
                              onChange={(e) =>
                                setWorkoutForm({
                                  ...workoutForm,
                                  cardio: { ...workoutForm.cardio, incline: e.target.value }
                                })
                              }
                              className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                            />
                          </div>
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>
                              Velocidade Média (km/h)
                            </label>
                            <input
                              type="number"
                              step="0.1"
                              placeholder="Ex: 8.5"
                              value={workoutForm.cardio.speed}
                              onChange={(e) =>
                                setWorkoutForm({
                                  ...workoutForm,
                                  cardio: { ...workoutForm.cardio, speed: e.target.value }
                                })
                              }
                              className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                            />
                          </div>
                        </div>
                      )}

                      {(workoutForm.cardio.modality === 'Bicicleta' || workoutForm.cardio.modality === 'Elíptico') && (
                        <div className="grid grid-cols-2 gap-3 pt-1">
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>
                              Nível de Resistência / Carga
                            </label>
                            <input
                              type="number"
                              placeholder="Ex: 10"
                              value={workoutForm.cardio.resistance}
                              onChange={(e) =>
                                setWorkoutForm({
                                  ...workoutForm,
                                  cardio: { ...workoutForm.cardio, resistance: e.target.value }
                                })
                              }
                              className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                            />
                          </div>
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>
                              Cadência (RPM)
                            </label>
                            <input
                              type="number"
                              placeholder="Ex: 85"
                              value={workoutForm.cardio.rpm}
                              onChange={(e) =>
                                setWorkoutForm({
                                  ...workoutForm,
                                  cardio: { ...workoutForm.cardio, rpm: e.target.value }
                                })
                              }
                              className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                            />
                          </div>
                        </div>
                      )}

                      {workoutForm.cardio.modality === 'Escada' && (
                        <div className="grid grid-cols-2 gap-3 pt-1">
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>
                              Nível / Velocidade
                            </label>
                            <input
                              type="number"
                              placeholder="Ex: 8"
                              value={workoutForm.cardio.level}
                              onChange={(e) =>
                                setWorkoutForm({
                                  ...workoutForm,
                                  cardio: { ...workoutForm.cardio, level: e.target.value }
                                })
                              }
                              className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                            />
                          </div>
                          <div>
                            <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>
                              Degraus / Andares Subidos
                            </label>
                            <input
                              type="number"
                              placeholder="Ex: 450"
                              value={workoutForm.cardio.steps}
                              onChange={(e) =>
                                setWorkoutForm({
                                  ...workoutForm,
                                  cardio: { ...workoutForm.cardio, steps: e.target.value }
                                })
                              }
                              className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* BLOCO DANÇA, HIIT & AULAS COLETIVAS */}
                  {workoutForm.includeGroupClass && (
                    <div className={`p-4 rounded-2xl border space-y-3 ${theme.cardSubtle}`}>
                      <h4 className="text-sm font-extrabold text-fuchsia-600 flex items-center gap-2">
                        <Flame className="w-4 h-4" />
                        Dança, HIIT & Aulas Coletivas
                      </h4>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div>
                          <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Modalidade</label>
                          <select
                            value={workoutForm.groupClass.modality}
                            onChange={(e) =>
                              setWorkoutForm({
                                ...workoutForm,
                                groupClass: { ...workoutForm.groupClass, modality: e.target.value }
                              })
                            }
                            className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                          >
                            {DANCE_HIIT_MODALITIES.map((mod) => (
                              <option key={mod} value={mod}>
                                {mod}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Duração (min)</label>
                          <input
                            type="number"
                            value={workoutForm.groupClass.duration}
                            onChange={(e) =>
                              setWorkoutForm({
                                ...workoutForm,
                                groupClass: { ...workoutForm.groupClass, duration: e.target.value }
                              })
                            }
                            className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                          />
                        </div>
                        <div>
                          <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Intensidade (1-10)</label>
                          <input
                            type="number"
                            min="1"
                            max="10"
                            value={workoutForm.groupClass.rpe}
                            onChange={(e) =>
                              setWorkoutForm({
                                ...workoutForm,
                                groupClass: { ...workoutForm.groupClass, rpe: e.target.value }
                              })
                            }
                            className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                          />
                        </div>
                        <div>
                          <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Calorias (kcal)</label>
                          <input
                            type="number"
                            value={workoutForm.groupClass.calories}
                            onChange={(e) =>
                              setWorkoutForm({
                                ...workoutForm,
                                groupClass: { ...workoutForm.groupClass, calories: e.target.value }
                              })
                            }
                            className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                          />
                        </div>
                      </div>

                      {workoutForm.groupClass.modality === 'Outra Modalidade' && (
                        <div>
                          <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>
                            Nome da Aula / Atividade
                          </label>
                          <input
                            type="text"
                            placeholder="Ex: Samba, Step, Beach Tennis, Aula de Ritmos..."
                            value={workoutForm.groupClass.customName}
                            onChange={(e) =>
                              setWorkoutForm({
                                ...workoutForm,
                                groupClass: { ...workoutForm.groupClass, customName: e.target.value }
                              })
                            }
                            className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-emerald-600 text-white font-extrabold text-xs"
                  >
                    Salvar Treino no Histórico
                  </button>
                </form>
              )}
            </div>
          )}

          {/* ================================================================ */}
          {/* ABA 3: DIVISÃO & FICHAS DE TREINO                                */}
          {/* ================================================================ */}
          {activeTab === 'routines' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${theme.heading}`}>
                    Divisão & Fichas de Treino
                  </h2>
                  <p className={`text-sm mt-1 ${theme.muted}`}>
                    Escolha sua estrutura semanal, monte suas fichas personalizadas e vincule aos dias da semana.
                  </p>
                </div>

                <button
                  onClick={() => openNewRoutineEditor(SPLIT_PRESETS[selectedSplitType]?.[0] || 'Treino A')}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  Nova Ficha Personalizada
                </button>
              </div>

              {/* 1. Seletor de Tipo de Divisão */}
              <div className={`${theme.card} border rounded-2xl p-6 space-y-4`}>
                <h3 className={`text-sm font-extrabold uppercase ${theme.muted}`}>
                  1. Escolha o Modelo de Divisão
                </h3>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(SPLIT_PRESETS).map((splitKey) => (
                    <button
                      key={splitKey}
                      onClick={() => handleSelectSplitType(splitKey)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition ${
                        selectedSplitType === splitKey
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : theme.btnSecondary
                      }`}
                    >
                      {splitKey}
                    </button>
                  ))}
                </div>

                {/* Atalhos Rápidos para Criar Cada Letra da Divisão */}
                <div className="pt-2 border-t border-inherit">
                  <p className={`text-xs font-bold mb-2.5 ${theme.muted}`}>
                    Slots da divisão <strong>{selectedSplitType}</strong> (clique para cadastrar):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(SPLIT_PRESETS[selectedSplitType] || []).map((slotName) => {
                      const exists = routines.some(
                        (r) => r.splitTag === slotName || r.name.toLowerCase().startsWith(slotName.toLowerCase())
                      );
                      return (
                        <button
                          key={slotName}
                          onClick={() => openNewRoutineEditor(slotName)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border flex items-center gap-1.5 transition ${
                            exists
                              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                              : theme.btnSecondary
                          }`}
                        >
                          {exists ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                          {slotName}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Editor de Ficha de Treino */}
              {showRoutineEditor && (
                <form onSubmit={handleSaveRoutine} className={`${theme.card} border-2 border-emerald-500/50 rounded-2xl p-6 space-y-5`}>
                  <div className="flex items-center justify-between">
                    <h3 className={`text-base font-extrabold ${theme.heading}`}>
                      {editingRoutineId ? 'Editar Ficha de Treino' : 'Cadastrar Nova Ficha'}
                    </h3>
                    <button type="button" onClick={() => setShowRoutineEditor(false)}>
                      <X className="w-5 h-5 text-slate-400" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Letra / Tag da Divisão</label>
                      <select
                        value={routineForm.splitTag}
                        onChange={(e) => setRoutineForm({ ...routineForm, splitTag: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-bold ${theme.input}`}
                      >
                        {(SPLIT_PRESETS[selectedSplitType] || ['Treino A']).map((tag) => (
                          <option key={tag} value={tag}>
                            {tag}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Nome Completo da Ficha</label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Treino A - Peito, Ombro e Tríceps"
                        value={routineForm.name}
                        onChange={(e) => setRoutineForm({ ...routineForm, name: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-bold ${theme.input}`}
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-extrabold uppercase ${theme.muted}`}>
                        Exercícios da Ficha
                      </span>
                      <button
                        type="button"
                        onClick={addExerciseToRoutineForm}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold"
                      >
                        + Adicionar Exercício
                      </button>
                    </div>

                    {routineForm.exercises.map((ex, idx) => (
                      <div key={ex.id} className={`p-3.5 rounded-xl border grid grid-cols-12 gap-2 items-center ${theme.cardSubtle}`}>
                        <div className="col-span-12 sm:col-span-5">
                          <input
                            type="text"
                            placeholder={`Exercício #${idx + 1} (ex: Supino Inclinado)`}
                            value={ex.name}
                            onChange={(e) => updateRoutineExercise(ex.id, 'name', e.target.value)}
                            className={`w-full px-3 py-2 rounded-lg border text-xs font-bold ${theme.input}`}
                          />
                        </div>
                        <div className="col-span-4 sm:col-span-2">
                          <input
                            type="number"
                            placeholder="Séries"
                            value={ex.defaultSets}
                            onChange={(e) => updateRoutineExercise(ex.id, 'defaultSets', e.target.value)}
                            className={`w-full px-2.5 py-2 rounded-lg border text-xs font-bold ${theme.input}`}
                          />
                        </div>
                        <div className="col-span-4 sm:col-span-2">
                          <input
                            type="number"
                            placeholder="Reps"
                            value={ex.defaultReps}
                            onChange={(e) => updateRoutineExercise(ex.id, 'defaultReps', e.target.value)}
                            className={`w-full px-2.5 py-2 rounded-lg border text-xs font-bold ${theme.input}`}
                          />
                        </div>
                        <div className="col-span-3 sm:col-span-2">
                          <input
                            type="number"
                            step="0.5"
                            placeholder="Carga kg"
                            value={ex.defaultWeight}
                            onChange={(e) => updateRoutineExercise(ex.id, 'defaultWeight', e.target.value)}
                            className={`w-full px-2.5 py-2 rounded-lg border text-xs font-bold ${theme.input}`}
                          />
                        </div>
                        <div className="col-span-1 flex justify-end">
                          {routineForm.exercises.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeRoutineExercise(ex.id)}
                              className="text-rose-500 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowRoutineEditor(false)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold ${theme.btnSecondary}`}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold"
                    >
                      Salvar Ficha
                    </button>
                  </div>
                </form>
              )}

              {/* Lista de Fichas Cadastradas */}
              {routines.length === 0 ? (
                <div className={`${theme.card} border rounded-2xl p-8 text-center space-y-3`}>
                  <p className={`text-sm ${theme.muted}`}>
                    Você ainda não cadastrou nenhuma ficha de treino. Clique em <strong>"Nova Ficha Personalizada"</strong> ou em um dos slots acima para começar!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {routines.map((r) => (
                    <div key={r.id} className={`${theme.card} border rounded-2xl p-5 flex flex-col justify-between gap-4`}>
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[11px] font-extrabold uppercase text-emerald-600">{r.splitTag}</span>
                            <h4 className={`font-extrabold text-base ${theme.heading}`}>{r.name}</h4>
                          </div>
                          <div className="flex items-center gap-1">
                            <button onClick={() => openEditRoutineEditor(r)} className={`p-1.5 rounded-lg ${theme.btnSecondary}`}>
                              <Edit3 className="w-3.5 h-3.5 text-emerald-600" />
                            </button>
                            <button onClick={() => duplicateRoutine(r)} className={`p-1.5 rounded-lg ${theme.btnSecondary}`}>
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => handleDeleteRoutine(r.id)} className={`p-1.5 rounded-lg ${theme.btnSecondary}`}>
                              <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                            </button>
                          </div>
                        </div>

                        <div className="mt-3 space-y-1">
                          {(r.exercises || []).map((ex, i) => (
                            <p key={i} className={`text-xs ${theme.muted}`}>
                              • <strong className={theme.heading}>{ex.name}</strong> ({ex.defaultSets}x{ex.defaultReps} • {ex.defaultWeight}kg)
                            </p>
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={() => loadRoutineIntoWorkoutForm(r)}
                        className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold"
                      >
                        Treinar Esta Ficha Agora
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* 2. Cronograma Semanal para Aviso Automático do Treino do Dia */}
              <div className={`${theme.card} border rounded-2xl p-6 space-y-4`}>
                <h3 className={`text-sm font-extrabold uppercase ${theme.muted}`}>
                  2. Vincular Fichas aos Dias da Semana (Aviso Automático)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {WEEKDAYS_LIST.map((day) => (
                    <div key={day.key} className={`p-3 rounded-xl border ${theme.cardSubtle}`}>
                      <label className={`block text-xs font-extrabold mb-1.5 ${theme.heading}`}>{day.label}</label>
                      <select
                        value={weeklyDayMapping[day.key] || ''}
                        onChange={(e) => handleSaveWeeklyMapping(day.key, e.target.value)}
                        className={`w-full px-2.5 py-2 rounded-lg border text-xs font-bold ${theme.input}`}
                      >
                        <option value="">Automático (Sequência)</option>
                        <option value="REST">Descanso</option>
                        {routines.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* ABA 4: ALIMENTAÇÃO & CALCULADORA NUTRICIONAL POR PESO            */}
          {/* ================================================================ */}
          {activeTab === 'nutrition' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${theme.heading}`}>
                    Alimentação & Metas Diárias
                  </h2>
                  <p className={`text-sm mt-1 ${theme.muted}`}>
                    Informe o alimento e a quantidade em gramas/ml para acompanhar suas metas de calorias e proteínas.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="date"
                    value={nutritionDate}
                    onChange={(e) => setNutritionDate(e.target.value)}
                    className={`px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                  />
                  <div className="flex items-center gap-1.5">
                    <span className={`text-xs font-bold ${theme.muted}`}>Meta Kcal:</span>
                    <input
                      type="number"
                      value={calorieGoal}
                      onChange={(e) => handleSaveNutritionGoals(Number(e.target.value) || 2000, proteinGoal)}
                      className={`w-20 px-2.5 py-2 rounded-xl border text-xs font-extrabold ${theme.input}`}
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`text-xs font-bold ${theme.muted}`}>Meta Prot (g):</span>
                    <input
                      type="number"
                      value={proteinGoal}
                      onChange={(e) => handleSaveNutritionGoals(calorieGoal, Number(e.target.value) || 150)}
                      className={`w-20 px-2.5 py-2 rounded-xl border text-xs font-extrabold ${theme.input}`}
                    />
                  </div>
                  {latestRecordedWeight && (
                    <button
                      type="button"
                      onClick={() => {
                        const autoProt = Math.round(latestRecordedWeight * 2);
                        handleSaveNutritionGoals(calorieGoal, autoProt);
                        showToast(`Meta de proteína ajustada para ${autoProt}g (2g/kg)!`);
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-bold ${theme.btnSecondary}`}
                      title="Calcular 2g de proteína por kg de peso atual"
                    >
                      Auto ({Math.round(latestRecordedWeight * 2)}g)
                    </button>
                  )}
                </div>
              </div>

              {/* Resumo de Calorias e Proteínas do Dia com Barras Individuais */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Card Meta de Calorias */}
                <div className={`${theme.card} border rounded-2xl p-5 space-y-3`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className={`text-xs font-bold uppercase ${theme.muted}`}>Meta de Calorias</span>
                      <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-0.5">
                        {dailyNutritionSummary.totals.kcal}{' '}
                        <span className={`text-sm font-bold ${theme.muted}`}>/ {calorieGoal} kcal</span>
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-600 text-xs font-extrabold">
                      {Math.round((dailyNutritionSummary.totals.kcal / (calorieGoal || 1)) * 100)}%
                    </span>
                  </div>

                  <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full transition-all"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round((dailyNutritionSummary.totals.kcal / (calorieGoal || 1)) * 100)
                        )}%`
                      }}
                    />
                  </div>
                  <p className={`text-xs ${theme.muted}`}>
                    {calorieGoal - dailyNutritionSummary.totals.kcal >= 0
                      ? `Restam ${calorieGoal - dailyNutritionSummary.totals.kcal} kcal para atingir a meta.`
                      : `Você ultrapassou a meta em ${dailyNutritionSummary.totals.kcal - calorieGoal} kcal.`}
                  </p>
                </div>

                {/* Card Meta de Proteínas */}
                <div className={`${theme.card} border rounded-2xl p-5 space-y-3`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className={`text-xs font-bold uppercase ${theme.muted}`}>Meta de Proteínas</span>
                      <p className="text-2xl sm:text-3xl font-extrabold text-indigo-600 mt-0.5">
                        {dailyNutritionSummary.totals.prot}g{' '}
                        <span className={`text-sm font-bold ${theme.muted}`}>/ {proteinGoal}g</span>
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-600 text-xs font-extrabold">
                      {Math.round((dailyNutritionSummary.totals.prot / (proteinGoal || 1)) * 100)}%
                    </span>
                  </div>

                  <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round((dailyNutritionSummary.totals.prot / (proteinGoal || 1)) * 100)
                        )}%`
                      }}
                    />
                  </div>
                  <p className={`text-xs ${theme.muted}`}>
                    {+(proteinGoal - dailyNutritionSummary.totals.prot).toFixed(1) >= 0
                      ? `Restam ${+(proteinGoal - dailyNutritionSummary.totals.prot).toFixed(1)}g de proteína hoje.`
                      : `Meta batida! +${+(dailyNutritionSummary.totals.prot - proteinGoal).toFixed(1)}g acima do alvo.`}
                  </p>
                </div>
              </div>

              {/* Resumo Rápido de Macros */}
              <div className="grid grid-cols-3 gap-3">
                <div className={`${theme.card} border rounded-2xl p-3.5 text-center`}>
                  <span className="text-[11px] font-bold text-indigo-600 uppercase">Proteínas</span>
                  <p className={`text-lg font-extrabold ${theme.heading}`}>
                    {dailyNutritionSummary.totals.prot}g / {proteinGoal}g
                  </p>
                </div>
                <div className={`${theme.card} border rounded-2xl p-3.5 text-center`}>
                  <span className="text-[11px] font-bold text-amber-600 uppercase">Carboidratos</span>
                  <p className={`text-lg font-extrabold ${theme.heading}`}>{dailyNutritionSummary.totals.carb}g</p>
                </div>
                <div className={`${theme.card} border rounded-2xl p-3.5 text-center`}>
                  <span className="text-[11px] font-bold text-sky-600 uppercase">Gorduras</span>
                  <p className={`text-lg font-extrabold ${theme.heading}`}>{dailyNutritionSummary.totals.fat}g</p>
                </div>
              </div>

              {/* Hidratação Diária na Aba Alimentação */}
              {(() => {
                const drankMl = Number(hydrationByDate[nutritionDate]) || 0;
                const pct = Math.min(100, Math.round((drankMl / (idealWaterMl || 2500)) * 100));
                return (
                  <div className={`${theme.card} border rounded-2xl p-5 space-y-3`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <Droplets className="w-5 h-5 text-sky-600" />
                        <div>
                          <h3 className={`text-sm font-extrabold ${theme.heading}`}>
                            Água no Dia ({formatDateBR(nutritionDate)}): {(drankMl / 1000).toFixed(2)}L / {(idealWaterMl / 1000).toFixed(2)}L
                          </h3>
                          <p className={`text-xs ${theme.muted}`}>
                            {latestRecordedWeight
                              ? `Cálculo ideal: ${latestRecordedWeight} kg × 35ml = ${idealWaterMl}ml/dia`
                              : 'Meta padrão de 2.5L (cadastre seu peso para cálculo personalizado)'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleAddWater(nutritionDate, 250)}
                          className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-extrabold"
                        >
                          +250ml
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddWater(nutritionDate, 500)}
                          className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-extrabold"
                        >
                          +500ml
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddWater(nutritionDate, -250)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold ${theme.btnSecondary}`}
                        >
                          -250ml
                        </button>
                      </div>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full bg-sky-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })()}

              {/* Calculadora & Adição de Alimento */}
              <form onSubmit={handleAddMeal} className={`${theme.card} border rounded-2xl p-6 space-y-4`}>
                <div className="flex items-center justify-between">
                  <h3 className={`text-base font-extrabold ${theme.heading}`}>Adicionar Alimento à Refeição</h3>
                  <button
                    type="button"
                    onClick={() => setShowCustomFoodForm(!showCustomFoodForm)}
                    className="text-xs font-extrabold text-emerald-600 hover:underline"
                  >
                    {showCustomFoodForm ? 'Fechar Cadastro' : '+ Cadastrar Novo Alimento'}
                  </button>
                </div>

                {showCustomFoodForm && (
                  <div className={`p-4 rounded-2xl border space-y-3 ${theme.cardSubtle}`}>
                    <p className={`text-xs font-extrabold ${theme.heading}`}>
                      Cadastrar Alimento Personalizado (valores por 100g ou 100ml)
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                      <input
                        type="text"
                        placeholder="Nome do alimento"
                        value={customFoodForm.name}
                        onChange={(e) => setCustomFoodForm({ ...customFoodForm, name: e.target.value })}
                        className={`col-span-2 sm:col-span-2 px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                      />
                      <input
                        type="number"
                        placeholder="Kcal (100g)"
                        value={customFoodForm.kcal}
                        onChange={(e) => setCustomFoodForm({ ...customFoodForm, kcal: e.target.value })}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                      />
                      <input
                        type="number"
                        placeholder="Prot (g)"
                        value={customFoodForm.prot}
                        onChange={(e) => setCustomFoodForm({ ...customFoodForm, prot: e.target.value })}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomFood}
                        className="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold"
                      >
                        Salvar
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-3">
                    <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Refeição</label>
                    <select
                      value={mealForm.mealName}
                      onChange={(e) => setMealForm({ ...mealForm, mealName: e.target.value })}
                      className={`w-full px-3 py-2.5 rounded-xl border text-xs font-bold ${theme.input}`}
                    >
                      {MEAL_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-5">
                    <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Alimento</label>
                    <select
                      value={mealForm.foodId}
                      onChange={(e) => setMealForm({ ...mealForm, foodId: e.target.value })}
                      className={`w-full px-3 py-2.5 rounded-xl border text-xs font-bold ${theme.input}`}
                    >
                      {allFoods.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name} ({f.kcal} kcal / 100{f.unit || 'g'})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>
                      Peso ({currentMealPreview.food.unit || 'g'})
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={mealForm.grams}
                      onChange={(e) => setMealForm({ ...mealForm, grams: e.target.value })}
                      className={`w-full px-3 py-2.5 rounded-xl border text-xs font-extrabold ${theme.input}`}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold"
                    >
                      + Adicionar
                    </button>
                  </div>
                </div>

                {/* Cálculo Instantâneo da Porção */}
                <div className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs ${theme.cardSubtle}`}>
                  <span className={theme.muted}>
                    Porção selecionada ({mealForm.grams || 0}
                    {currentMealPreview.food.unit || 'g'}):
                  </span>
                  <div className="flex items-center gap-3 font-extrabold">
                    <span className="text-emerald-600">{currentMealPreview.kcal} kcal</span>
                    <span className={theme.heading}>P: {currentMealPreview.prot}g</span>
                    <span className={theme.heading}>C: {currentMealPreview.carb}g</span>
                    <span className={theme.heading}>G: {currentMealPreview.fat}g</span>
                  </div>
                </div>
              </form>

              {/* Lista Agrupada por Refeição */}
              <div className="space-y-4">
                {dailyNutritionSummary.grouped.map((group) => (
                  <div key={group.category} className={`${theme.card} border rounded-2xl p-5 space-y-3`}>
                    <div className="flex items-center justify-between border-b border-inherit pb-2.5">
                      <h4 className={`font-extrabold text-sm ${theme.heading}`}>{group.category}</h4>
                      <span className="text-xs font-extrabold text-emerald-600">{group.subtotalKcal} kcal</span>
                    </div>
                    <div className="space-y-2">
                      {group.items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between text-xs">
                          <div>
                            <span className={`font-bold ${theme.heading}`}>{item.foodName}</span>{' '}
                            <span className={theme.muted}>
                              ({item.grams}
                              {item.unit || 'g'} • P:{item.prot}g C:{item.carb}g G:{item.fat}g)
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`font-extrabold ${theme.heading}`}>{item.kcal} kcal</span>
                            <button onClick={() => handleDeleteMeal(item.id)} className="text-rose-500">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* ABA 5: CORPO, FOTOS & DADOS ANTROPOMÉTRICOS                      */}
          {/* ================================================================ */}
          {activeTab === 'evolution' && (
            <div className="space-y-6">
              <div>
                <h2 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${theme.heading}`}>
                  Corpo, Fotos & Antropometria
                </h2>
                <p className={`text-sm mt-1 ${theme.muted}`}>
                  Registre seu peso, foto mensal, % de gordura, gasto basal (TMB) e medidas circunferenciais.
                </p>
              </div>

              <form onSubmit={handleSaveBodyLog} className={`${theme.card} border rounded-2xl p-6 space-y-5`}>
                {/* Bloco 1: Composição Corporal & Gasto Basal */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Data do Check-in</label>
                    <input
                      type="date"
                      value={bodyForm.date}
                      onChange={(e) => setBodyForm({ ...bodyForm, date: e.target.value })}
                      className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                    />
                  </div>
                  <div>
                    <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Peso Corporal (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="Ex: 82.5"
                      value={bodyForm.weight}
                      onChange={(e) => setBodyForm({ ...bodyForm, weight: e.target.value })}
                      className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                    />
                  </div>
                  <div>
                    <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Altura (cm)</label>
                    <input
                      type="number"
                      placeholder="Ex: 175"
                      value={bodyForm.height}
                      onChange={(e) => setBodyForm({ ...bodyForm, height: e.target.value })}
                      className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                    />
                  </div>
                  <div>
                    <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>% Gordura (BF)</label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="Ex: 14.5"
                      value={bodyForm.bodyFat}
                      onChange={(e) => setBodyForm({ ...bodyForm, bodyFat: e.target.value })}
                      className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                    />
                  </div>
                </div>

                {/* Indicadores Calculados Automaticamente */}
                <div className={`p-4 rounded-2xl border grid grid-cols-2 sm:grid-cols-4 gap-3 ${theme.cardSubtle}`}>
                  <div>
                    <span className={`text-[11px] font-bold uppercase ${theme.muted}`}>IMC Calculado</span>
                    <p className={`text-base font-extrabold ${theme.heading}`}>
                      {computedBodyMetrics.imc ? `${computedBodyMetrics.imc} kg/m²` : '--'}
                    </p>
                  </div>
                  <div>
                    <span className={`text-[11px] font-bold uppercase ${theme.muted}`}>Massa Magra</span>
                    <p className="text-base font-extrabold text-emerald-600">
                      {computedBodyMetrics.leanMass ? `${computedBodyMetrics.leanMass} kg` : '--'}
                    </p>
                  </div>
                  <div>
                    <span className={`text-[11px] font-bold uppercase ${theme.muted}`}>Gasto Basal (TMB)</span>
                    <p className="text-base font-extrabold text-indigo-600">
                      {bodyForm.bmr || computedBodyMetrics.autoBmr
                        ? `${bodyForm.bmr || computedBodyMetrics.autoBmr} kcal`
                        : '--'}
                    </p>
                  </div>
                  <div>
                    <label className={`block text-[10px] font-bold uppercase ${theme.muted}`}>
                      TMB Manual (Opcional)
                    </label>
                    <input
                      type="number"
                      placeholder="Bioimpedância"
                      value={bodyForm.bmr}
                      onChange={(e) => setBodyForm({ ...bodyForm, bmr: e.target.value })}
                      className={`w-full px-2.5 py-1 rounded-lg border text-xs font-bold mt-0.5 ${theme.input}`}
                    />
                  </div>
                </div>

                {/* Bloco 2: Medidas Antropométricas (cm) */}
                <div>
                  <h4 className={`text-xs font-extrabold uppercase mb-3 ${theme.muted}`}>
                    Medidas Antropométricas (cm)
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { key: 'neck', label: 'Pescoço' },
                      { key: 'shoulders', label: 'Ombros' },
                      { key: 'chest', label: 'Tórax' },
                      { key: 'waist', label: 'Cintura' },
                      { key: 'abdomen', label: 'Abdômen' },
                      { key: 'hips', label: 'Quadril' },
                      { key: 'armRight', label: 'Braço Direito' },
                      { key: 'armLeft', label: 'Braço Esquerdo' },
                      { key: 'forearm', label: 'Antebraço' },
                      { key: 'thighRight', label: 'Coxa Direita' },
                      { key: 'thighLeft', label: 'Coxa Esquerda' },
                      { key: 'calf', label: 'Panturrilha' }
                    ].map((field) => (
                      <div key={field.key}>
                        <label className={`block text-[11px] font-bold mb-1 ${theme.muted}`}>{field.label}</label>
                        <input
                          type="number"
                          step="0.1"
                          placeholder="cm"
                          value={bodyForm[field.key]}
                          onChange={(e) => setBodyForm({ ...bodyForm, [field.key]: e.target.value })}
                          className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bloco 3: Foto Mensal */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-inherit">
                  <div className="flex items-center gap-3">
                    <label className={`px-4 py-2.5 rounded-xl cursor-pointer text-xs font-extrabold flex items-center gap-2 ${theme.btnSecondary}`}>
                      <Camera className="w-4 h-4 text-emerald-600" />
                      {bodyForm.photoBase64 ? 'Trocar Foto Mensal' : 'Anexar Foto do Mês'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handlePhotoUpload(e, 'body')}
                        className="hidden"
                      />
                    </label>
                    {bodyForm.photoBase64 && (
                      <img src={bodyForm.photoBase64} alt="Preview" className="w-12 h-14 rounded-lg object-cover border" />
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={savingBody}
                    className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold shadow-sm"
                  >
                    {savingBody ? 'Salvando...' : 'Salvar Avaliação & Foto Mensal'}
                  </button>
                </div>
              </form>

              {/* Galeria de Check-ins Salvos */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {bodyLogs.map((b) => (
                  <div key={b.id} className={`${theme.card} border rounded-2xl p-4 space-y-3`}>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-emerald-600">{formatDateBR(b.date)}</span>
                      <button onClick={() => handleDeleteBodyLog(b.id)} className="text-rose-500">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {b.photoBase64 && (
                      <img src={b.photoBase64} alt="Evolução" className="w-full h-56 object-cover rounded-xl border" />
                    )}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {b.weight && (
                        <p className={theme.muted}>
                          Peso: <strong className={theme.heading}>{b.weight} kg</strong>
                        </p>
                      )}
                      {b.bodyFat && (
                        <p className={theme.muted}>
                          BF: <strong className={theme.heading}>{b.bodyFat}%</strong>
                        </p>
                      )}
                      {b.bmr && (
                        <p className={theme.muted}>
                          TMB: <strong className={theme.heading}>{b.bmr} kcal</strong>
                        </p>
                      )}
                      {b.waist && (
                        <p className={theme.muted}>
                          Cintura: <strong className={theme.heading}>{b.waist} cm</strong>
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* ABA 6: ACOMPANHAR EVOLUÇÃO (GRÁFICOS, FILTROS & COMPARAÇÃO)      */}
          {/* ================================================================ */}
          {activeTab === 'progressAnalytics' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${theme.heading}`}>
                    Acompanhar Evolução Física
                  </h2>
                  <p className={`text-sm mt-1 ${theme.muted}`}>
                    Filtre o período desejado, analise gráficos por medidas, BF% e gasto basal, e compare avaliações lado a lado.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={exportEvolutionPDF}
                    className={`px-4 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-1.5 ${theme.btnSecondary}`}
                  >
                    <FileDown className="w-4 h-4 text-rose-600" />
                    Exportar Relatório PDF
                  </button>
                  <button
                    onClick={() => setActiveTab('evolution')}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    Novo Check-in Mensal
                  </button>
                </div>
              </div>

              {/* Filtro por Data Inicial e Final */}
              <div className={`${theme.card} border rounded-2xl p-5 flex flex-wrap items-end justify-between gap-4`}>
                <div className="flex flex-wrap items-center gap-3">
                  <div>
                    <label className={`block text-[11px] font-bold uppercase mb-1 ${theme.muted}`}>De</label>
                    <input
                      type="date"
                      value={analyticsStartDate}
                      onChange={(e) => setAnalyticsStartDate(e.target.value)}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                    />
                  </div>
                  <div>
                    <label className={`block text-[11px] font-bold uppercase mb-1 ${theme.muted}`}>Até</label>
                    <input
                      type="date"
                      value={analyticsEndDate}
                      onChange={(e) => setAnalyticsEndDate(e.target.value)}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: '30 Dias', days: 30 },
                    { label: '90 Dias', days: 90 },
                    { label: '6 Meses', days: 180 },
                    { label: '1 Ano', days: 365 }
                  ].map((preset) => (
                    <button
                      key={preset.days}
                      onClick={() => {
                        setAnalyticsStartDate(addDaysISO(getTodayISO(), -preset.days));
                        setAnalyticsEndDate(getTodayISO());
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-bold ${theme.btnSecondary}`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Gráfico Dinâmico por Indicador Selecionado */}
              <div className={`${theme.card} border rounded-2xl p-6 space-y-5`}>
                <div className="flex flex-wrap gap-1.5">
                  {METRIC_OPTIONS.map((m) => (
                    <button
                      key={m.key}
                      onClick={() => setSelectedMetricKey(m.key)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${
                        selectedMetricKey === m.key
                          ? 'bg-emerald-600 text-white'
                          : theme.btnSecondary
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {(() => {
                  const activeMetric =
                    METRIC_OPTIONS.find((m) => m.key === selectedMetricKey) || METRIC_OPTIONS[0];
                  const validPoints = filteredEvolutionLogs.filter(
                    (b) => b[activeMetric.key] !== null && b[activeMetric.key] !== undefined
                  );

                  if (validPoints.length === 0) {
                    return (
                      <div className="py-10 text-center">
                        <p className={`text-sm ${theme.muted}`}>
                          Nenhum dado de <strong>{activeMetric.label}</strong> registrado no período selecionado.
                        </p>
                      </div>
                    );
                  }

                  const values = validPoints.map((p) => Number(p[activeMetric.key]));
                  const minVal = Math.min(...values);
                  const maxVal = Math.max(...values);
                  const span = maxVal - minVal || 1;
                  const firstVal = values[0];
                  const lastVal = values[values.length - 1];
                  const delta = +(lastVal - firstVal).toFixed(1);

                  return (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className={`text-xs font-bold uppercase ${theme.muted}`}>
                            Último ({activeMetric.label})
                          </span>
                          <p className={`text-2xl font-extrabold ${theme.heading}`}>
                            {lastVal} {activeMetric.unit}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className={`text-xs font-bold uppercase ${theme.muted}`}>Variação no Período</span>
                          <p
                            className={`text-lg font-extrabold ${
                              delta > 0 ? 'text-emerald-600' : delta < 0 ? 'text-amber-500' : theme.muted
                            }`}
                          >
                            {delta > 0 ? `+${delta}` : delta} {activeMetric.unit}
                          </p>
                        </div>
                      </div>

                      {/* Gráfico de Barras / Colunas Evolutivas */}
                      <div className="h-48 flex items-end gap-3 pt-6 px-2 border-b border-inherit">
                        {validPoints.map((pt) => {
                          const v = Number(pt[activeMetric.key]);
                          const heightPct = Math.max(18, Math.round(((v - minVal) / span) * 75 + 20));
                          return (
                            <div key={pt.id} className="flex-1 flex flex-col items-center gap-1.5">
                              <span className={`text-[11px] font-extrabold ${theme.heading}`}>
                                {v}
                              </span>
                              <div
                                className="w-full max-w-[44px] rounded-t-xl transition-all"
                                style={{ height: `${heightPct}%`, backgroundColor: activeMetric.color }}
                              />
                              <span className={`text-[10px] font-bold ${theme.muted}`}>
                                {formatDateBR(pt.date).slice(0, 5)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Comparador Lado a Lado Entre Duas Datas Mensais */}
              {bodyLogs.length >= 1 && (
                <div className={`${theme.card} border rounded-2xl p-6 space-y-5`}>
                  <h3 className={`text-base font-extrabold ${theme.heading}`}>
                    Comparar Fotos & Medidas Entre Datas
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Data Inicial (Antes)</label>
                      <select
                        value={compareDateA}
                        onChange={(e) => setCompareDateA(e.target.value)}
                        className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                      >
                        {bodyLogs.map((b) => (
                          <option key={b.id} value={b.id}>
                            {formatDateBR(b.date)} {b.weight ? `• ${b.weight} kg` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Data Comparada (Depois)</label>
                      <select
                        value={compareDateB}
                        onChange={(e) => setCompareDateB(e.target.value)}
                        className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${theme.input}`}
                      >
                        {bodyLogs.map((b) => (
                          <option key={b.id} value={b.id}>
                            {formatDateBR(b.date)} {b.weight ? `• ${b.weight} kg` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {compareLogA && compareLogB && (
                    <div className="space-y-5">
                      <div className="grid grid-cols-2 gap-4">
                        <div className={`p-3 rounded-2xl border text-center ${theme.cardSubtle}`}>
                          <span className="text-xs font-extrabold text-emerald-600">
                            {formatDateBR(compareLogA.date)}
                          </span>
                          {compareLogA.photoBase64 ? (
                            <img
                              src={compareLogA.photoBase64}
                              alt="Antes"
                              className="w-full h-64 object-cover rounded-xl mt-2"
                            />
                          ) : (
                            <div className={`h-64 flex items-center justify-center text-xs ${theme.muted}`}>
                              Sem foto nesta data
                            </div>
                          )}
                        </div>
                        <div className={`p-3 rounded-2xl border text-center ${theme.cardSubtle}`}>
                          <span className="text-xs font-extrabold text-emerald-600">
                            {formatDateBR(compareLogB.date)}
                          </span>
                          {compareLogB.photoBase64 ? (
                            <img
                              src={compareLogB.photoBase64}
                              alt="Depois"
                              className="w-full h-64 object-cover rounded-xl mt-2"
                            />
                          ) : (
                            <div className={`h-64 flex items-center justify-center text-xs ${theme.muted}`}>
                              Sem foto nesta data
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left">
                          <thead>
                            <tr className="border-b border-inherit">
                              <th className={`py-2 font-extrabold ${theme.muted}`}>Indicador</th>
                              <th className={`py-2 font-extrabold ${theme.heading}`}>
                                {formatDateBR(compareLogA.date)}
                              </th>
                              <th className={`py-2 font-extrabold ${theme.heading}`}>
                                {formatDateBR(compareLogB.date)}
                              </th>
                              <th className="py-2 font-extrabold text-emerald-600">Diferença</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-inherit">
                            {METRIC_OPTIONS.map((m) => {
                              const vA = compareLogA[m.key];
                              const vB = compareLogB[m.key];
                              if (vA == null && vB == null) return null;
                              const diff =
                                vA != null && vB != null ? +(Number(vB) - Number(vA)).toFixed(1) : null;
                              return (
                                <tr key={m.key}>
                                  <td className={`py-2.5 font-bold ${theme.muted}`}>{m.label}</td>
                                  <td className={`py-2.5 font-extrabold ${theme.heading}`}>
                                    {vA != null ? `${vA} ${m.unit}` : '--'}
                                  </td>
                                  <td className={`py-2.5 font-extrabold ${theme.heading}`}>
                                    {vB != null ? `${vB} ${m.unit}` : '--'}
                                  </td>
                                  <td className="py-2.5 font-extrabold text-emerald-600">
                                    {diff != null ? `${diff > 0 ? `+${diff}` : diff} ${m.unit}` : '--'}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ================================================================ */}
          {/* ABA 7: AMIGOS (NOME ÚNICO) & CHAT PRIVADO                        */}
          {/* ================================================================ */}
          {activeTab === 'friendsChat' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${theme.heading}`}>
                    Amigos & Chat Privado
                  </h2>
                  <p className={`text-sm mt-1 flex items-center gap-1.5 ${theme.muted}`}>
                    <Lock className="w-4 h-4 text-emerald-600 shrink-0" />
                    Seus treinos, medidas, fotos e dieta continuam 100% privados — só aparece o que você compartilhar no chat.
                  </p>
                </div>

                {userProfile.username ? (
                  <div className="px-4 py-2 rounded-2xl bg-indigo-600/10 border border-indigo-500/30 text-xs font-extrabold text-indigo-600 dark:text-indigo-300 flex items-center gap-1.5">
                    <AtSign className="w-4 h-4" />
                    Seu nome único: <span>@{userProfile.username}</span>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setProfileForm({
                        displayName: userProfile.displayName || displayName,
                        username: '',
                        avatarBase64: userProfile.avatarBase64 || ''
                      });
                      setShowProfileModal(true);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold"
                  >
                    Definir Meu @Nome Único
                  </button>
                )}
              </div>

              {/* Barra para Adicionar Amigo pelo Nome Único */}
              <form onSubmit={handleAddFriendByUsername} className={`${theme.card} border rounded-2xl p-5 space-y-3`}>
                <label className={`block text-xs font-extrabold uppercase ${theme.muted}`}>
                  Adicionar Amigo pelo Nome Único (Exclusivo)
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <AtSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Digite o @nome único do seu amigo (ex: lucas_fit)"
                      value={friendSearchInput}
                      onChange={(e) => setFriendSearchInput(e.target.value)}
                      className={`w-full pl-9 pr-4 py-2.5 rounded-xl border text-sm font-bold ${theme.input}`}
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <UserPlus className="w-4 h-4" />
                    Adicionar Amigo
                  </button>
                </div>
              </form>

              {/* Área Dividida: Lista de Amigos + Janela de Chat */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                {/* Coluna Esquerda: Lista de Amigos */}
                <div className={`md:col-span-4 ${theme.card} border rounded-2xl p-4 space-y-3`}>
                  <h3 className={`text-xs font-extrabold uppercase flex items-center gap-1.5 ${theme.muted}`}>
                    <Users className="w-4 h-4 text-indigo-600" />
                    Meus Amigos ({friendsList.length})
                  </h3>

                  {friendsList.length === 0 ? (
                    <p className={`text-xs py-6 text-center ${theme.muted}`}>
                      Nenhum amigo adicionado ainda. Peça o <strong>@nome</strong> do seu amigo e adicione acima.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {friendsList.map((f) => {
                        const isSelected = selectedChatFriend?.uid === f.uid;
                        return (
                          <div
                            key={f.uid}
                            onClick={() => setSelectedChatFriend(f)}
                            className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between gap-2 transition ${
                              isSelected
                                ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                                : `${theme.cardSubtle} hover:border-indigo-400`
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              {f.avatarBase64 ? (
                                <img
                                  src={f.avatarBase64}
                                  alt={f.username}
                                  className="w-9 h-9 rounded-full object-cover shrink-0"
                                />
                              ) : (
                                <div
                                  className={`w-9 h-9 rounded-full flex items-center justify-center font-extrabold text-xs shrink-0 ${
                                    isSelected ? 'bg-white/20 text-white' : 'bg-indigo-600/15 text-indigo-600'
                                  }`}
                                >
                                  {(f.username || 'A').charAt(0).toUpperCase()}
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="text-xs font-extrabold truncate">@{f.username}</p>
                                <p className={`text-[11px] truncate ${isSelected ? 'text-indigo-100' : theme.muted}`}>
                                  {f.displayName}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveFriend(f.uid);
                              }}
                              className={`p-1 rounded-lg ${isSelected ? 'text-white/80 hover:text-white' : 'text-slate-400 hover:text-rose-500'}`}
                              title="Remover amigo"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Coluna Direita: Conversa Privada */}
                <div className={`md:col-span-8 ${theme.card} border rounded-2xl flex flex-col h-[460px] overflow-hidden`}>
                  {!selectedChatFriend ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-2">
                      <MessageCircle className="w-10 h-10 text-indigo-500/60" />
                      <p className={`text-sm font-extrabold ${theme.heading}`}>Selecione um amigo para conversar</p>
                      <p className={`text-xs max-w-xs ${theme.muted}`}>
                        Vocês podem trocar mensagens e compartilhar treinos específicos sem expor o restante do perfil.
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Cabeçalho do Chat */}
                      <div className="px-5 py-3.5 border-b border-inherit flex items-center justify-between">
                        <div>
                          <h4 className={`text-sm font-extrabold ${theme.heading}`}>
                            @{selectedChatFriend.username}
                          </h4>
                          <p className={`text-[11px] ${theme.muted}`}>
                            Chat privado • Dados pessoais ocultos por padrão
                          </p>
                        </div>
                        {workouts.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              const latest = workouts[0];
                              handleSendChatMessage(null, {
                                title: latest.title,
                                date: latest.date,
                                totalTonnage: latest.totalTonnage || 0,
                                summary: [
                                  latest.exercises?.length ? `${latest.exercises.length} exercícios` : null,
                                  latest.martial ? `${latest.martial.modality} (${latest.martial.duration}min)` : null,
                                  latest.cardio ? `${latest.cardio.modality} (${latest.cardio.duration}min)` : null,
                                  latest.groupClass
                                    ? `${latest.groupClass.displayModality || latest.groupClass.modality} (${latest.groupClass.duration}min)`
                                    : null
                                ]
                                  .filter(Boolean)
                                  .join(' • ')
                              });
                            }}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold flex items-center gap-1.5 hover:bg-emerald-600 hover:text-white transition"
                          >
                            <Dumbbell className="w-3.5 h-3.5" />
                            Enviar Último Treino
                          </button>
                        )}
                      </div>

                      {/* Lista de Mensagens */}
                      <div className="flex-1 p-4 overflow-y-auto space-y-3">
                        {chatMessages.length === 0 ? (
                          <p className={`text-xs text-center py-10 ${theme.muted}`}>
                            Nenhuma mensagem ainda. Diga oi para @{selectedChatFriend.username}!
                          </p>
                        ) : (
                          chatMessages.map((msg) => {
                            const isMine = msg.senderUid === user?.uid;
                            return (
                              <div
                                key={msg.id}
                                className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                              >
                                <div
                                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs space-y-1.5 ${
                                    isMine
                                      ? 'bg-gradient-to-r from-indigo-600 to-emerald-600 text-white'
                                      : `${theme.cardSubtle} border ${theme.heading}`
                                  }`}
                                >
                                  {msg.sharedCard && (
                                    <div
                                      className={`p-2.5 rounded-xl border text-[11px] space-y-0.5 ${
                                        isMine
                                          ? 'bg-black/20 border-white/20 text-white'
                                          : 'bg-emerald-500/10 border-emerald-500/30'
                                      }`}
                                    >
                                      <p className="font-black flex items-center gap-1">
                                        <Dumbbell className="w-3 h-3" />
                                        {msg.sharedCard.title} ({formatDateBR(msg.sharedCard.date)})
                                      </p>
                                      {msg.sharedCard.totalTonnage > 0 && (
                                        <p className="font-bold">
                                          Tonelagem: {msg.sharedCard.totalTonnage} kg
                                        </p>
                                      )}
                                      {msg.sharedCard.summary && <p>{msg.sharedCard.summary}</p>}
                                    </div>
                                  )}
                                  {msg.text && <p className="leading-relaxed font-medium">{msg.text}</p>}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>

                      {/* Input de Envio de Mensagem */}
                      <form onSubmit={(e) => handleSendChatMessage(e)} className="p-3 border-t border-inherit flex gap-2">
                        <input
                          type="text"
                          placeholder={`Mensagem para @${selectedChatFriend.username}...`}
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          className={`flex-1 px-3.5 py-2.5 rounded-xl border text-xs font-bold ${theme.input}`}
                        />
                        <button
                          type="submit"
                          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold flex items-center gap-1"
                        >
                          <Send className="w-3.5 h-3.5" />
                          Enviar
                        </button>
                      </form>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* ABA 8: MANUAL DE USO INTERATIVO                                  */}
          {/* ================================================================ */}
          {activeTab === 'manual' && (
            <div className="space-y-6">
              <div>
                <h2 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${theme.heading}`}>
                  Manual de Uso • Ritmo
                </h2>
                <p className={`text-sm mt-1 ${theme.muted}`}>
                  Guia rápido para aproveitar todas as ferramentas de treino, alimentação, hidratação e evolução.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className={`${theme.card} border rounded-2xl p-5 space-y-2`}>
                  <h3 className="font-extrabold text-sm text-emerald-600">1. Cadastro Individual & Amigos</h3>
                  <p className={`text-xs leading-relaxed ${theme.muted}`}>
                    Clique em <strong>"Criar Conta"</strong> no menu para salvar seus dados com e-mail e senha. Ao clicar em <strong>"Amigos"</strong>, o link é copiado e cada amigo cria seu próprio cadastro 100% isolado.
                  </p>
                </div>

                <div className={`${theme.card} border rounded-2xl p-5 space-y-2`}>
                  <h3 className="font-extrabold text-sm text-emerald-600">2. Divisão & Treino do Dia</h3>
                  <p className={`text-xs leading-relaxed ${theme.muted}`}>
                    Na aba <strong>Divisão & Fichas</strong>, escolha Fullbody, AB, ABC, ABCD ou ABCDE, cadastre seus exercícios e vincule aos dias da semana. O app avisa automaticamente o treino de hoje e monitora o ciclo de <strong>60 dias</strong>.
                  </p>
                </div>

                <div className={`${theme.card} border rounded-2xl p-5 space-y-2`}>
                  <h3 className="font-extrabold text-sm text-emerald-600">3. Histórico Anterior & Lutas/Cardio</h3>
                  <p className={`text-xs leading-relaxed ${theme.muted}`}>
                    Ao digitar um exercício na hora de treinar, o app mostra suas cargas do último treino e seu recorde (PR) para você copiar ou superar. Você também pode combinar Jiu-Jitsu, Muay Thai, Boxe e Cardio no mesmo dia.
                  </p>
                </div>

                <div className={`${theme.card} border rounded-2xl p-5 space-y-2`}>
                  <h3 className="font-extrabold text-sm text-emerald-600">4. Alimentação, Água & PDF</h3>
                  <p className={`text-xs leading-relaxed ${theme.muted}`}>
                    Em <strong>Alimentação</strong>, informe o peso em gramas para somar calorias e macros automaticamente. Sua meta diária de água é calculada pelo seu peso (<strong>35ml/kg</strong>), e em <strong>Acompanhar Evolução</strong> você exporta seu relatório completo em PDF.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* NAVEGAÇÃO INFERIOR MOBILE */}
      <nav className={`md:hidden fixed bottom-0 inset-x-0 z-30 border-t px-1.5 py-2 flex justify-around ${theme.sidebar}`}>
        {navItems.slice(0, 8).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 px-1.5 py-1 rounded-xl text-[10px] font-bold ${
                active ? 'text-emerald-600' : theme.muted
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-[44px]">{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </nav>

      {/* MODAL PARA ESCOLHER AMIGO AO COMPARTILHAR TREINO */}
      {shareWorkoutModalData && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`${theme.card} border rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl`}>
            <div className="flex items-center justify-between">
              <h3 className={`text-base font-extrabold ${theme.heading}`}>Compartilhar Treino no Chat</h3>
              <button onClick={() => setShareWorkoutModalData(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <p className={`text-xs ${theme.muted}`}>
              Escolha para qual amigo enviar o resumo de <strong>{shareWorkoutModalData.title}</strong>:
            </p>
            {friendsList.length === 0 ? (
              <div className="space-y-3 text-center py-4">
                <p className={`text-xs ${theme.muted}`}>Você ainda não adicionou nenhum amigo pelo @nome único.</p>
                <button
                  onClick={() => {
                    setShareWorkoutModalData(null);
                    setActiveTab('friendsChat');
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold"
                >
                  Ir para Amigos & Chat
                </button>
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {friendsList.map((f) => (
                  <button
                    key={f.uid}
                    onClick={async () => {
                      const threadId = [user.uid, f.uid].sort().join('_');
                      const msgsCol = collection(db, 'artifacts', appId, 'public', 'data', 'chats', threadId, 'messages');
                      await addDoc(msgsCol, {
                        senderUid: user.uid,
                        senderName: userProfile.username ? `@${userProfile.username}` : displayName,
                        text: `Compartilhou um treino: ${shareWorkoutModalData.title}`,
                        sharedCard: shareWorkoutModalData,
                        createdAt: Date.now()
                      });
                      setSelectedChatFriend(f);
                      setShareWorkoutModalData(null);
                      setActiveTab('friendsChat');
                      showToast(`Treino enviado para @${f.username}!`);
                    }}
                    className={`w-full p-3 rounded-xl border flex items-center justify-between text-left hover:border-emerald-500 ${theme.cardSubtle}`}
                  >
                    <span className={`text-xs font-extrabold ${theme.heading}`}>@{f.username}</span>
                    <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                      Enviar <Send className="w-3 h-3" />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL DE CADASTRO / LOGIN MULTI-USUÁRIO */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`${theme.card} border rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl`}>
            <div className="flex items-center justify-between">
              <h3 className={`text-lg font-extrabold ${theme.heading}`}>
                {authMode === 'register' ? 'Criar Conta Individual' : 'Entrar na Minha Conta'}
              </h3>
              <button onClick={() => setShowAuthModal(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={authLoading}
              className={`w-full py-3 px-4 rounded-xl border font-extrabold text-sm flex items-center justify-center gap-2.5 transition shadow-xs ${theme.btnSecondary}`}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.13H1.02v3.14C3.05 21.2 7.24 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.03 14.04c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.18H1.02C.37 7.47 0 8.93 0 10.48s.37 3.01 1.02 4.3l4.01-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.79 0 3.41.62 4.68 1.82l3.51-3.51C18.07 1.19 15.3 0 12 0 7.24 0 3.05 2.8 1.02 6.82l4.01 3.14c.98-2.94 3.73-5.21 6.97-5.21Z"
                />
              </svg>
              Continuar com o Google
            </button>

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              <span className={`text-[11px] font-bold uppercase ${theme.muted}`}>ou com e-mail</span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            </div>

            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`py-2 rounded-lg text-xs font-extrabold ${
                  authMode === 'register' ? 'bg-emerald-600 text-white' : theme.muted
                }`}
              >
                Criar Conta
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`py-2 rounded-lg text-xs font-extrabold ${
                  authMode === 'login' ? 'bg-emerald-600 text-white' : theme.muted
                }`}
              >
                Já Tenho Conta
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              {authMode === 'register' && (
                <>
                  <div>
                    <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Seu Nome</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Lucas Silva"
                      value={authForm.name}
                      onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${theme.input}`}
                    />
                  </div>
                  <div>
                    <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>
                      Nome de Usuário Único (Exclusivo para Amigos)
                    </label>
                    <div className="relative">
                      <AtSign className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        minLength={3}
                        placeholder="ex: lucas.silva"
                        value={authForm.username}
                        onChange={(e) =>
                          setAuthForm({ ...authForm, username: normalizeUsername(e.target.value) })
                        }
                        className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border text-sm font-bold ${theme.input}`}
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>E-mail</label>
                <input
                  type="email"
                  required
                  placeholder="seuemail@exemplo.com"
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${theme.input}`}
                />
              </div>

              <div>
                <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Senha (mín. 6 caracteres)</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••"
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${theme.input}`}
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm"
              >
                {authLoading
                  ? 'Processando...'
                  : authMode === 'register'
                  ? 'Criar Minha Conta Exclusiva'
                  : 'Entrar'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE EDIÇÃO DE NOME E FOTO DE PERFIL */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`${theme.card} border rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl`}>
            <div className="flex items-center justify-between">
              <h3 className={`text-lg font-extrabold ${theme.heading}`}>Editar Perfil</h3>
              <button onClick={() => setShowProfileModal(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="flex flex-col items-center gap-3">
                {profileForm.avatarBase64 ? (
                  <img
                    src={profileForm.avatarBase64}
                    alt="Avatar"
                    className="w-24 h-24 rounded-full object-cover border-2 border-emerald-500"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-emerald-600/15 text-emerald-600 flex items-center justify-center text-2xl font-extrabold">
                    {(profileForm.displayName || displayName).charAt(0).toUpperCase()}
                  </div>
                )}

                <label className={`px-4 py-2 rounded-xl cursor-pointer text-xs font-extrabold flex items-center gap-1.5 ${theme.btnSecondary}`}>
                  <Camera className="w-4 h-4 text-emerald-600" />
                  Escolher Foto de Perfil
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePhotoUpload(e, 'profile')}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>Nome de Exibição</label>
                <input
                  type="text"
                  required
                  value={profileForm.displayName}
                  onChange={(e) => setProfileForm({ ...profileForm, displayName: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-bold ${theme.input}`}
                />
              </div>

              <div>
                <label className={`block text-xs font-bold mb-1 ${theme.muted}`}>
                  Nome de Usuário Único (@username exclusivo)
                </label>
                <div className="relative">
                  <AtSign className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    minLength={3}
                    placeholder="ex: meu.nome"
                    value={profileForm.username}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, username: normalizeUsername(e.target.value) })
                    }
                    className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl border text-sm font-bold ${theme.input}`}
                  />
                </div>
                <p className={`text-[11px] mt-1 ${theme.muted}`}>
                  Somente você poderá usar este @nome para ser encontrado pelos seus amigos.
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm"
              >
                Salvar Perfil
              </button>
            </form>

            <div className="pt-3 border-t border-inherit space-y-2">
              <button
                type="button"
                onClick={() => {
                  setShowProfileModal(false);
                  setAuthMode('register');
                  setShowAuthModal(true);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-sm"
              >
                <UserPlus className="w-4 h-4" />
                {user && !user.isAnonymous ? 'Trocar ou Criar Outra Conta' : 'Criar Conta / Entrar com E-mail ou Google'}
              </button>
              {user && !user.isAnonymous && (
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileModal(false);
                    handleLogout();
                  }}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 ${theme.btnSecondary}`}
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
                  Sair da Conta Atual
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
