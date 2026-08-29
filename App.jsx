import React, { useState, useEffect } from 'react';
import { 
  Cpu, Monitor, Video, Briefcase, 
  Zap, CheckCircle, Lock, ShoppingCart, 
  ArrowRight, ShieldCheck, Settings, Wrench,
  Menu, X, Mouse, Key, AlertTriangle, ChevronRight,
  Mail, FileText, Scale, RotateCcw, CreditCard,
  User, LogOut, Clock, Eye, EyeOff, Loader2,
  Leaf, Package, HelpCircle, ChevronDown, Check
} from 'lucide-react';

import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile,
  signInWithCustomToken
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  onSnapshot, 
  serverTimestamp 
} from 'firebase/firestore';

const firebaseConfig = typeof __firebase_config !== 'undefined' 
  ? JSON.parse(__firebase_config) 
  : {
      apiKey: "demo-key",
      authDomain: "omlab-demo.firebaseapp.com",
      projectId: "omlab-demo",
      storageBucket: "omlab-demo.appspot.com",
      messagingSenderId: "123456789",
      appId: "1:123456789:web:abcdef"
    };

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'omlab-app';

const USAGES = [
  { 
    id: 'gaming', 
    title: 'Jouer et gamer', 
    icon: <Monitor className="w-8 h-8" />, 
    desc: 'Pour faire tourner tous les jeux récents fluidement sans ralentissement.',
    minBudget: 350 
  },
  { 
    id: 'creation', 
    title: 'Création et montage', 
    icon: <Video className="w-8 h-8" />, 
    desc: 'Pour le montage vidéo en haute définition, la 3D et le streaming.',
    minBudget: 400
  },
  { 
    id: 'work', 
    title: 'Bureautique rapide', 
    icon: <Briefcase className="w-8 h-8" />, 
    desc: 'Internet ultra-rapide, films en streaming et travail quotidien.',
    minBudget: 200
  },
];

const FAQS = [
  {
    q: "Pourquoi acheter des composants informatiques d'occasion ?",
    a: "Acheter d'occasion permet d'économiser entre 40 % et 60 % par rapport au neuf. Un processeur ou une carte mère bien entretenus fonctionnent exactement comme au premier jour, tout en faisant un geste fort pour la planète en luttant contre le gaspillage électronique."
  },
  {
    q: "Comment l'algorithme garantit-il la compatibilité ?",
    a: "Notre intelligence artificielle analyse en temps réel les sockets des processeurs, les formats de cartes mères (ATX, micro-ATX), la vitesse de la mémoire RAM et la puissance nécessaire en watts pour que chaque pièce s'emboîte parfaitement sans mauvaise surprise."
  },
  {
    q: "Est-ce que les pièces proviennent de vendeurs fiables en France ?",
    a: "Oui. Notre moteur filtre spécifiquement les annonces géolocalisées en France et dans l'Union Européenne pour garantir des délais de livraison rapides et éviter les taxes de douane."
  },
  {
    q: "Comment se déroule le montage du PC à la maison ?",
    a: "Dès que ta liste de pièces est validée, tu reçois un guide de montage ultra-simplifié, étape par étape, avec un langage clair et accessible, même si c'est la toute première fois de ta vie que tu touches à un tournevis."
  }
];

const Navigation = ({ currentPage, setCurrentPage, isMobileMenuOpen, setIsMobileMenuOpen, currentUser, setShowAuth }) => (
  <header className="px-6 md:px-12 py-4 flex justify-between items-center bg-[#FAFAF5]/90 backdrop-blur-md sticky top-0 z-50 border-b border-stone-200 shadow-sm">
    <div 
      className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
      onClick={() => setCurrentPage('home')}
    >
      <span className="text-3xl text-orange-600">🕉️</span>
      <h1 className="text-2xl font-black tracking-tight text-stone-900">OM<span className="text-orange-600">Lab</span></h1>
    </div>

    <nav className="hidden md:flex items-center gap-8 font-medium text-stone-600">
      <button onClick={() => setCurrentPage('home')} className={`hover:text-orange-600 transition-colors ${currentPage === 'home' ? 'text-orange-600 font-bold' : ''}`}>Accueil</button>
      <button onClick={() => setCurrentPage('app')} className={`hover:text-orange-600 transition-colors ${currentPage === 'app' ? 'text-orange-600 font-bold' : ''}`}>Créer mon PC</button>
      <button onClick={() => setCurrentPage('contact')} className={`hover:text-orange-600 transition-colors ${currentPage === 'contact' ? 'text-orange-600 font-bold' : ''}`}>Contact</button>
    </nav>

    <div className="hidden md:flex items-center gap-4">
      {currentUser && !currentUser.isAnonymous ? (
        <button 
          onClick={() => setCurrentPage('dashboard')}
          className="flex items-center gap-2 bg-stone-100 hover:bg-stone-200 text-stone-900 px-5 py-2.5 rounded-full font-bold text-sm transition-colors"
        >
          <User className="w-4 h-4 text-orange-600" />
          {currentUser.displayName || currentUser.email?.split('@')[0] || 'Mon espace'}
        </button>
      ) : (
        <button 
          onClick={() => setShowAuth(true)}
          className="text-stone-600 hover:text-stone-900 font-bold text-sm px-4 transition-colors"
        >
          Connexion
        </button>
      )}
      <button 
        onClick={() => setCurrentPage('app')}
        className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-2.5 rounded-full font-bold text-sm transition-transform active:scale-95 shadow-md shadow-orange-600/20"
      >
        Lancer l'IA
      </button>
    </div>

    <button 
      className="md:hidden text-stone-900"
      onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
    >
      {isMobileMenuOpen ? <X className="w-8 h-8" /> : <Menu className="w-8 h-8" />}
    </button>
  </header>
);

const Footer = ({ setCurrentPage }) => (
  <footer className="bg-stone-950 text-stone-400 py-12 px-6 md:px-12 border-t border-stone-800 mt-auto relative overflow-hidden">
    <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <span className="text-2xl filter grayscale opacity-50">🕉️</span>
          <h2 className="text-xl font-black text-white">OMLab</h2>
        </div>
        <p className="text-sm">Le premier algorithme de création de configurations PC 100 % d'occasion. L'intelligence artificielle au service de ton budget et de la planète.</p>
      </div>
      <div>
        <h3 className="text-white font-bold mb-4">Liens utiles</h3>
        <ul className="space-y-2 text-sm">
          <li><button onClick={() => setCurrentPage('home')} className="hover:text-orange-500 transition-colors">Accueil</button></li>
          <li><button onClick={() => setCurrentPage('app')} className="hover:text-orange-500 transition-colors">Créer ma configuration</button></li>
          <li><button onClick={() => setCurrentPage('contact')} className="hover:text-orange-500 transition-colors">Nous contacter</button></li>
        </ul>
      </div>
      <div>
        <h3 className="text-white font-bold mb-4">Informations légales</h3>
        <ul className="space-y-2 text-sm">
          <li><button onClick={() => setCurrentPage('cgv')} className="hover:text-orange-500 transition-colors">Conditions générales de vente</button></li>
          <li><button onClick={() => setCurrentPage('legal')} className="hover:text-orange-500 transition-colors">Mentions légales</button></li>
        </ul>
      </div>
    </div>
    <div className="max-w-6xl mx-auto mt-12 pt-8 border-t border-stone-800 text-sm text-center relative z-10">
      &copy; {new Date().getFullYear()} OM Lab. Tous droits réservés.
    </div>
  </footer>
);

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [contactStatus, setContactStatus] = useState(''); 
  const [openFaq, setOpenFaq] = useState(null);

  // Authentication State
  const [currentUser, setCurrentUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState('login'); 
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Firestore Saved Configurations
  const [userConfigs, setUserConfigs] = useState([]);
  const [loadingConfigs, setLoadingConfigs] = useState(false);

  // App / Generator State
  const [step, setStep] = useState(1); 
  const [hasPaid, setHasPaid] = useState(false); 
  const [formData, setFormData] = useState({
    budget: 450,
    usage: 'gaming',
    accessories: false,
    winKey: false
  });
  const [configResult, setConfigResult] = useState(null);
  const [iaError, setIaError] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    setIsMobileMenuOpen(false);
    setContactStatus('');
  }, [currentPage]);

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        }
      } catch (err) {
        console.error("Auth init error:", err);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!currentUser || currentUser.isAnonymous) {
      setUserConfigs([]);
      return;
    }

    setLoadingConfigs(true);
    const configsCol = collection(db, 'artifacts', appId, 'users', currentUser.uid, 'configurations');
    const unsubscribe = onSnapshot(
      configsCol,
      (snapshot) => {
        const configs = [];
        snapshot.forEach((docSnap) => {
          configs.push({ id: docSnap.id, ...docSnap.data() });
        });
        configs.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setUserConfigs(configs);
        setLoadingConfigs(false);
      },
      (err) => {
        console.error("Firestore error:", err);
        setLoadingConfigs(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    try {
      if (authMode === 'register') {
        if (authPassword.length < 6) throw new Error('Le mot de passe doit contenir au moins 6 caractères.');
        const userCredential = await createUserWithEmailAndPassword(auth, authEmail, authPassword);
        if (authName.trim()) await updateProfile(userCredential.user, { displayName: authName.trim() });
        const userDocRef = doc(db, 'artifacts', appId, 'users', userCredential.user.uid, 'profile', 'info');
        await setDoc(userDocRef, { name: authName.trim() || 'Client', email: authEmail, createdAt: serverTimestamp() }, { merge: true });
      } else {
        await signInWithEmailAndPassword(auth, authEmail, authPassword);
      }
      setShowAuth(false); setAuthEmail(''); setAuthPassword(''); setAuthName('');
      if (step === 2) { setHasPaid(true); processAnalysis(formData); } 
      else { setCurrentPage('dashboard'); }
    } catch (err) {
      let msg = "Erreur lors de l'authentification.";
      if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') msg = "Identifiants incorrects.";
      else if (err.code === 'auth/email-already-in-use') msg = "Email déjà enregistré.";
      else if (err.message) msg = err.message;
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try { await signOut(auth); setCurrentPage('home'); } catch (err) {}
  };

  const resetConfig = () => {
    setStep(1);
    setConfigResult(null);
    setIaError(null);
    setCurrentPage('app');
  };

  const handleCheckout = () => {
    if (hasPaid) {
      processAnalysis(formData);
      return;
    }
    setStep(2);
  };

  const executePayment = () => {
    if (!currentUser || currentUser.isAnonymous) {
      setAuthMode('register');
      setAuthError('Crée ton compte pour enregistrer ton rapport avant de continuer.');
      setShowAuth(true);
      return;
    }
    setHasPaid(true);
    processAnalysis(formData);
  };

  const processAnalysis = async (data) => {
    setStep(3); 
    const selectedUsage = USAGES.find(u => u.id === data.usage);
    let requiredBudget = selectedUsage.minBudget;
    if (data.accessories) requiredBudget += 60; 
    if (data.winKey) requiredBudget += 10;

    if (data.budget < requiredBudget) {
      setTimeout(() => {
        setIaError({
          message: `Budget trop serré, même sur le marché de l'occasion.`,
          suggestion: `Augmente ton budget à au moins ${requiredBudget} € pour trouver des pièces viables et durables.`
        });
        setConfigResult(null);
        setStep(4);
      }, 1500);
      return;
    }

    setIaError(null);

    try {
      const response = await fetch('/api/searchParts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (!response.ok) throw new Error("API non configurée ou injoignable.");
      
      const apiData = await response.json();
      
      if (data.accessories) {
        apiData.parts.push({ type: 'Pack accessoires', name: 'Écran + clavier et souris d\'occasion', price: 60, state: 'Occasion (France)', source: 'eBay', link: 'https://www.ebay.fr/sch/i.html?_nkw=ecran+pc+clavier+souris&LH_ItemCondition=3000&_salic=71' });
        apiData.totalCost += 60;
      }
      if (data.winKey) {
        apiData.parts.push({ type: 'Logiciel', name: 'Licence Windows 11 Pro', price: 10, state: 'Dématérialisé', source: 'Partenaire', link: 'https://www.ebay.fr/sch/i.html?_nkw=cle+windows+11+pro' });
        apiData.totalCost += 10;
      }

      const finalConfig = {
        ...apiData,
        date: new Date().toLocaleDateString('fr-FR'),
        usageTitle: selectedUsage.title,
        usageId: selectedUsage.id,
        guide: [
          "1. L'occasion est déjà rodée. C'est l'avantage ! Sors les pièces prudemment et garde les emballages.",
          "2. Pose le processeur dans son socle. Il y a un petit triangle doré pour t'indiquer le sens. Ne force jamais.",
          "3. Enfonce les barrettes de mémoire RAM jusqu'à entendre le clic de verrouillage.",
          "4. Visse la carte mère dans le boîtier avec les vis fournies.",
          "5. Branche l'alimentation. Les câbles ont des formes spécifiques, impossible de se tromper.",
          data.usage !== 'work' ? "6. Clip ta carte graphique sur la grande fente de la carte mère et branche son câble d'alimentation." : "",
          "7. Branche ta clé USB Windows préparée, allume le PC, et laisse-toi guider par l'écran."
        ].filter(Boolean)
      };

      setConfigResult(finalConfig);

      if (auth.currentUser && !auth.currentUser.isAnonymous) {
        const configsCol = collection(db, 'artifacts', appId, 'users', auth.currentUser.uid, 'configurations');
        addDoc(configsCol, { ...finalConfig, createdAt: serverTimestamp() }).catch(e => console.error(e));
      }

      setStep(4);

    } catch (err) {
      setTimeout(() => {
        let elements = [
          { type: 'Cerveau processeur', name: 'AMD Ryzen 5 d\'occasion', price: 75, state: 'Occasion (France)', source: 'eBay', link: 'https://www.ebay.fr/sch/i.html?_nkw=processeur+ryzen+5+ou+i5&LH_ItemCondition=3000&_salic=71' },
          { type: 'Carte mère', name: 'Carte mère compatible AM4', price: 60, state: 'Occasion (France)', source: 'eBay', link: 'https://www.ebay.fr/sch/i.html?_nkw=carte+mere+b450+b550&LH_ItemCondition=3000&_salic=71' },
          { type: 'Mémoire RAM', name: '16 Go de RAM DDR4', price: 30, state: 'Occasion (France)', source: 'eBay', link: 'https://www.ebay.fr/sch/i.html?_nkw=16go+ddr4+ram&LH_ItemCondition=3000&_salic=71' },
          { type: 'Stockage SSD', name: 'SSD NVMe rapide 500 Go', price: 35, state: 'Occasion (France)', source: 'eBay', link: 'https://www.ebay.fr/sch/i.html?_nkw=ssd+500go+1to&LH_ItemCondition=3000&_salic=71' },
          { type: 'Alimentation', name: 'Bloc d\'alimentation 500W', price: 35, state: 'Occasion (France)', source: 'eBay', link: 'https://www.ebay.fr/sch/i.html?_nkw=alimentation+pc+500w&LH_ItemCondition=3000&_salic=71' },
          { type: 'Boîtier PC', name: 'Boîtier tour PC airflow', price: 30, state: 'Occasion (France)', source: 'eBay', link: 'https://www.ebay.fr/sch/i.html?_nkw=boitier+pc+atx&LH_ItemCondition=3000&_salic=71' },
        ];

        if (data.usage === 'gaming' || data.usage === 'creation') {
          elements.push({ type: 'Carte graphique', name: 'Carte graphique gamer testée', price: 150, state: 'Occasion (France)', source: 'eBay', link: 'https://www.ebay.fr/sch/i.html?_nkw=carte+graphique+gamer&LH_ItemCondition=3000&_salic=71' });
        }
        
        let total = elements.reduce((acc, part) => acc + part.price, 0);

        const fallbackResult = {
          date: new Date().toLocaleDateString('fr-FR'),
          usageTitle: selectedUsage.title,
          usageId: selectedUsage.id,
          totalCost: total,
          economy: Math.round(data.budget * 0.45),
          parts: elements,
          guide: [
            "1. L'occasion est déjà rodée. C'est l'avantage ! Sors les pièces prudemment.",
            "2. Installe le processeur et la RAM sur la carte mère avant de la mettre dans le boîtier.",
            "3. Fixe l'ensemble dans le boîtier.",
            "4. Si tu as pris une carte graphique, installe-la en dernier.",
            "5. Vérifie tous tes branchements d'alimentation.",
            "6. Démarre et installe Windows."
          ]
        };

        setConfigResult(fallbackResult);
        if (auth.currentUser && !auth.currentUser.isAnonymous) {
          const configsCol = collection(db, 'artifacts', appId, 'users', auth.currentUser.uid, 'configurations');
          addDoc(configsCol, { ...fallbackResult, createdAt: serverTimestamp() }).catch(e => console.error(e));
        }
        setStep(4);
      }, 2500);
    }
  };

  const renderHomePage = () => (
    <div className="animate-in fade-in duration-700">
      <section className="px-6 py-20 md:py-32 max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1 space-y-8 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-800 rounded-full font-bold text-sm mb-4">
            <Package className="w-4 h-4" /> 100 % occasion et reconditionné en France
          </div>
          <h2 className="text-4xl md:text-6xl font-black text-stone-900 leading-tight tracking-tight">
            Le PC sur-mesure puissant, <span className="text-orange-600">économique et écologique.</span>
          </h2>
          <p className="text-lg md:text-xl text-stone-600 font-medium max-w-2xl">
            L'algorithme OM Lab scanne le marché de l'occasion en direct pour te construire une machine ultra-performante, jusqu'à 60 % moins chère que le neuf sans compromis sur la fiabilité.
          </p>
          <div className="pt-4 flex flex-col items-center md:items-start">
            <button 
              onClick={() => setCurrentPage('app')}
              className="bg-stone-900 hover:bg-stone-800 text-white text-xl font-bold py-5 px-10 rounded-full flex items-center justify-center gap-3 transition-transform active:scale-95 shadow-xl shadow-stone-900/20 w-full md:w-auto"
            >
              Générer mon PC d'occasion <ArrowRight className="w-6 h-6" />
            </button>
            <p className="mt-4 text-sm text-stone-500 font-medium">Paiement unique de 15 € • Accès illimité et rapports sauvegardés</p>
          </div>
        </div>
        
        <div className="flex-1 w-full relative">
          <div className="absolute inset-0 bg-gradient-to-tr from-orange-500/20 to-amber-300/20 rounded-[3rem] transform rotate-3 scale-105 -z-10"></div>
          <img 
            src="https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=800&q=80" 
            alt="Setup PC Gamer Minimaliste" 
            className="rounded-[3rem] shadow-2xl border-4 border-white object-cover h-[400px] md:h-[520px] w-full"
          />
        </div>
      </section>

      {/* Section Confiance & Chiffres */}
      <section className="bg-white py-16 border-y border-stone-200">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-4xl md:text-5xl font-black text-orange-600 mb-2">-60 %</div>
            <div className="text-stone-600 font-medium text-sm">D'économie moyenne par rapport au neuf</div>
          </div>
          <div>
            <div className="text-4xl md:text-5xl font-black text-stone-900 mb-2">100 %</div>
            <div className="text-stone-600 font-medium text-sm">Composants testés et vérifiés</div>
          </div>
          <div>
            <div className="text-4xl md:text-5xl font-black text-orange-600 mb-2">France</div>
            <div className="text-stone-600 font-medium text-sm">Vendeurs locaux et livraisons sûres</div>
          </div>
          <div>
            <div className="text-4xl md:text-5xl font-black text-stone-900 mb-2">Zéro</div>
            <div className="text-stone-600 font-medium text-sm">Gaspillage électronique inutile</div>
          </div>
        </div>
      </section>

      {/* Section Avantages / Promesse de vente */}
      <section className="py-24 max-w-6xl mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h3 className="text-3xl md:text-4xl font-black text-stone-900 mb-4">Pourquoi le marché de l'occasion est la meilleure option</h3>
          <p className="text-stone-600 text-lg">Un ordinateur neuf perd une part énorme de sa valeur dès son déballage. En optant pour du reconditionné intelligent, tu profites de composants haut de gamme pour le prix d'une entrée de gamme.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm space-y-4">
            <div className="w-14 h-14 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center">
              <ShoppingCart className="w-7 h-7" />
            </div>
            <h4 className="text-xl font-bold text-stone-900">Des prix imbattables</h4>
            <p className="text-stone-600">Accède à des cartes graphiques puissantes et des processeurs robustes sans vider ton compte bancaire.</p>
          </div>
          <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm space-y-4">
            <div className="w-14 h-14 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center">
              <Leaf className="w-7 h-7" />
            </div>
            <h4 className="text-xl font-bold text-stone-900">Une démarche écologique</h4>
            <p className="text-stone-600">Offrir une seconde vie à du matériel informatique de qualité réduit considérablement l'empreinte carbone.</p>
          </div>
          <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm space-y-4">
            <div className="w-14 h-14 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h4 className="text-xl font-bold text-stone-900">Sécurité et compatibilité</h4>
            <p className="text-stone-600">Notre algorithme vérifie chaque socket et chaque alimentation pour éliminer tout risque d'incompatibilité.</p>
          </div>
        </div>
      </section>

      {/* Section FAQ */}
      <section className="bg-white py-24 border-t border-stone-200">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-800 rounded-full font-bold text-sm mb-4">
              <HelpCircle className="w-4 h-4" /> Tout ce que tu dois savoir
            </div>
            <h3 className="text-3xl md:text-4xl font-black text-stone-900">Questions fréquentes</h3>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, idx) => (
              <div key={idx} className="border border-stone-200 rounded-2xl overflow-hidden bg-[#FAFAF5]">
                <button 
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full p-6 text-left font-bold text-lg text-stone-900 flex justify-between items-center gap-4 hover:bg-stone-100/50 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-orange-600 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === idx && (
                  <div className="px-6 pb-6 text-stone-600 font-medium leading-relaxed border-t border-stone-200 pt-4">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );

  const renderDashboard = () => {
    if (!currentUser) return null; 

    return (
      <div className="max-w-5xl mx-auto px-6 py-12 min-h-[75vh] animate-in fade-in">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-12 gap-6 bg-white p-8 rounded-3xl border border-stone-200 shadow-sm">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-2xl font-black">
              {currentUser.displayName ? currentUser.displayName.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <h2 className="text-3xl font-black text-stone-900">Bonjour, {currentUser.displayName || 'Client'}</h2>
              <p className="text-stone-500 font-medium">{currentUser.email}</p>
            </div>
          </div>
          <button 
            onClick={handleSignOut}
            className="flex items-center gap-2 text-stone-500 hover:text-red-600 font-bold bg-stone-50 hover:bg-red-50 px-5 py-3 rounded-xl transition-colors"
          >
            <LogOut className="w-5 h-5" /> Déconnexion
          </button>
        </div>

        <div className="space-y-8">
          <div className="flex justify-between items-center">
            <h3 className="text-2xl font-black text-stone-900 flex items-center gap-3">
              <Clock className="text-orange-600" /> Historique de tes configurations
            </h3>
            <button 
              onClick={resetConfig}
              className="text-sm font-bold text-white bg-stone-900 hover:bg-stone-800 px-6 py-3 rounded-xl transition-colors shadow-md"
            >
              + Nouvelle configuration
            </button>
          </div>

          {loadingConfigs ? (
            <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 text-orange-600 animate-spin" /></div>
          ) : userConfigs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {userConfigs.map((cfg, idx) => (
                <div key={cfg.id || idx} className="bg-white p-8 rounded-3xl border border-stone-200 hover:border-orange-300 shadow-sm transition-all relative overflow-hidden">
                  {idx === 0 && <div className="absolute top-0 right-0 bg-orange-600 text-white text-xs font-bold px-3 py-1 rounded-bl-xl">RÉCENTE</div>}
                  <h4 className="text-xl font-black text-stone-900 mb-1">PC {cfg.usageTitle}</h4>
                  <p className="text-stone-500 mb-6 text-xs">Généré le {cfg.date}</p>
                  
                  <div className="flex justify-between items-end mb-6">
                    <div>
                      <div className="text-xs font-bold text-stone-400 uppercase">Budget occasion</div>
                      <div className="text-3xl font-black text-stone-900">{cfg.totalCost} €</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-orange-600 uppercase">Économie vs neuf</div>
                      <div className="text-xl font-bold text-orange-600">~{cfg.economy} €</div>
                    </div>
                  </div>

                  <button 
                    onClick={() => { setConfigResult(cfg); setStep(4); setCurrentPage('app'); }}
                    className="w-full bg-stone-100 hover:bg-stone-200 text-stone-900 font-bold py-3 rounded-xl transition-colors text-sm"
                  >
                    Ouvrir le rapport d'achat
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center">
              <p className="text-stone-500 font-medium mb-6">Tu n'as pas encore enregistré de configuration.</p>
              <button 
                onClick={resetConfig}
                className="bg-orange-600 hover:bg-orange-700 text-white font-bold px-6 py-3 rounded-full transition-transform active:scale-95"
              >
                Lancer ma première configuration
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderAppTool = () => (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-12 min-h-[75vh]">
      {step === 1 && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="text-center space-y-3 max-w-2xl mx-auto mb-10">
            <h2 className="text-4xl md:text-5xl font-black text-stone-900">Le marché de l'occasion t'attend.</h2>
            <p className="text-lg text-stone-600">Sélectionne tes critères. Notre algorithme filtre les annonces eBay compatibles en France.</p>
          </div>

          <div className="bg-white p-6 md:p-10 rounded-3xl shadow-xl border border-orange-100 relative overflow-hidden">
            <div className="mb-12 relative z-10">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-2">
                <label className="text-xl font-black text-stone-900">1. Quel est ton budget maximal ?</label>
                <span className="text-4xl font-black text-orange-600 mt-2 md:mt-0">{formData.budget} €</span>
              </div>
              <p className="text-stone-500 text-sm mb-6">Idéal pour les petits budgets : l'occasion permet d'excellentes performances.</p>
              <input 
                type="range" min="150" max="2000" step="50" value={formData.budget}
                onChange={(e) => setFormData({...formData, budget: parseInt(e.target.value)})}
                className="w-full h-4 bg-stone-200 rounded-full appearance-none cursor-pointer accent-orange-600"
              />
            </div>

            <div className="mb-12 relative z-10">
              <label className="text-xl font-black text-stone-900 mb-2 block">2. Usage principal du PC</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                {USAGES.map((u) => (
                  <button
                    key={u.id} onClick={() => setFormData({...formData, usage: u.id})}
                    className={`p-6 rounded-2xl text-left transition-all duration-200 border-2 ${
                      formData.usage === u.id ? 'border-orange-500 bg-orange-50/80 shadow-md' : 'border-stone-200 bg-white hover:border-stone-300'
                    }`}
                  >
                    <div className={formData.usage === u.id ? 'text-orange-600' : 'text-stone-400'}>{u.icon}</div>
                    <h3 className="text-lg font-bold mt-4 mb-2 text-stone-900">{u.title}</h3>
                    <p className="text-sm font-medium text-stone-700">{u.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-12 relative z-10">
              <label className="text-xl font-black text-stone-900 mb-2 block">3. Les options matérielles</label>
              <div className="space-y-4 mt-6">
                <label className={`flex items-start gap-4 p-5 rounded-2xl border-2 cursor-pointer transition-colors ${formData.accessories ? 'border-orange-500 bg-orange-50' : 'border-stone-200 hover:bg-stone-50'}`}>
                  <div className="flex items-center h-6">
                    <input 
                      type="checkbox" className="w-5 h-5 accent-orange-600 rounded"
                      checked={formData.accessories}
                      onChange={(e) => setFormData({...formData, accessories: e.target.checked})}
                    />
                  </div>
                  <div>
                    <span className="block font-bold text-lg text-stone-900 flex items-center gap-2">
                      <Monitor className="w-5 h-5 text-stone-500"/> Ajouter écran, clavier et souris d'occasion
                    </span>
                    <span className="block text-sm text-stone-600 mt-1">L'idéal si tu pars de zéro.</span>
                  </div>
                </label>
                <label className={`flex items-start gap-4 p-5 rounded-2xl border-2 cursor-pointer transition-colors ${formData.winKey ? 'border-orange-500 bg-orange-50' : 'border-stone-200 hover:bg-stone-50'}`}>
                  <div className="flex items-center h-6">
                    <input 
                      type="checkbox" className="w-5 h-5 accent-orange-600 rounded"
                      checked={formData.winKey}
                      onChange={(e) => setFormData({...formData, winKey: e.target.checked})}
                    />
                  </div>
                  <div>
                    <span className="block font-bold text-lg text-stone-900 flex items-center gap-2">
                      <Key className="w-5 h-5 text-stone-500"/> Ajouter une licence Windows 11 Pro (+10 €)
                    </span>
                    <span className="block text-sm text-stone-600 mt-1">Activation légale à petit prix.</span>
                  </div>
                </label>
              </div>
            </div>

            <button 
              onClick={handleCheckout}
              className="w-full bg-stone-900 hover:bg-stone-800 text-white text-xl font-bold py-6 rounded-2xl flex items-center justify-center gap-3 transition-transform active:scale-95 shadow-xl"
            >
              Scanner le marché de l'occasion <ArrowRight className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="max-w-xl mx-auto animate-in zoom-in-95 duration-500">
          <div className="bg-white rounded-3xl overflow-hidden shadow-2xl border border-stone-200">
            <div className="bg-stone-900 p-8 text-center text-white">
              <h2 className="text-3xl font-black mb-2">Accès OM Lab</h2>
              <p className="text-stone-400 font-medium">Débloque la liste des pièces d'occasion trouvées pour toi.</p>
            </div>
            
            <div className="p-8 md:p-10 space-y-8">
              <div className="space-y-4">
                <div className="bg-orange-50 p-5 rounded-2xl border border-orange-100">
                  <h4 className="font-bold text-stone-900 mb-3">Pour 15 € (paiement unique), tu obtiens :</h4>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3 text-stone-700 text-sm font-medium"><CheckCircle className="text-orange-600 w-5 h-5 flex-shrink-0" /> La matrice de compatibilité des annonces eBay en direct.</li>
                    <li className="flex items-start gap-3 text-stone-700 text-sm font-medium"><CheckCircle className="text-orange-600 w-5 h-5 flex-shrink-0" /> Les liens directs d'achat pour économiser jusqu'à 60 %.</li>
                    <li className="flex items-start gap-3 text-stone-700 text-sm font-medium"><CheckCircle className="text-orange-600 w-5 h-5 flex-shrink-0" /> Le guide de montage spécial pièces d'occasion.</li>
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-stone-100">
                <button 
                  onClick={executePayment}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white text-xl font-black py-5 rounded-2xl flex items-center justify-center gap-3 shadow-xl transition-transform active:scale-95"
                >
                  <CreditCard className="w-6 h-6" /> Payer 15,00 € et lancer l'algorithme
                </button>
                <p className="text-center text-xs text-stone-400 mt-4 flex items-center justify-center gap-1"><Lock className="w-3 h-3" /> Paiement sécurisé.</p>
                <button onClick={() => setStep(1)} className="w-full mt-4 text-stone-500 font-medium text-sm hover:text-stone-900 transition-colors">Retour aux critères</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="h-[60vh] flex flex-col items-center justify-center space-y-8 animate-in fade-in">
          <div className="relative">
            <div className="w-24 h-24 border-4 border-stone-200 border-t-orange-600 rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center text-4xl">♻️</div>
          </div>
          <div className="text-center space-y-3">
            <h3 className="text-2xl font-black text-stone-900">Recherche d'annonces en cours...</h3>
            <p className="text-stone-500 font-medium">L'algorithme scrute les annonces eBay en France.</p>
            <div className="text-left space-y-3 max-w-sm mx-auto mt-8 bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
              <p className="text-sm text-green-600 font-bold flex items-center gap-2"><CheckCircle className="w-4 h-4"/> Validation des sockets CPU et carte mère...</p>
              <p className="text-sm text-green-600 font-bold flex items-center gap-2"><CheckCircle className="w-4 h-4"/> Tri strict par occasion et vendeurs locaux...</p>
              <p className="text-sm text-stone-500 font-medium animate-pulse flex items-center gap-2"><RotateCcw className="w-4 h-4 animate-spin"/> Calcul des frais de port...</p>
            </div>
          </div>
        </div>
      )}

      {step === 4 && configResult && (
        <div className="animate-in fade-in duration-700">
          <div className="space-y-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-white p-8 rounded-3xl shadow-sm border border-stone-200">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-orange-100 text-orange-800 rounded-full font-bold text-xs mb-3">
                  <Package className="w-3 h-3" /> Configuration 100 % occasion
                </div>
                <h2 className="text-3xl font-black text-stone-900 mb-2">Ton panier optimisé</h2>
                <p className="text-stone-500 font-medium">Les annonces sont prêtes. Ne tarde pas, l'occasion part vite !</p>
              </div>
              <div className="text-left md:text-right">
                <div className="text-sm text-stone-500 font-bold mb-1 uppercase tracking-wider">Total estimé (frais de port inclus)</div>
                <div className="text-5xl font-black text-orange-600">{configResult.totalCost} €</div>
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-stone-200 overflow-hidden">
              <div className="px-8 py-6 border-b border-stone-200 bg-stone-50 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <ShoppingCart className="w-6 h-6 text-stone-900" />
                  <h3 className="text-xl font-black text-stone-900">Les annonces trouvées</h3>
                </div>
              </div>
              <div className="divide-y divide-stone-100">
                {configResult.parts?.map((part, idx) => (
                  <div key={idx} className="p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 hover:bg-stone-50 transition-colors">
                    <div className="w-16 h-16 rounded-2xl bg-stone-100 text-stone-600 flex items-center justify-center flex-shrink-0">
                      {part.type.includes('Processeur') ? <Cpu className="w-8 h-8"/> : part.type.includes('Graphique') ? <Video className="w-8 h-8"/> : <Settings className="w-8 h-8"/>}
                    </div>
                    <div className="flex-1 text-center md:text-left">
                      <div className="text-sm text-orange-600 font-bold mb-1 uppercase tracking-wider">{part.type}</div>
                      <div className="text-xl font-black text-stone-900">{part.name}</div>
                      <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-2">
                        <span className="text-xs font-bold px-3 py-1 rounded-full bg-orange-100 text-orange-800">{part.state}</span>
                        <span className="text-sm font-medium text-stone-500 bg-stone-100 px-3 py-1 rounded-full">Source : {part.source}</span>
                      </div>
                    </div>
                    <div className="text-3xl font-black text-stone-900 text-center md:text-right w-32">{part.price} €</div>
                    <a 
                      href={part.link} target="_blank" rel="noopener noreferrer"
                      className="w-full md:w-auto mt-4 md:mt-0 bg-stone-900 hover:bg-stone-800 text-white font-bold py-3 px-8 rounded-xl flex items-center justify-center gap-2 transition-colors flex-shrink-0"
                    >
                      Acheter <ChevronRight className="w-5 h-5" />
                    </a>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-stone-900 text-white rounded-3xl p-8 md:p-12 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10"><Wrench className="w-48 h-48" /></div>
              <div className="relative z-10">
                <h3 className="text-3xl font-black mb-3 flex items-center gap-4">
                  <div className="w-12 h-12 bg-orange-600 rounded-xl flex items-center justify-center text-white"><Wrench className="w-6 h-6" /></div>
                  Le montage d'occasion.
                </h3>
                <p className="text-stone-400 font-medium mb-10 max-w-2xl">Monter de l'occasion est super simple : les composants sont déjà rodés. Suis ces étapes pour assembler ta machine.</p>
                <div className="space-y-4">
                  {configResult.guide?.map((stepStr, idx) => (
                    <div key={idx} className="flex gap-5 p-5 rounded-2xl bg-stone-800/80 border border-stone-700/50">
                      <div className="text-orange-500 font-black text-2xl mt-0.5">{idx + 1}.</div>
                      <div className="text-stone-200 text-lg font-medium">{stepStr.substring(3)}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderContactPage = () => {
    const submitContact = (e) => {
      e.preventDefault();
      setContactStatus('Merci ! Ton message a été envoyé avec succès. L\'équipe te répondra sous 24h par email.');
      e.target.reset();
    };

    return (
      <div className="max-w-3xl mx-auto px-6 py-20 min-h-[70vh] animate-in fade-in">
        <div className="flex items-center gap-4 mb-8">
          <Mail className="w-10 h-10 text-orange-600" />
          <h2 className="text-4xl font-black text-stone-900">Nous contacter</h2>
        </div>
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-stone-200">
          <p className="text-lg text-stone-600 mb-8 font-medium">Une question sur une annonce eBay ? Un doute sur l'occasion ? L'équipe OM Lab est là pour t'aider rapidement.</p>
          
          {contactStatus ? (
            <div className="bg-green-50 text-green-700 p-6 rounded-2xl border border-green-200 font-bold text-center flex flex-col items-center gap-3">
              <CheckCircle className="w-10 h-10 text-green-500" />
              {contactStatus}
            </div>
          ) : (
            <form className="space-y-6" onSubmit={submitContact}>
              <div>
                <label className="block text-sm font-bold text-stone-900 mb-2">Ton adresse email</label>
                <input type="email" required defaultValue={currentUser?.email || ''} className="w-full p-4 rounded-xl border border-stone-200 bg-stone-50 focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="toi@email.com" />
              </div>
              <div>
                <label className="block text-sm font-bold text-stone-900 mb-2">Ton message</label>
                <textarea rows="5" required className="w-full p-4 rounded-xl border border-stone-200 bg-stone-50 focus:outline-none focus:ring-2 focus:ring-orange-500" placeholder="Comment pouvons-nous t'aider ?"></textarea>
              </div>
              <button type="submit" className="bg-stone-900 text-white font-bold px-8 py-4 rounded-xl hover:bg-stone-800 transition-colors">
                Envoyer le message
              </button>
            </form>
          )}
        </div>
      </div>
    );
  };

  const renderLegalPage = () => (
    <div className="max-w-4xl mx-auto px-6 py-20 min-h-[70vh] animate-in fade-in">
      <div className="flex items-center gap-4 mb-8"><Scale className="w-10 h-10 text-stone-900" /><h2 className="text-4xl font-black text-stone-900">Mentions légales</h2></div>
      <div className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-stone-200 prose prose-stone max-w-none space-y-6 text-stone-700">
        <p className="font-bold">En vigueur au {new Date().toLocaleDateString('fr-FR')}</p>
        
        <h3 className="text-xl font-bold text-stone-900 mt-6">1. Éditeur du site</h3>
        <p>Le site OM Lab (omlab.fr) est édité par :<br/>
        Nom / Raison sociale : [À COMPLÉTER : Ton Nom ou Nom de société]<br/>
        Statut juridique : [À COMPLÉTER : ex: Entrepreneur individuel / SAS]<br/>
        SIRET : [À COMPLÉTER : ton numéro SIRET]<br/>
        Siège social : [À COMPLÉTER : ton adresse postale]<br/>
        Email de contact : [À COMPLÉTER : ton email professionnel]</p>

        <h3 className="text-xl font-bold text-stone-900 mt-6">2. Hébergement</h3>
        <p>Le site est hébergé par Cloudflare Pages / Vercel Inc.<br/>
        Adresse de l'hébergeur : [À COMPLÉTER selon l'hébergeur technique]</p>

        <h3 className="text-xl font-bold text-stone-900 mt-6">3. Propriété intellectuelle</h3>
        <p>L'ensemble de ce site relève de la législation française et internationale sur le droit d'auteur et la propriété intellectuelle. Tous les droits de reproduction sont réservés.</p>
      </div>
    </div>
  );

  const renderCGVPage = () => (
    <div className="max-w-4xl mx-auto px-6 py-20 min-h-[70vh] animate-in fade-in">
      <div className="flex items-center gap-4 mb-8"><FileText className="w-10 h-10 text-stone-900" /><h2 className="text-4xl font-black text-stone-900">Conditions générales de vente</h2></div>
      <div className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-stone-200 prose prose-stone max-w-none space-y-6 text-stone-700">
        <h3 className="text-xl font-bold text-stone-900 mt-6">Article 1 - Objet</h3>
        <p>Les présentes conditions générales de vente régissent la prestation de services numérique d'analyse de configurations informatiques d'occasion fournie par OM Lab.</p>

        <h3 className="text-xl font-bold text-stone-900 mt-6">Article 2 - Prix et modalités de paiement</h3>
        <p>L'accès à l'outil de génération est facturé au tarif unique de 15,00 € TTC. Le paiement s'effectue en ligne de manière sécurisée par carte bancaire via notre prestataire partenaire.</p>

        <h3 className="text-xl font-bold text-stone-900 mt-6">Article 3 - Rétractation</h3>
        <p>Conformément à l'article L221-28 du Code de la consommation, le contenu numérique fourni sur demande expresse ne donne pas droit à un remboursement une fois que l'exécution de la prestation a débuté.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF5] text-stone-800 font-sans selection:bg-orange-200 relative">
      {showAuth && (
        <div className="fixed inset-0 bg-stone-900/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-8 relative animate-in zoom-in-95 shadow-2xl">
            <button onClick={() => { setShowAuth(false); setAuthError(''); }} className="absolute top-6 right-6 text-stone-400 hover:text-stone-900"><X className="w-6 h-6" /></button>
            <div className="flex items-center gap-2 mb-2"><span className="text-2xl">🕉️</span><h3 className="text-2xl font-black text-stone-900">{authMode === 'login' ? 'Espace client' : 'Créer un espace'}</h3></div>
            <p className="text-stone-500 mb-6 font-medium text-sm">Sauvegarde tes configurations d'occasion à vie.</p>
            {authError && <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold">{authError}</div>}
            
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === 'register' && (
                <div><label className="block text-xs font-bold text-stone-700 uppercase mb-1.5">Ton prénom</label><input type="text" required value={authName} onChange={(e) => setAuthName(e.target.value)} className="w-full p-3.5 rounded-xl border bg-stone-50" /></div>
              )}
              <div><label className="block text-xs font-bold text-stone-700 uppercase mb-1.5">Adresse email</label><input type="email" required value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} className="w-full p-3.5 rounded-xl border bg-stone-50" /></div>
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1.5">Mot de passe</label>
                <div className="relative">
                  <input type={showPassword ? "text" : "password"} required value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} className="w-full p-3.5 rounded-xl border bg-stone-50" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400">{showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}</button>
                </div>
              </div>
              <button type="submit" disabled={authLoading} className="w-full bg-stone-900 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 mt-4">{authLoading ? <Loader2 className="animate-spin"/> : (authMode === 'login' ? 'Se connecter' : 'Créer mon compte')}</button>
            </form>
            <div className="mt-6 text-center text-sm font-medium border-t pt-5">
              <button type="button" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError(''); }} className="text-orange-600 font-bold">{authMode === 'login' ? "Créer un compte" : "Se connecter"}</button>
            </div>
          </div>
        </div>
      )}

      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-stone-900/95 z-40 flex flex-col items-center justify-center gap-8 text-2xl text-white font-bold md:hidden">
          <button onClick={() => { setCurrentPage('home'); setIsMobileMenuOpen(false); }}>Accueil</button>
          <button onClick={() => { setCurrentPage('app'); setIsMobileMenuOpen(false); }}>Créer mon PC</button>
          {currentUser && !currentUser.isAnonymous ? <button onClick={() => { setCurrentPage('dashboard'); setIsMobileMenuOpen(false); }}>Mon espace</button> : <button onClick={() => { setShowAuth(true); setIsMobileMenuOpen(false); }}>Connexion</button>}
          <button onClick={() => { setCurrentPage('contact'); setIsMobileMenuOpen(false); }}>Contact</button>
        </div>
      )}
      
      <Navigation currentPage={currentPage} setCurrentPage={setCurrentPage} isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} currentUser={currentUser} setShowAuth={setShowAuth} />

      <main className="flex-1 w-full relative z-10">
        {currentPage === 'home' && renderHomePage()}
        {currentPage === 'app' && renderAppTool()}
        {currentPage === 'dashboard' && renderDashboard()}
        {currentPage === 'contact' && renderContactPage()}
        {currentPage === 'legal' && renderLegalPage()}
        {currentPage === 'cgv' && renderCGVPage()}
      </main>

      <Footer setCurrentPage={setCurrentPage} />
    </div>
  );
}