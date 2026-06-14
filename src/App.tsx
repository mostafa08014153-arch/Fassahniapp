/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import {
  Coffee,
  Laptop,
  Utensils,
  Compass,
  Car,
  Plus,
  Heart,
  User,
  MapPin,
  Star,
  Filter,
  Search,
  Share2,
  Check,
  X,
  FileText,
  Sparkles,
  Clock,
  Phone,
  ShieldCheck,
  AlertCircle,
  ThumbsUp,
  Map,
  Trash2,
  Bell,
  ChevronLeft,
  Languages,
  Sun,
  Moon,
  Workflow,
  Info,
  Layers,
  Shield,
  Coins,
  TrendingUp,
  ExternalLink,
  CheckCircle,
  AlertTriangle,
  Lightbulb,
  Bookmark,
  Camera,
  Image
} from "lucide-react";

import { MOCK_PLACES, POPULAR_AREAS } from "./data/mockPlaces";
import { AppLogo } from "./components/AppLogo";
import { Place, PlaceCategory, BudgetRange, Review, PlaceAttributes } from "./types";

import { db, auth, isFirebaseConfigured, handleFirestoreError, OperationType } from "./lib/firebase";
import { 
  collection, 
  onSnapshot, 
  setDoc, 
  doc, 
  updateDoc,
  writeBatch,
  query,
  where,
  getDoc,
  getDocs,
  deleteDoc
} from "firebase/firestore";
import { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, User as FirebaseUser, signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";

export default function App() {
  // Locale state
  const [lang, setLang] = useState<"ar" | "en">("ar");
  // Light/Dark theme strictly inside the mobile emulator iframe for design fidelity
  const [phoneTheme, setPhoneTheme] = useState<"dark" | "light">("dark");

  // Real Firebase States
  const [fbUser, setFbUser] = useState<FirebaseUser | null>(null);
  const [fbLoading, setFbLoading] = useState(isFirebaseConfigured);
  // Default to null to ensure perfect real login integration with Google and Facebook as requested
  const [mockUser, setMockUser] = useState<{ displayName: string; email: string; photoURL: string; uid: string } | null>(null);

  const currentUser = fbUser || mockUser;

  // Premium App Splash Screen controller
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  // Real-time synced Firestore user profile
  const [userProfile, setUserProfile] = useState<any | null>(null);
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [newBioInput, setNewBioInput] = useState("");

  // Track liked place IDs
  const [likedPlaces, setLikedPlaces] = useState<string[]>(["p1"]);

  // Email/Password login state additions
  const [authMethod, setAuthMethod] = useState<"social" | "email">("social");
  const [isSignUp, setIsSignUp] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [usernameInput, setUsernameInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [authEmailLoading, setAuthEmailLoading] = useState(false);

  // Blocked interaction triggers
  const [showAuthWarning, setShowAuthWarning] = useState(false);
  const [authWarningReason, setAuthWarningReason] = useState<"like" | "comment" | "add_place" | "">("");

  // App Simulator variables
  const [places, setPlaces] = useState<Place[]>(MOCK_PLACES);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(MOCK_PLACES[0]);
  const [activeCategory, setActiveCategory] = useState<PlaceCategory | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedArea, setSelectedArea] = useState<string>("any");
  const [budgetFilter, setBudgetFilter] = useState<BudgetRange | "any">("any");
  const [showFilterModal, setShowFilterModal] = useState(false);
  
  // Custom user profile data simulation
  const [savedIds, setSavedIds] = useState<string[]>(["p1", "p5"]);
  const [userLikesCount, setUserLikesCount] = useState<Record<string, boolean>>({});
  const [notifications, setNotifications] = useState([
    { id: "n1", textAr: "تمت الموافقة على اقتراحك لمكان 'مطعم زوبة'!", textEn: "Your place 'Zooba' has been approved!", time: "2h ago", unread: true },
    { id: "n2", textAr: "أحمد الملاح أعجب برأيك في كافيه جرانيتا.", textEn: "Ahmed liked your review on Granita.", time: "1d ago", unread: false }
  ]);
  const [showNotifications, setShowNotifications] = useState(false);

  // App Navigation tab
  const [activeTab, setActiveTab] = useState<"home" | "discover" | "lists" | "profile" | "add" | "admin">("home");
  const [showPlaceDetailsInsideApp, setShowPlaceDetailsInsideApp] = useState(false);

  // Discovery Generator Form States
  const [genCategory, setGenCategory] = useState<PlaceCategory | "any">("any");
  const [genArea, setGenArea] = useState<string>("any");
  const [genBudget, setGenBudget] = useState<BudgetRange | "any">("any");
  const [genStyle, setGenStyle] = useState<"friends" | "solo" | "family" | "any">("any");
  const [genIndoor, setGenIndoor] = useState<"indoor" | "outdoor" | "any">("any");
  const [genCustomPrompt, setGenCustomPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationResult, setGenerationResult] = useState<any | null>(null);
  const [shareSuccess, setShareSuccess] = useState(false);

  // Image Upload Refs and States
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [selectedImageFile, setSelectedImageFile] = useState<string | null>(null);

  // Maps Picker States
  const [showMiniMap, setShowMiniMap] = useState(false);
  const [mapCoordinates, setMapCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [isCustomArea, setIsCustomArea] = useState(false);

  // Review Submissions
  const [newReviewText, setNewReviewText] = useState("");
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Add Place form
  const [addForm, setAddForm] = useState({
    name: "",
    nameEn: "",
    category: PlaceCategory.CAFES,
    governorate: "القاهرة",
    governorateEn: "Cairo",
    area: POPULAR_AREAS[0].name,
    areaEn: POPULAR_AREAS[0].nameEn,
    priceRange: BudgetRange.MODERATE,
    description: "",
    descriptionEn: "",
    address: "",
    addressEn: "",
    openingHours: "9:00 AM - 12:00 AM",
    contactNumber: "",
    googleMapsUrl: "",
    coverImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=80",
  });
  const [addAttributes, setAddAttributes] = useState<PlaceAttributes>({
    parkingAvailable: true,
    familyFriendly: true,
    suitableForWork: false,
    smokingArea: true,
    nonSmokingArea: true,
    wifiAvailable: true,
    outdoorSeating: true,
    petFriendly: false,
    deliveryAvailable: false
  });
  const [newPlaceSubmitting, setNewPlaceSubmitting] = useState(false);
  const [newPlaceSuccess, setNewPlaceSuccess] = useState(false);

  // Submissions for Admin Panel (fetched from server or kept in state)
  const [adminSubmissions, setAdminSubmissions] = useState<any[]>([]);

  // === Firebase Listeners ===
  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      setFbLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFbUser(user);
      setFbLoading(false);
      if (user) {
        // Automatically check/provision user profile document in Firestore
        const userDocRef = doc(db, "users", user.uid);
        try {
          const userSnap = await getDoc(userDocRef);
          const isMostafa = user.email === "mostafa08014153@gmail.com";
          if (!userSnap.exists()) {
            await setDoc(userDocRef, {
              uid: user.uid,
              username: user.displayName || user.email?.split("@")[0] || "مستكشف",
              email: user.email || "",
              profilePic: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`,
              bio: isMostafa 
                ? "مؤسس وقائد منصة فسحني التفاعلية واستكشاف المعالم المتميزة."
                : "عاشق لفسحني واستكشاف الأماكن الجديدة والأنشطة المميزة في مصر!",
              role: isMostafa ? "admin" : "user",
              savedPlaceIds: [],
              contributionsCount: 0,
              likesReceived: 0,
              createdAt: new Date().toISOString()
            });
            console.log("Created custom Firestore profile doc for:", user.email);
          } else if (isMostafa && userSnap.data()?.role !== "admin") {
            await updateDoc(userDocRef, {
              role: "admin"
            });
            console.log("Upgraded existing custom profile role to admin for:", user.email);
          }
        } catch (e) {
          console.error("Error managing user profile document in Firestore:", e);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Listen to the active user's Firestore profile metadata dynamically
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !fbUser) {
      setUserProfile(null);
      return;
    }
    const unsubscribe = onSnapshot(doc(db, "users", fbUser.uid), (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setUserProfile(data);
        setNewBioInput(data.bio || "");
      }
    }, (error) => {
      console.warn("User profile details listener error:", error);
    });
    return () => unsubscribe();
  }, [fbUser]);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;

    const q = query(collection(db, "places"), where("approved", "==", true));
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      if (snapshot.empty) {
        console.log("Firestore places list is empty - configuring mockup fallback...");
        setPlaces(MOCK_PLACES);
        setSelectedPlace((current) => {
          if (!current) return MOCK_PLACES[0];
          const found = MOCK_PLACES.find((p) => p.id === current.id);
          return found || MOCK_PLACES[0];
        });

        // Auto-seed only if current user is admin/owner to prevent guest authorization errors
        const isAuthorizedToSeed = 
          (userProfile && userProfile.role === "admin") || 
          (fbUser && fbUser.email === "mostafa08014153@gmail.com");

        if (isAuthorizedToSeed) {
          console.log("Logged-in user is admin/owner - initiating auto-population of premium spots...");
          try {
            const batch = writeBatch(db);
            MOCK_PLACES.forEach((p) => {
              const docRef = doc(db, "places", p.id);
              batch.set(docRef, { ...p, approved: true });
            });
            await batch.commit();
            console.log("Successfully auto-populated premium spots in Firestore!");
          } catch (err) {
            console.error("Failed to auto-populate premium spots in Firestore:", err);
          }
        }
      } else {
        const list: Place[] = [];
        snapshot.forEach((d) => {
          list.push(d.data() as Place);
        });
        setPlaces(list);
        setSelectedPlace((current) => {
          if (!current) return list[0];
          const found = list.find((p) => p.id === current.id);
          return found || list[0];
        });
      }
    }, (error) => {
      console.warn("Firestore places query listener warning:", error);
    });

    return () => unsubscribe();
  }, [userProfile, currentUser]);

  useEffect(() => {
    if (!isFirebaseConfigured || !db || !selectedPlace) return;

    const unsubscribe = onSnapshot(collection(db, "places", selectedPlace.id, "reviews"), (snapshot) => {
      const revs: Review[] = [];
      snapshot.forEach((d) => {
        revs.push(d.data() as Review);
      });
      const sorted = revs.sort((a, b) => b.id.localeCompare(a.id));
      setSelectedPlace((current) => {
        if (!current || current.id !== selectedPlace.id) return current;
        return {
          ...current,
          reviews: sorted
        };
      });
    }, (error) => {
      console.warn("Firestore reviews subcollection listener warning:", error);
    });

    return () => unsubscribe();
  }, [selectedPlace?.id]);

  const handleSignInWithGoogle = async () => {
    if (isFirebaseConfigured && auth) {
      try {
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
        setShowAuthWarning(false);
      } catch (err) {
        console.error("Google Auth popup failed:", err);
      }
    } else {
      // High fidelity Simulated Google Login
      setMockUser({
        displayName: "mostafa0801",
        email: "mostafa08014153@gmail.com",
        photoURL: "https://api.dicebear.com/7.x/avataaars/svg?seed=Mostafa",
        uid: "mock_google_123"
      });
      setShowAuthWarning(false);
    }
  };

  const handleSignInWithFacebook = async () => {
    if (isFirebaseConfigured && auth) {
      try {
        const { FacebookAuthProvider } = await import("firebase/auth");
        const provider = new FacebookAuthProvider();
        await signInWithPopup(auth, provider);
        setShowAuthWarning(false);
      } catch (err) {
        console.error("Facebook Auth popup failed:", err);
      }
    } else {
      // High fidelity Simulated Facebook Login
      setMockUser({
        displayName: lang === "ar" ? "مصطفى يونس" : "Mostafa Younis",
        email: "mostafa08014153@gmail.com",
        photoURL: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80",
        uid: "mock_fb_123"
      });
      setShowAuthWarning(false);
    }
  };

  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    
    if (!emailInput || !passwordInput) {
      setAuthError(lang === "ar" ? "برجاء كتابة البريد الإلكتروني وكلمة المرور" : "Please enter both email and password");
      return;
    }
    
    if (isSignUp && !usernameInput) {
      setAuthError(lang === "ar" ? "برجاء كتابة الاسم الشخصي" : "Please enter your name");
      return;
    }
    
    setAuthEmailLoading(true);
    
    if (isFirebaseConfigured && auth && db) {
      try {
        if (isSignUp) {
          // Register with Email/Password
          const userCredential = await createUserWithEmailAndPassword(auth, emailInput, passwordInput);
          const user = userCredential.user;
          
          // Profile is handled via the onAuthStateChanged listener, but let's push the display name
          // to make sure it's set right away.
          const { updateProfile } = await import("firebase/auth");
          await updateProfile(user, { displayName: usernameInput });
          
          // Force profile initialization
          const userDocRef = doc(db, "users", user.uid);
          const isMostafa = emailInput.toLowerCase() === "mostafa08014153@gmail.com";
          await setDoc(userDocRef, {
            uid: user.uid,
            username: usernameInput,
            email: user.email || emailInput,
            profilePic: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`,
            bio: isMostafa 
              ? "مؤسس وقائد منصة فسحني التفاعلية واستكشاف المعالم المتميزة."
              : "عاشق لفسحني واستكشاف الأماكن الجديدة والأنشطة المميزة في مصر!",
            role: isMostafa ? "admin" : "user",
            savedPlaceIds: [],
            contributionsCount: 0,
            likesReceived: 0,
            createdAt: new Date().toISOString()
          });
        } else {
          // Login with Email/Password
          await signInWithEmailAndPassword(auth, emailInput, passwordInput);
        }
        setShowAuthWarning(false);
        // Clear forms
        setEmailInput("");
        setPasswordInput("");
        setUsernameInput("");
      } catch (err: any) {
        console.error("Email auth operation failed:", err);
        // Map some common Firebase Auth errors to readable Arabic messages
        const errorCode = err.code || "";
        if (errorCode === "auth/user-not-found" || errorCode === "auth/wrong-password" || errorCode === "auth/invalid-credential") {
          setAuthError(lang === "ar" ? "البريد الإلكتروني أو كلمة المرور غير صحيحة" : "Incorrect email or password");
        } else if (errorCode === "auth/email-already-in-use") {
          setAuthError(lang === "ar" ? "هذا البريد الإلكتروني مسجل بالفعل" : "Email is already in use");
        } else if (errorCode === "auth/invalid-email") {
          setAuthError(lang === "ar" ? "عنوان بريد إلكتروني غير صالح" : "Invalid email address");
        } else if (errorCode === "auth/weak-password") {
          setAuthError(lang === "ar" ? "كلمة المرور ضعيفة جداً (يجب أن لا تقل عن 6 أحرف)" : "Weak password (must be at least 6 characters)");
        } else {
          setAuthError(err.message || (lang === "ar" ? "فشلت العملية، يرجى المحاولة مرة أخرى" : "Operation failed, please try again"));
        }
      } finally {
        setAuthEmailLoading(false);
      }
    } else {
      // Offline/Local Simulated Login
      setAuthError("");
      const isMostafa = emailInput.toLowerCase() === "mostafa08014153@gmail.com";
      setMockUser({
        displayName: isSignUp ? usernameInput : (isMostafa ? "mostafa0801" : "مستكشف عادي"),
        email: emailInput.toLowerCase(),
        photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${emailInput}`,
        uid: isMostafa ? "mock_admin_uid" : "mock_user_" + Date.now()
      });
      setShowAuthWarning(false);
      setAuthMethod("social");
      setAuthEmailLoading(false);
      setEmailInput("");
      setPasswordInput("");
      setUsernameInput("");
    }
  };

  const handleSignOut = async () => {
    if (isFirebaseConfigured && auth) {
      try {
        await signOut(auth);
      } catch (err) {
        console.error("Sign-out failed:", err);
      }
    }
    setMockUser(null);
    setActiveTab("home");
  };

  const handleUpdateBio = async () => {
    if (isFirebaseConfigured && db && fbUser) {
      try {
        const userDocRef = doc(db, "users", fbUser.uid);
        await updateDoc(userDocRef, {
          bio: newBioInput
        });
        setIsEditingBio(false);
        alert(lang === "ar" ? "تم تحديث النبذة الشخصية بنجاح!" : "Bio updated successfully!");
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${fbUser.uid}`);
      }
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [userProfile?.role]);

  const fetchSubmissions = async () => {
    if (isFirebaseConfigured && db) {
      if (userProfile?.role !== "admin") {
        setAdminSubmissions([]);
        return;
      }
      try {
        const q = query(collection(db, "places"), where("approved", "==", false));
        const snap = await getDocs(q);
        const list: any[] = [];
        snap.forEach((doc) => {
          list.push({
            id: doc.id,
            status: "pending",
            ...doc.data()
          });
        });
        setAdminSubmissions(list);
      } catch (err) {
        console.error("Error fetching Firestore unapproved spots (make sure you are logged in as admin):", err);
      }
      return;
    }

    try {
      const res = await fetch("/api/submissions");
      if (res.ok) {
        const data = await res.json();
        setAdminSubmissions(data);
      }
    } catch (e) {
      console.error("Error fetching submissions:", e);
    }
  };

  // Quick state overrides
  const handleApproveSubmission = async (id: string, submission: any) => {
    if (isFirebaseConfigured && db) {
      try {
        const placeRef = doc(db, "places", id);
        await updateDoc(placeRef, {
          approved: true
        });
        await fetchSubmissions();
        alert(lang === "ar" ? "تم الموافقة بنجاح ونشر المكان!" : "Approved and published successfully!");
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `places/${id}`);
      }
      return;
    }

    try {
      const res = await fetch(`/api/submissions/${id}/approve`, { method: "POST" });
      if (res.ok) {
        // Add to main place list
        const newPlace: Place = {
          id: `approved_${Date.now()}`,
          name: submission.name,
          nameEn: submission.nameEn || submission.name,
          category: submission.category,
          governorate: submission.governorate,
          governorateEn: submission.governorateEn,
          area: submission.area,
          areaEn: submission.areaEn,
          rating: 4.5,
          googleMapsUrl: submission.googleMapsUrl || "https://maps.google.com",
          description: submission.description,
          descriptionEn: submission.descriptionEn || submission.description,
          address: submission.address,
          addressEn: submission.addressEn || submission.address,
          openingHours: submission.openingHours,
          openingHoursEn: submission.openingHours,
          contactNumber: submission.contactNumber || "N/A",
          coverImage: submission.coverImage,
          images: [submission.coverImage],
          priceRange: submission.priceRange,
          attributes: submission.attributes || addAttributes,
          reviews: [],
          approved: true
        };
        setPlaces([newPlace, ...places]);
        fetchSubmissions();
        alert(lang === "ar" ? "تم الموافقة بنجاح ونشر المكان!" : "Approved and published successfully!");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRejectSubmission = async (id: string) => {
    if (isFirebaseConfigured && db) {
      try {
        const placeRef = doc(db, "places", id);
        await deleteDoc(placeRef);
        await fetchSubmissions();
        alert(lang === "ar" ? "تم رفض وإلغاء الاقتراح بنجاح!" : "Proposal rejected and deleted successfully!");
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `places/${id}`);
      }
      return;
    }

    try {
      const res = await fetch(`/api/submissions/${id}/reject`, { method: "POST" });
      if (res.ok) {
        fetchSubmissions();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Call Outing Generator API
  const handleGenerateOuting = async () => {
    setIsGenerating(true);
    setGenerationResult(null);
    try {
      const res = await fetch("/api/generate-outing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: genCategory === "any" ? "" : genCategory,
          area: genArea === "any" ? "" : genArea,
          budget: genBudget === "any" ? "" : genBudget,
          style: genStyle === "any" ? "" : genStyle,
          indoorOutdoor: genIndoor === "any" ? "" : genIndoor,
          promptText: genCustomPrompt
        })
      });
      const data = await res.json();
      if (data.success) {
        setGenerationResult(data.recommendation);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  // Share configured outage details
  const handleShareOuting = async () => {
    if (!generationResult) return;
    const isAr = lang === "ar";
    
    let shareText = "";
    if (isAr) {
      shareText = `✨ خروجة بطل مقترحة من تطبيق فسحني الذكي! 🧭\n\n📌 الخروجة: ${generationResult.name}\n\n📝 التفاصيل:\n${generationResult.description}\n\n`;
      if (generationResult.itinerary && generationResult.itinerary.length > 0) {
        shareText += `📍 جدول اليوم المقترح:\n`;
        generationResult.itinerary.forEach((it: string, idx: number) => {
          shareText += `  ${idx + 1}- ${it}\n`;
        });
        shareText += `\n`;
      }
      if (generationResult.tips) {
        shareText += `💡 نصيحة فسحني الذكية: ${generationResult.tips}\n\n`;
      }
      if (generationResult.estimatedCost) {
        shareText += `💰 التكلفة المقدرة: ${generationResult.estimatedCost}\n\n`;
      }
      shareText += `📲 خطط لخروجاتك وصمم يومك المفضل مع فسحني بذكاء! ✨`;
    } else {
      shareText = `✨ Plotted a tailored outing on Fassahni App! 🧭\n\n📌 Outing: ${generationResult.name}\n\n📝 Details:\n${generationResult.description}\n\n`;
      if (generationResult.itinerary && generationResult.itinerary.length > 0) {
        shareText += `📍 Suggested Timeline:\n`;
        generationResult.itinerary.forEach((it: string, idx: number) => {
          shareText += `  ${idx + 1}. ${it}\n`;
        });
        shareText += `\n`;
      }
      if (generationResult.tips) {
        shareText += `💡 Fassahni Special Tip: ${generationResult.tips}\n\n`;
      }
      if (generationResult.estimatedCost) {
        shareText += `💰 Estimated Cost: ${generationResult.estimatedCost}\n\n`;
      }
      shareText += `📲 Plan your own custom outings beautifully on Fassahni! ✨`;
    }

    try {
      if (navigator.share) {
        await navigator.share({
          title: isAr ? "خروجة بطل مع فسحني" : "Tailored Outing on Fassahni",
          text: shareText,
        });
      } else {
        await navigator.clipboard.writeText(shareText);
        setShareSuccess(true);
        setTimeout(() => setShareSuccess(false), 3000);
      }
    } catch (err) {
      console.warn("Share or clipboard write failed", err);
      try {
        await navigator.clipboard.writeText(shareText);
        setShareSuccess(true);
        setTimeout(() => setShareSuccess(false), 3000);
      } catch (clipErr) {
        console.error("Clipboard fallback failed", clipErr);
      }
    }
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setSelectedImageFile(base64String);
        setAddForm(prev => ({ ...prev, coverImage: base64String }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit place
  const handleAddPlaceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentUser) {
      setAuthWarningReason("add_place");
      setShowAuthWarning(true);
      return;
    }

    setNewPlaceSubmitting(true);

    if (isFirebaseConfigured && db && auth?.currentUser) {
      try {
        const placeId = `place_${Date.now()}`;
        const newDocRef = doc(db, "places", placeId);
        
        const payload = {
          id: placeId,
          name: addForm.name,
          nameEn: addForm.nameEn || addForm.name,
          category: addForm.category,
          governorate: addForm.governorate,
          governorateEn: addForm.governorateEn,
          area: addForm.area,
          areaEn: addForm.areaEn,
          rating: 4.5,
          googleMapsUrl: addForm.googleMapsUrl || "https://maps.google.com",
          description: addForm.description,
          descriptionEn: addForm.descriptionEn || addForm.description,
          address: addForm.address,
          addressEn: addForm.addressEn || addForm.address,
          openingHours: addForm.openingHours,
          openingHoursEn: addForm.openingHours,
          contactNumber: addForm.contactNumber || "N/A",
          coverImage: addForm.coverImage,
          images: [addForm.coverImage],
          priceRange: addForm.priceRange,
          attributes: addAttributes,
          approved: false, // matches firestore.rules unapproved state
          authorId: auth?.currentUser?.uid || "anonymous",
          createdAt: new Date().toISOString()
        };

        await setDoc(newDocRef, payload);
        
        setNewPlaceSuccess(true);
        setIsCustomArea(false);
        setTimeout(() => {
          setNewPlaceSuccess(false);
          setAddForm({
            name: "",
            nameEn: "",
            category: PlaceCategory.CAFES,
            governorate: "القاهرة",
            governorateEn: "Cairo",
            area: POPULAR_AREAS[0].name,
            areaEn: POPULAR_AREAS[0].nameEn,
            priceRange: BudgetRange.MODERATE,
            description: "",
            descriptionEn: "",
            address: "",
            addressEn: "",
            openingHours: "9:00 AM - 12:00 AM",
            contactNumber: "",
            googleMapsUrl: "",
            coverImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=80",
          });
          setActiveTab("home");
        }, 3000);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `places`);
      } finally {
        setNewPlaceSubmitting(false);
      }
      return;
    }

    // Fallback & Local Simulated Session Mode:
    try {
      const placeId = `mock_place_${Date.now()}`;
      const payload: Place = {
        id: placeId,
        name: addForm.name,
        nameEn: addForm.nameEn || addForm.name,
        category: addForm.category,
        governorate: addForm.governorate,
        governorateEn: addForm.governorateEn || addForm.governorate,
        area: addForm.area,
        areaEn: addForm.areaEn || addForm.area,
        rating: 4.5,
        googleMapsUrl: addForm.googleMapsUrl || "https://maps.google.com",
        description: addForm.description,
        descriptionEn: addForm.descriptionEn || addForm.description,
        address: addForm.address,
        addressEn: addForm.addressEn || addForm.address,
        openingHours: addForm.openingHours,
        openingHoursEn: addForm.openingHours,
        contactNumber: addForm.contactNumber || "N/A",
        coverImage: addForm.coverImage,
        images: [addForm.coverImage],
        priceRange: addForm.priceRange,
        attributes: addAttributes,
        reviews: [],
        approved: true, // Autoapprove in local simulated/development session for instant results
        authorId: currentUser?.uid || "mock_user",
        likesCount: 0,
        likedByList: []
      };

      // Add to local state list immediately
      setPlaces(prev => [payload, ...prev]);

      // Call simulated endpoint
      await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      setNewPlaceSuccess(true);
      setIsCustomArea(false);
      setTimeout(() => {
        setNewPlaceSuccess(false);
        setAddForm({
          name: "",
          nameEn: "",
          category: PlaceCategory.CAFES,
          governorate: "القاهرة",
          governorateEn: "Cairo",
          area: POPULAR_AREAS[0].name,
          areaEn: POPULAR_AREAS[0].nameEn,
          priceRange: BudgetRange.MODERATE,
          description: "",
          descriptionEn: "",
          address: "",
          addressEn: "",
          openingHours: "9:00 AM - 12:00 AM",
          contactNumber: "",
          googleMapsUrl: "",
          coverImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=80",
        });
        setActiveTab("home");
      }, 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setNewPlaceSubmitting(false);
    }
  };

  // Add review to current detail place
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewText.trim()) return;
    if (!selectedPlace) return;

    if (!currentUser) {
      setAuthWarningReason("comment");
      setShowAuthWarning(true);
      return;
    }

    const finalName = currentUser?.displayName || (currentUser?.email ? currentUser.email.split("@")[0] : null) || (lang === "ar" ? "أنت (عميل)" : "You (Guest)");
    const finalAvatar = currentUser?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${finalName}`;

    const newRev: Review = {
      id: `rev_${Date.now()}`,
      authorName: finalName,
      authorAvatar: finalAvatar,
      rating: newReviewRating,
      text: newReviewText,
      date: new Date().toISOString().split("T")[0],
      likesCount: 0,
      likedByList: []
    };

    if (isFirebaseConfigured && db && auth?.currentUser) {
      try {
        const reviewRef = doc(db, "places", selectedPlace.id, "reviews", newRev.id);
        await setDoc(reviewRef, {
          ...newRev,
          authorId: auth.currentUser.uid
        });

        // Also update the average rating on the place doc itself if the user is authorized/admin
        // or just update it reactively client-side. Let's write to places top level if authorized:
        try {
          const newAvgRating = Number(((selectedPlace.rating * selectedPlace.reviews.length + newReviewRating) / (selectedPlace.reviews.length + 1)).toFixed(1));
          await updateDoc(doc(db, "places", selectedPlace.id), {
            rating: newAvgRating
          });
        } catch (avgErr) {
          console.log("Could not update place rating field on Firestore, update reviews subcol only:", avgErr);
        }

        setNewReviewText("");
        setReviewSuccess(true);
        setTimeout(() => setReviewSuccess(false), 2500);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `places/${selectedPlace.id}/reviews/${newRev.id}`);
      }
    } else {
      const updatedPlace = {
        ...selectedPlace,
        reviews: [newRev, ...selectedPlace.reviews],
        rating: Number(((selectedPlace.rating * selectedPlace.reviews.length + newReviewRating) / (selectedPlace.reviews.length + 1)).toFixed(1))
      };

      setPlaces(places.map(p => p.id === selectedPlace.id ? updatedPlace : p));
      setSelectedPlace(updatedPlace);
      setNewReviewText("");
      setReviewSuccess(true);
      setTimeout(() => setReviewSuccess(false), 2500);
    }
  };

  // Toggle favorite
  const toggleSavePlace = (id: string) => {
    if (savedIds.includes(id)) {
      setSavedIds(savedIds.filter(x => x !== id));
    } else {
      setSavedIds([...savedIds, id]);
    }
  };

  // Toggle place like
  const handleLikePlace = async (placeId: string) => {
    if (!currentUser) {
      setAuthWarningReason("like");
      setShowAuthWarning(true);
      return;
    }

    const isLiked = likedPlaces.includes(placeId);
    let updatedLiked: string[];
    if (isLiked) {
      updatedLiked = likedPlaces.filter(id => id !== placeId);
    } else {
      updatedLiked = [...likedPlaces, placeId];
    }
    setLikedPlaces(updatedLiked);

    // Update places state on the fly
    const updatedPlaces = places.map(p => {
      if (p.id === placeId) {
        // dynamic defaults starting to look realistic based on rating if undefined
        const currentLikes = p.likesCount ?? Math.floor(p.rating * 10) + 12;
        return {
          ...p,
          likesCount: isLiked ? Math.max(0, currentLikes - 1) : currentLikes + 1
        };
      }
      return p;
    });
    setPlaces(updatedPlaces);

    if (selectedPlace?.id === placeId) {
      const currentLikes = selectedPlace.likesCount ?? Math.floor(selectedPlace.rating * 10) + 12;
      setSelectedPlace({
        ...selectedPlace,
        likesCount: isLiked ? Math.max(0, currentLikes - 1) : currentLikes + 1
      });
    }

    // Synchronize to Firestore if configured
    if (isFirebaseConfigured && db) {
      try {
        const placeRef = doc(db, "places", placeId);
        const targetPlace = updatedPlaces.find(p => p.id === placeId);
        if (targetPlace) {
          await updateDoc(placeRef, {
            likesCount: targetPlace.likesCount
          });
        }
      } catch (err) {
        console.warn("Could not synchronize place like counts to Firestore:", err);
      }
    }
  };

  // Toggle like review
  const handleLikeReview = (reviewId: string) => {
    if (!selectedPlace) return;
    const isLiked = userLikesCount[reviewId];
    
    const updatedReviews = selectedPlace.reviews.map(r => {
      if (r.id === reviewId) {
        return {
          ...r,
          likesCount: isLiked ? r.likesCount - 1 : r.likesCount + 1
        };
      }
      return r;
    });

    setUserLikesCount({
      ...userLikesCount,
      [reviewId]: !isLiked
    });

    const updatedPlace = {
      ...selectedPlace,
      reviews: updatedReviews
    };

    setPlaces(places.map(p => p.id === selectedPlace.id ? updatedPlace : p));
    setSelectedPlace(updatedPlace);
  };

  // Filtered places listed on home
  const filteredPlaces = places.filter(place => {
    const matchesSearch = 
      place.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      place.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      place.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      place.area.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesCategory = activeCategory === "all" || place.category === activeCategory;
    const matchesArea = selectedArea === "any" || place.area === selectedArea;
    const matchesBudget = budgetFilter === "any" || place.priceRange === budgetFilter;

    return matchesSearch && matchesCategory && matchesArea && matchesBudget;
  });

  const getPriceBadge = (range: BudgetRange) => {
    switch (range) {
      case BudgetRange.ECONOMIC: return "£";
      case BudgetRange.MODERATE: return "££";
      case BudgetRange.PREMIUM: return "£££";
    }
  };

  // Custom visual assets inside the theme
  const categoriesList = [
    { key: PlaceCategory.CAFES, icon: "☕", labelAr: "كافيهات", labelEn: "Cafes" },
    { key: PlaceCategory.WORKSPACES, icon: "💻", labelAr: "Workspaces", labelEn: "Workspaces" },
    { key: PlaceCategory.RESTAURANTS, icon: "🍔", labelAr: "مطاعم", labelEn: "Restaurants" },
    { key: PlaceCategory.OPEN_PLACES, icon: "🌳", labelAr: "أماكن مفتوحة", labelEn: "Outdoors" },
    { key: PlaceCategory.ON_THE_ROAD, icon: "🛣️", labelAr: "على الطريق", labelEn: "On the Road" },
  ];

  const attributeLabels = {
    parkingAvailable: { ar: "ركن سيارات", en: "Parking", icon: Car },
    familyFriendly: { ar: "عائلي", en: "Family Friendly", icon: User },
    suitableForWork: { ar: "مناسب للمذاكرة", en: "Work Friendly", icon: Laptop },
    smokingArea: { ar: "منطقة مدخنين", en: "Smoking Section", icon: Coffee },
    nonSmokingArea: { ar: "منطقة لغير المدخنين", en: "Non-Smoking", icon: Coffee },
    wifiAvailable: { ar: "واي فاي سريع", en: "Wi-Fi", icon: Laptop },
    outdoorSeating: { ar: "جلسة خارجية", en: "Outdoor Seating", icon: Compass },
    petFriendly: { ar: "صديق للحيوانات", en: "Pet Friendly", icon: Compass },
    deliveryAvailable: { ar: "توصيل متوفر", en: "Delivery", icon: Car }
  };

  return (
    <div id="fassahni-container" className={`flex flex-col min-h-screen font-sans overflow-x-hidden relative transition-colors duration-300 ${
      phoneTheme === "dark" 
        ? "bg-[#070913] text-white" 
        : "bg-slate-50 text-slate-800"
    }`} dir={lang === "ar" ? "rtl" : "ltr"}>
      
      {/* 🧭 PREMIUM APP SPLASH SCREEN */}
      {showSplash && (
        <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#070913] text-white select-none">
          {/* Splash background gradients */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute top-1/4 left-1/4 w-[120%] h-[60%] rounded-full bg-rose-500/10 blur-[150px] animate-pulse"></div>
            <div className="absolute bottom-1/4 right-1/4 w-[120%] h-[60%] rounded-full bg-indigo-500/10 blur-[150px] animate-pulse" style={{ animationDelay: "1s" }}></div>
          </div>

          <div className="relative flex flex-col items-center text-center px-6 max-w-sm">
            {/* Massive Glowing Logo inside Splash only */}
            <div className="relative mb-6 transform hover:scale-105 transition-transform duration-500 cursor-pointer">
              <div className="absolute -inset-2 rounded-[24%] bg-gradient-to-r from-rose-500 to-amber-500 blur-xl opacity-30 animate-pulse"></div>
              <AppLogo size="xl" className="w-32 h-32 shadow-2xl relative z-10 animate-pulse" />
            </div>

            <h1 className="text-4xl font-extrabold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-pink-500 to-amber-400 mb-2">
              {lang === "ar" ? "فسحني" : "Fassahni"}
            </h1>
            <p className="text-xs text-white/40 uppercase tracking-widest font-mono font-bold mb-4">
              {lang === "ar" ? "دليلك الذكي للخروجات" : "Your Smart Outing Guide"}
            </p>

            <p className="text-sm text-white/70 leading-relaxed max-w-[280px] font-medium">
              {lang === "ar" 
                ? "استكشف أفضل الكافيهات، مساحات العمل والأماكن الترفيهية في مصر 🧭" 
                : "Discover the best cafes, workspaces and entertainment spots in Egypt 🧭"}
            </p>

            <div className="mt-8 flex flex-col items-center gap-3">
              <div className="flex items-center gap-1.5 justify-center">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-bounce" style={{ animationDelay: "0ms" }}></span>
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-bounce" style={{ animationDelay: "150ms" }}></span>
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-bounce" style={{ animationDelay: "300ms" }}></span>
              </div>
              <span className="text-[10px] text-white/30 font-mono tracking-widest font-bold">
                {lang === "ar" ? "جاري تجهيز عالمك المفضل..." : "SYNCING YOUR PREFERENCES..."}
              </span>
            </div>
          </div>

          {/* Footer branding details */}
          <div className="absolute bottom-10 flex flex-col items-center gap-1 text-[9px] text-white/20 font-bold tracking-widest font-mono">
            <span>VERSION 2.4.0 (REAL FIREBASE PLATFORM)</span>
            <span>DEVELOPED BY MOSTAFA YOUNIS</span>
          </div>
        </div>
      )}
      
      {/* Background Mesh Gradients */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-[30%] bg-gradient-to-b from-[#131b3d]/40 to-transparent"></div>
        <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-rose-500/10 blur-[130px] animate-pulse"></div>
        <div className="absolute -bottom-[10%] -right-[15%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[130px] animate-pulse" style={{ animationDelay: "2s" }}></div>
      </div>

      {/* 🌟 PREMIUM RESPONSIVE DESKTOP HEADER (Visible only on md screens and up) */}
      <header className={`hidden md:block sticky top-0 shrink-0 w-full z-30 transition border-b backdrop-blur-md ${
        phoneTheme === "dark" ? "border-white/5 bg-slate-950/80" : "border-slate-200/80 bg-white/85"
      }`}>
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between">
          
          {/* Logo brand */}
          <div 
            onClick={() => {
              setActiveTab("home");
              setShowPlaceDetailsInsideApp(false);
            }} 
            className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 transition active:scale-95"
          >
            <Compass className={`w-5 h-5 animate-pulse ${phoneTheme === "dark" ? "text-rose-400" : "text-rose-600"}`} />
            <div className="flex flex-col text-left">
              <span className={`text-sm font-black tracking-tighter ${phoneTheme === "dark" ? "text-rose-400" : "text-rose-600"}`}>فسحني</span>
              <span className="text-[9px] text-white/40 uppercase tracking-widest font-mono font-bold">Fassahni</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center gap-1.5 bg-black/10 p-1 rounded-2xl border border-white/5">
            {[
              { key: "home", labelAr: "الرئيسية", labelEn: "Home", icon: Compass },
              { key: "discover", labelAr: "فسحني AI", labelEn: "AI Planner", icon: Sparkles },
              { key: "lists", labelAr: "المفضلة", labelEn: "Favorites", icon: Bookmark },
              { key: "add", labelAr: "أضف مكاناً", labelEn: "Submit Venue", icon: Plus },
              { key: "profile", labelAr: "بروفايلي", labelEn: "My Profile", icon: User }
            ].map(tab => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => {
                    setActiveTab(tab.key as any);
                    setShowPlaceDetailsInsideApp(false);
                  }}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                    isSelected 
                      ? "bg-rose-500 text-white shadow-md shadow-rose-500/20" 
                      : phoneTheme === "dark" ? "text-white/60 hover:text-white" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${tab.key === "discover" ? "text-violet-400" : ""}`} />
                  <span>{lang === "ar" ? tab.labelAr : tab.labelEn}</span>
                </button>
              );
            })}

            {/* Admin control tab */}
            {userProfile?.role === "admin" && (
              <button
                onClick={() => {
                  fetchSubmissions();
                  setActiveTab("admin");
                  setShowPlaceDetailsInsideApp(false);
                }}
                className={`px-4 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition border border-purple-500/20 ${
                  activeTab === "admin"
                    ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-500/20"
                    : "text-purple-300 hover:bg-purple-500/10"
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>{lang === "ar" ? "لوحة الإدارة" : "Admin Panel"}</span>
              </button>
            )}
          </nav>

          {/* Quick Gadgets */}
          <div className="flex items-center gap-3">
            
            {/* Logged user greetings tag */}
            <div className={`p-1 px-3 rounded-2xl flex items-center gap-2 ${phoneTheme === "dark" ? "bg-white/5" : "bg-slate-100"}`}>
              <div className="w-6 h-6 rounded-full overflow-hidden border border-rose-500/20">
                <img 
                  src={userProfile?.profilePic || currentUser?.photoURL || "https://api.dicebear.com/7.x/avataaars/svg?seed=Mostafa"} 
                  className="w-full h-full object-cover" 
                  alt="" 
                />
              </div>
              <span className="text-[11px] font-bold">
                {userProfile?.username || currentUser?.displayName || (lang === "ar" ? "مستكشف" : "Guest")}
              </span>
              <span className="text-[9px] bg-rose-500 text-white px-1.5 py-0.5 rounded-lg font-bold">
                {lang === "ar" ? "برونزي 🥉" : "Guide 🥉"}
              </span>
            </div>

            {/* Notifications Button */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={`p-2 rounded-xl border transition relative active:scale-95 ${
                  phoneTheme === "dark" ? "bg-white/5 border-white/5 hover:bg-white/10 text-white" : "bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-700"
                }`}
              >
                <Bell className="w-4 h-4" />
                {notifications.some(n => n.unread) && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                )}
              </button>

              {/* Desktop notification Dropdown */}
              {showNotifications && (
                <div className={`absolute top-11 right-0 w-72 rounded-2xl p-4 shadow-xl z-50 border transition-all ${
                  phoneTheme === "dark" ? "bg-slate-900 border-white/10 text-white" : "bg-white border-slate-200 text-slate-800"
                }`}>
                  <div className="flex items-center justify-between border-b pb-2 mb-2">
                    <span className="text-xs font-bold">{lang === "ar" ? "الإشعارات الواردة" : "Your notifications"}</span>
                    <button 
                      onClick={() => {
                        setNotifications(notifications.map(n => ({...n, unread: false})));
                      }}
                      className="text-[10px] text-rose-500 font-bold"
                    >
                      {lang === "ar" ? "قراءة الكل" : "Mark read"}
                    </button>
                  </div>
                  <div className="flex flex-col gap-2 max-h-56 overflow-y-auto">
                    {notifications.map(n => (
                      <div key={n.id} className={`p-2 rounded-xl text-left text-[11px] border ${n.unread ? "bg-rose-500/10 border-rose-500/35" : "bg-transparent border-transparent"}`}>
                        <p className="font-semibold">{lang === "ar" ? n.textAr : n.textEn}</p>
                        <span className="text-[9px] text-white/40 block mt-1">{n.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Language Toggler */}
            <button 
              onClick={() => setLang(lang === "ar" ? "en" : "ar")}
              className={`text-xs px-2.5 py-1.5 font-bold rounded-xl transition ${
                phoneTheme === "dark" ? "bg-white/5 hover:bg-white/10 text-white" : "bg-slate-200 hover:bg-slate-300 text-slate-800"
              }`}
            >
              {lang === "ar" ? "English" : "عربي"}
            </button>

            {/* Color Mode Switcher */}
            <button 
              onClick={() => setPhoneTheme(phoneTheme === "dark" ? "light" : "dark")}
              className="p-2 hover:opacity-80 transition"
              title="Toggle theme mode"
            >
              {phoneTheme === "dark" ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
            </button>

          </div>

        </div>
      </header>


      {/* 📱 MODERN MOBILE HEADER (Visible only on mobile screen) */}
      <div id="phone-header" style={{ paddingTop: "calc(2.5rem + env(safe-area-inset-top, 0px))" }} className={`md:hidden px-4 pb-4 shrink-0 flex items-center justify-between border-b transition sticky top-0 z-30 ${
        phoneTheme === "dark" ? "border-white/5 bg-slate-950/90 backdrop-blur-md" : "border-slate-200 bg-white/95 backdrop-blur-md"
      }`}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full overflow-hidden border border-rose-500/30">
            <img 
              src={userProfile?.profilePic || currentUser?.photoURL || "https://api.dicebear.com/7.x/avataaars/svg?seed=Mostafa"} 
              alt="User Avatar" 
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h4 className="text-xs text-white/50 font-semibold">
              {phoneTheme === "dark" ? `${lang === "ar" ? "منور" : "Hi"}, ${userProfile?.username || "مستكشف"} 👋` : `${lang === "ar" ? "منور" : "Hi"}, ${userProfile?.username || "مستكشف"} 👋`}
            </h4>
            <p className={`text-[9px] font-bold ${phoneTheme === "dark" ? "text-rose-400" : "text-rose-600"}`}>
              {lang === "ar" ? "مستكشف برونزي 🥉" : "Bronze Local Guide 🥉"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 relative">
          
          {/* Active Notifications */}
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className={`p-2 rounded-xl transition relative active:scale-95 ${phoneTheme === "dark" ? "bg-white/5 hover:bg-white/10 text-white" : "bg-slate-100 hover:bg-slate-200 text-slate-700"}`}
          >
            <Bell className="w-4 h-4" />
            {notifications.some(n => n.unread) && (
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-rose-500"></span>
            )}
          </button>

          {/* Quick Lang toggler inside mobile */}
          <button
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            className={`text-[10px] px-2 py-1 font-bold rounded-lg ${phoneTheme === "dark" ? "bg-white/5 text-rose-300" : "bg-slate-100 text-rose-600"}`}
          >
            {lang === "ar" ? "EN" : "عربي"}
          </button>

          {/* Color Mode switcher inside mobile */}
          <button
            onClick={() => setPhoneTheme(phoneTheme === "dark" ? "light" : "dark")}
            className="p-1 px-1.5 text-xs"
          >
            {phoneTheme === "dark" ? "☀️" : "🌙"}
          </button>

          <div className="flex items-center gap-1">
            <Compass className={`w-3.5 h-3.5 ml-1 ${phoneTheme === "dark" ? "text-rose-400" : "text-rose-600"}`} />
            <div className={`text-xs font-black italic tracking-tighter ${phoneTheme === "dark" ? "text-rose-400" : "text-rose-600"}`}>
              فسحني
            </div>
          </div>

          {/* Mobile notification Dropdown */}
          {showNotifications && (
            <div className={`absolute top-11 right-0 w-64 rounded-2xl p-3 shadow-xl z-50 border transition ${
              phoneTheme === "dark" ? "bg-slate-900 border-white/10 text-white" : "bg-white border-slate-200 text-slate-800"
            }`}>
              <div className="flex items-center justify-between border-b pb-1.5 mb-1.5">
                <span className="text-xs font-bold">{lang === "ar" ? "الإشعارات" : "Notifications"}</span>
                <button 
                  onClick={() => {
                    setNotifications(notifications.map(n => ({...n, unread: false})));
                  }}
                  className="text-[9px] text-rose-500 font-bold"
                >
                  {lang === "ar" ? "قراءة الكل" : "Mark read"}
                </button>
              </div>
              <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
                {notifications.map(n => (
                  <div key={n.id} className={`p-1.5 rounded-lg text-left text-[11px] ${n.unread ? "bg-rose-500/10 border-l-2 border-rose-500" : ""}`}>
                    <p>{lang === "ar" ? n.textAr : n.textEn}</p>
                    <span className="text-[9px] text-white/40 block mt-0.5">{n.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 🚀 RESPONSIVE CORE VIEWPORT (Covers 100% of the viewport beautifully) */}
      <div 
        id="fassahni-main-viewport"
        className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-5 md:pb-8 relative flex flex-col z-10 overflow-y-auto"
        style={{ fontFamily: "'Cairo', 'Outfit', sans-serif", paddingBottom: "calc(6rem + env(safe-area-inset-bottom, 0px))" }}
      >

                {showPlaceDetailsInsideApp && selectedPlace ? (
                  <div className="flex flex-col gap-4 text-right">
                    
                    {/* Header with Back button and Place name */}
                    <div className="flex items-center justify-between border-b pb-2 mb-2 flex-row-reverse" dir="ltr">
                      <button 
                        onClick={() => setShowPlaceDetailsInsideApp(false)}
                        className={`px-3 py-1.5 rounded-xl flex items-center gap-1 text-xs border transition ${
                          phoneTheme === "dark" 
                            ? "bg-white/5 border-white/10 hover:bg-white/10 text-white" 
                            : "bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-800"
                        }`}
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>{lang === "ar" ? "رجوع" : "Back"}</span>
                      </button>
                      <h3 className="text-xs font-bold truncate max-w-[170px]">
                        {lang === "ar" ? selectedPlace.name : selectedPlace.nameEn}
                      </h3>
                    </div>

                    {/* Elegant details preview inside the phone container */}
                    <div className={`rounded-3xl border overflow-hidden shadow-2xl relative ${
                      phoneTheme === "dark" ? "bg-white/5 border-white/10" : "bg-white border-slate-200"
                    }`}>
                      <div className="h-44 relative overflow-hidden bg-slate-800">
                        <img 
                          src={selectedPlace.coverImage} 
                          alt={selectedPlace.name} 
                          className="w-full h-full object-cover"
                        />
                        
                        {/* Visual Badges overlay */}
                        <div className="absolute top-3 left-3 flex gap-1 items-center">
                          <span className="bg-rose-500 text-white font-bold text-[9px] px-2 py-0.5 rounded-lg shadow-md">
                            {selectedPlace.category}
                          </span>
                          <span className="bg-green-600 text-white font-bold text-[9px] px-1.5 py-0.5 rounded-lg shadow-md font-mono">
                            {getPriceBadge(selectedPlace.priceRange)}
                          </span>
                        </div>

                        <div className="absolute top-3 right-3 flex gap-1.5">
                          {/* Like Button */}
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleLikePlace(selectedPlace.id);
                            }}
                            className="p-1 px-2 bg-black/75 hover:bg-black/90 backdrop-blur-md rounded-xl text-white transition active:scale-95 flex items-center gap-1 border border-white/10"
                            title={lang === "ar" ? "أعجبني" : "Like"}
                          >
                            <Heart className={`w-3 h-3 transition-transform ${likedPlaces.includes(selectedPlace.id) ? "text-rose-500 fill-rose-500 scale-110" : "text-white"}`} />
                            <span className="text-[9px] font-black leading-none pt-0.5">
                              {selectedPlace.likesCount ?? (Math.floor(selectedPlace.rating * 10) + 12)}
                            </span>
                          </button>

                          {/* Bookmark Button */}
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSavePlace(selectedPlace.id);
                            }}
                            className="p-1.5 bg-black/75 hover:bg-black/95 backdrop-blur-md rounded-lg text-white transition active:scale-95 border border-white/10"
                            title={lang === "ar" ? "حفظ بالمفضلة" : "Save Bookmark"}
                          >
                            <Bookmark className={`w-3 h-3 ${savedIds.includes(selectedPlace.id) ? "text-amber-400 fill-amber-400" : "text-white"}`} />
                          </button>
                        </div>

                        {/* Rating overlay */}
                        <div className="absolute bottom-3 right-3 bg-black/75 backdrop-blur-md px-2 py-1 rounded-xl flex items-center gap-1 text-white shadow-lg">
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                          <span className="font-extrabold text-xs">{selectedPlace.rating}</span>
                          <span className="text-[8px] text-white/50">
                            ({selectedPlace.reviews.length})
                          </span>
                        </div>
                      </div>

                      {/* Detail specs */}
                      <div className="p-4 space-y-3.5 text-right">
                        
                        {/* Place Name and Area Details */}
                        <div>
                          <h2 className={`text-base font-black leading-tight ${phoneTheme === "dark" ? "text-white" : "text-slate-900"}`}>
                            {lang === "ar" ? selectedPlace.name : selectedPlace.nameEn}
                          </h2>
                          <div className={`flex justify-end items-center gap-1.5 mt-1 text-[11px] ${phoneTheme === "dark" ? "text-white/50" : "text-slate-500"}`}>
                            <span className="flex items-center gap-0.5 text-rose-500 font-bold">
                              <MapPin className="w-3 h-3" />
                              <span>{lang === "ar" ? selectedPlace.area : selectedPlace.areaEn}</span>
                            </span>
                            <span>·</span>
                            <span>{lang === "ar" ? selectedPlace.governorate : selectedPlace.governorateEn}</span>
                          </div>
                        </div>

                        {/* Descriptions */}
                        <div className={`leading-relaxed text-[11px] rounded-xl p-2.5 border ${
                          phoneTheme === "dark" ? "text-white/70 bg-white/5 border-white/5" : "text-slate-600 bg-slate-50 border-slate-100"
                        }`}>
                          <p>{lang === "ar" ? selectedPlace.description : selectedPlace.descriptionEn}</p>
                        </div>

                        {/* Facilities attributes */}
                        <div>
                          <h4 className={`text-[9px] font-bold uppercase tracking-widest mb-1.5 ${phoneTheme === "dark" ? "text-white/40" : "text-slate-400"}`}>
                            {lang === "ar" ? "المميزات المتاحة" : "Facilities & Attributes"}
                          </h4>
                          <div className="flex flex-wrap gap-1 justify-end">
                            {Object.entries(selectedPlace.attributes).map(([key, isEnabled]) => {
                              const attr = attributeLabels[key as keyof typeof attributeLabels];
                              if (!attr) return null;
                              const IconComponent = attr.icon || Compass;
                              if (!isEnabled) return null;
                              return (
                                <div 
                                  key={key} 
                                  className="flex items-center gap-1 px-2 py-1 rounded-lg text-[9px] font-bold bg-rose-500/10 text-rose-600 dark:text-rose-300 border border-rose-500/20"
                                >
                                  <span>{lang === "ar" ? attr.ar : attr.en}</span>
                                  <IconComponent className="w-2.5 h-2.5 text-rose-500 shrink-0" />
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Practical Directory Contact Info Block */}
                        <div className={`rounded-xl p-2.5 text-[11px] space-y-1.5 border ${
                          phoneTheme === "dark" ? "bg-slate-900/50 border-white/5" : "bg-slate-100 border-slate-200"
                        }`}>
                          <div className="flex justify-between items-center flex-row-reverse">
                            <span className={`${phoneTheme === "dark" ? "text-white/40" : "text-slate-500"} flex items-center gap-1`}>
                              <Clock className="w-3 text-rose-500" />
                              <span>{lang === "ar" ? "ساعات العمل" : "Opening Hours"}</span>
                            </span>
                            <span className="font-semibold">{selectedPlace.openingHours}</span>
                          </div>

                          <div className="flex justify-between items-center flex-row-reverse">
                            <span className={`${phoneTheme === "dark" ? "text-white/40" : "text-slate-500"} flex items-center gap-1`}>
                              <Phone className="w-3 text-rose-500" />
                              <span>{lang === "ar" ? "رقم التواصل" : "Contact"}</span>
                            </span>
                            <a href={`tel:${selectedPlace.contactNumber}`} className="font-semibold text-rose-500 hover:underline">{selectedPlace.contactNumber}</a>
                          </div>

                          <div className="flex justify-between items-center flex-row-reverse">
                            <span className={`${phoneTheme === "dark" ? "text-white/40" : "text-slate-500"} flex items-center gap-1`}>
                              <Map className="w-3 text-rose-500" />
                              <span>{lang === "ar" ? "موقع الخريطة" : "Google Maps"}</span>
                            </span>
                            <a 
                              href={selectedPlace.googleMapsUrl} 
                              target="_blank" 
                              rel="noreferrer" 
                              className="text-blue-500 hover:underline inline-flex items-center gap-0.5"
                            >
                              <span>{lang === "ar" ? "فتح في الخرائط" : "Open Map"}</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          </div>
                        </div>

                        {/* Reviews Widget */}
                        <div className={`border-t pt-3 space-y-2 ${phoneTheme === "dark" ? "border-white/10" : "border-slate-200"}`}>
                          <div className="flex items-center justify-between">
                            <span className={`text-[9px] px-2 py-0.5 rounded-full ${phoneTheme === "dark" ? "bg-white/5 text-white/60" : "bg-slate-100 text-slate-600"}`}>
                              {selectedPlace.reviews.length} {lang === "ar" ? "تقييم" : "reviews"}
                            </span>
                            <h4 className={`text-[9px] font-bold uppercase tracking-widest ${phoneTheme === "dark" ? "text-white/40" : "text-slate-400"}`}>
                              {lang === "ar" ? "آراء العملاء والزوار" : "Reviews"}
                            </h4>
                          </div>

                          {/* Submit review */}
                          <form onSubmit={handleSubmitReview} className={`flex flex-col gap-1.5 p-2.5 rounded-xl border ${
                            phoneTheme === "dark" ? "bg-white/5 border-white/5" : "bg-slate-50 border-slate-100"
                          }`}>
                            <span className="text-[9px] opacity-75">{lang === "ar" ? "اكتب تجربتك وملاحظاتك الشخصية" : "Write a review"}</span>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-0.5">
                                {[1, 2, 3, 4, 5].map((starVal) => (
                                  <button
                                    type="button"
                                    key={starVal}
                                    onClick={() => setNewReviewRating(starVal)}
                                    className="p-0.5 focus:outline-none"
                                  >
                                    <Star className={`w-3.5 h-3.5 ${starVal <= newReviewRating ? "text-amber-400 fill-amber-400" : "text-slate-300"}`} />
                                  </button>
                                ))}
                              </div>
                              <span className="text-[8px] text-rose-500 font-bold">{lang === "ar" ? "التقييم" : "Rating"}</span>
                            </div>

                            <textarea 
                              value={newReviewText}
                              onChange={(e) => setNewReviewText(e.target.value)}
                              placeholder={lang === "ar" ? "المكان مريح والمشروبات لذيذة..." : "Beautiful place, recommended!"}
                              className={`w-full text-[11px] p-2 rounded-lg border resize-none outline-none focus:border-rose-500/50 ${
                                phoneTheme === "dark" ? "bg-slate-900 border-white/10 text-white" : "bg-white border-slate-200 text-slate-800"
                              }`}
                              rows={1.5}
                              maxLength={200}
                            />

                            <div className="flex justify-between items-center pt-1">
                              {reviewSuccess && (
                                <span className="text-[9px] text-emerald-400 font-bold">✓ {lang === "ar" ? "تم النشر!" : "Published!"}</span>
                              )}
                              {!reviewSuccess && <span />}
                              <button 
                                type="submit"
                                className="py-1 px-2.5 bg-rose-500 text-white rounded-lg text-[9px] font-bold shadow hover:bg-rose-600 transition"
                              >
                                {lang === "ar" ? "نشر التقييم" : "Send"}
                              </button>
                            </div>
                          </form>

                          {/* Reviews list */}
                          <div className="flex flex-col gap-2 max-h-48 overflow-y-auto custom-scrollbar">
                            {selectedPlace.reviews.length === 0 ? (
                              <p className="text-center opacity-40 text-[9px] py-1">{lang === "ar" ? "لا يوجد تقييمات حتى الآن" : "No reviews yet"}</p>
                            ) : (
                              selectedPlace.reviews.map(rev => (
                                <div key={rev.id} className={`p-2 rounded-lg border text-right text-[11px] ${
                                  phoneTheme === "dark" ? "bg-white/5 border-white/5" : "bg-slate-50 border-slate-100"
                                }`}>
                                  <div className="flex items-center justify-between mb-1.5 flex-row-reverse">
                                    <div className="flex items-center gap-1">
                                      <span className="font-extrabold text-[10px]">{rev.authorName}</span>
                                      <img src={rev.authorAvatar} className="w-4 h-4 rounded-full object-cover border border-white/10" alt="" />
                                    </div>
                                    <div className="flex text-amber-400">
                                      {Array.from({ length: rev.rating }).map((_, i) => (
                                        <Star key={i} className="w-2 h-2 fill-amber-400 text-amber-400" />
                                      ))}
                                    </div>
                                  </div>
                                  
                                  <p className="text-opacity-90 text-[10px] leading-relaxed mb-1 pr-1">{rev.text}</p>
                                  
                                  <div className={`flex justify-between items-center border-t pt-1 mt-1 ${phoneTheme === "dark" ? "border-white/5" : "border-slate-200"}`}>
                                    <span className="text-[8px] opacity-40">{rev.date}</span>
                                    <button
                                      onClick={() => handleLikeReview(rev.id)}
                                      className={`flex items-center gap-1 text-[8px] hover:text-rose-500 transition ${userLikesCount[rev.id] ? "text-rose-500" : "opacity-40"}`}
                                    >
                                      <span>{rev.likesCount}</span>
                                      <ThumbsUp className="w-2 h-2" />
                                    </button>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>

                        </div>
                      </div>

                    </div>
                  </div>
                ) : (
                  <>
                    {/* TAB 1: HOME */}
                    {activeTab === "home" && (
                  <div className="flex flex-col gap-4">
                    
                    {/* Welcome Banner */}
                    <div className="p-4 rounded-3xl bg-gradient-to-tr from-rose-500 to-orange-500 text-white shadow-lg relative overflow-hidden">
                      <div className="absolute right-0 top-0 w-24 h-24 bg-white/10 rounded-full blur-xl transform translate-x-4 -translate-y-4"></div>
                      <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-rose-400/20 rounded-full blur-2xl"></div>
                      
                      <div className="relative z-10">
                        <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">
                          {lang === "ar" ? "استكشاف" : "EXPLORE"}
                        </span>
                        <h3 className="text-lg font-black mt-1 mb-1">
                          {lang === "ar" ? "جاهز تلف مصر؟" : "Ready to discover Egypt?"}
                        </h3>
                        <p className="text-xs text-white/80 leading-relaxed">
                          {lang === "ar" ? "اكتشف أحسن كافيهات، مطاعم، ومساحات عمل قريبة منك!" : "Find premium spots, cafes, and workspaces in Cairo & Alex."}
                        </p>
                      </div>
                    </div>

                    {/* Integrated Quick Filter Row & Search Bar inside app */}
                    <div className="flex flex-col gap-2">
                      <div className="flex gap-2">
                        <div className={`flex-1 rounded-2xl flex items-center px-3 py-1.5 transition ${phoneTheme === "dark" ? "bg-white/5 border border-white/10 text-white" : "bg-slate-100 border border-slate-200 text-slate-800"}`}>
                          <Search className="w-4 h-4 text-white/40 shrink-0 ml-2" />
                          <input 
                            type="text" 
                            placeholder={lang === "ar" ? "ابحث عن كافيه، مطعم..." : "Search for cafes, spaces..."}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="bg-transparent border-none outline-none text-xs w-full placeholder-white/30"
                          />
                          {searchQuery && (
                            <button onClick={() => setSearchQuery("")}>
                              <X className="w-3 h-3 text-white/50" />
                            </button>
                          )}
                        </div>
                        <button 
                          onClick={() => setShowFilterModal(true)}
                          className={`p-2.5 rounded-2xl border transition relative ${
                            showFilterModal || selectedArea !== "any" || budgetFilter !== "any"
                              ? "bg-rose-500 border-rose-600 text-white" 
                              : phoneTheme === "dark" ? "bg-white/5 border-white/10 text-white" : "bg-slate-100 border-slate-200 text-slate-800"
                          }`}
                        >
                          <Filter className="w-4 h-4" />
                          {(selectedArea !== "any" || budgetFilter !== "any") && (
                            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-400"></span>
                          )}
                        </button>
                      </div>

                      {/* Displaying active filter badges if any */}
                      {(selectedArea !== "any" || budgetFilter !== "any") && (
                        <div className="flex gap-1.5 flex-wrap items-center">
                          {selectedArea !== "any" && (
                            <span className="text-[9px] bg-rose-500/20 text-rose-300 font-bold px-2 py-0.5 rounded-full border border-rose-500/30 flex items-center gap-1">
                              {selectedArea}
                              <X className="w-2 h-2 cursor-pointer" onClick={() => setSelectedArea("any")} />
                            </span>
                          )}
                          {budgetFilter !== "any" && (
                            <span className="text-[9px] bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded-full border border-amber-500/30 flex items-center gap-1">
                              {getPriceBadge(budgetFilter)} {lang === "ar" ? "ميزانية" : "Budget"}
                              <X className="w-2 h-2 cursor-pointer" onClick={() => setBudgetFilter("any")} />
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Prominent Horizontally Scrollable Categories */}
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider mb-2 text-white/40">
                        {lang === "ar" ? "الأقسام الرئيسية" : "Main Categories"}
                      </h4>
                      <div className="flex items-center gap-2 overflow-x-auto pb-1.5 shrink-0 select-none custom-scrollbar-thin">
                        <button 
                          onClick={() => setActiveCategory("all")}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-bold shrink-0 transition ${
                            activeCategory === "all"
                              ? "bg-rose-500 text-white shadow-md shadow-rose-500/20"
                              : phoneTheme === "dark" ? "bg-white/5 hover:bg-white/10 text-white/70" : "bg-slate-200 hover:bg-slate-300 text-slate-800"
                          }`}
                        >
                          🌐 {lang === "ar" ? "الكل" : "All"}
                        </button>

                        {categoriesList.map(cat => (
                          <button
                            key={cat.key}
                            onClick={() => setActiveCategory(cat.key)}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold shrink-0 transition flex items-center gap-1.5 ${
                              activeCategory === cat.key
                                ? "bg-rose-500 text-white shadow-md shadow-rose-500/20"
                                : phoneTheme === "dark" 
                                  ? "bg-white/5 border border-white/10 text-white/70 hover:bg-white/10" 
                                  : "bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200"
                            }`}
                          >
                            <span>{cat.icon}</span>
                            <span>{lang === "ar" ? cat.labelAr : cat.labelEn}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* EXCLUSIVE FEATURE TRIGGER (فسحني يا بطل AI Generator Option) */}
                    <div className="p-4 rounded-3xl bg-[#1e1b4b] border border-pink-500/20 text-center relative overflow-hidden shadow-lg shadow-pink-900/10">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-pink-500/10 to-transparent rounded-full blur-xl"></div>
                      <div className="text-3xl mb-1.5">🎲</div>
                      <h3 className="text-sm font-black text-rose-300">
                        {lang === "ar" ? "محتار ومش عارف تروح فين؟" : "Can't decide where to go?"}
                      </h3>
                      <p className="text-[10px] text-white/60 mb-3 px-2">
                        {lang === "ar" ? "زرار واحد وهنختارلك خروجة عالمزاج بالذكاء الاصطناعي!" : "Press Fassahni button and let AI engineer your perfect outing plan!"}
                      </p>
                      <button 
                        onClick={() => setActiveTab("discover")}
                        className="w-full py-2 bg-gradient-to-r from-rose-500 to-orange-500 text-white rounded-2xl font-black text-xs space-md tracking-wider shadow-lg hover:scale-[1.02] transition active:scale-95"
                      >
                        🎲 {lang === "ar" ? "فسحني يا بطل!" : "Fassahni Ya Batal!"}
                      </button>
                    </div>

                    {/* Places catalog header */}
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-white/40">
                        {activeCategory === "all" 
                          ? (lang === "ar" ? "جميع الأماكن المتاحة" : "All Available Places") 
                          : `${lang === "ar" ? "أماكن في قسم" : "Places in"} ${categoriesList.find(x=>x.key===activeCategory)?.[lang === "ar" ? "labelAr" : "labelEn"]}`}
                      </h4>
                      <span className="text-[10px] text-rose-400 font-bold">
                        {filteredPlaces.length} {lang === "ar" ? "مكان" : "places"}
                      </span>
                    </div>

                    {/* PLACE LIST - CARDS */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {filteredPlaces.length === 0 ? (
                        <div className="p-8 text-center text-white/40 text-xs">
                          <AlertCircle className="w-8 h-8 mx-auto text-rose-500/50 mb-2" />
                          {lang === "ar" ? "مفيش أماكن بتطابق فلاتر البحث الحالية" : "No places match current filter settings."}
                        </div>
                      ) : (
                        filteredPlaces.map(place => (
                          <div 
                            key={place.id}
                            onClick={() => {
                              setSelectedPlace(place);
                              setShowPlaceDetailsInsideApp(true);
                            }}
                            className={`rounded-2xl overflow-hidden cursor-pointer flex flex-col transition border duration-200 group relative ${
                              selectedPlace?.id === place.id 
                                ? "bg-white/10 border-rose-500/50" 
                                : phoneTheme === "dark" 
                                  ? "bg-white/5 hover:bg-white/10 border-white/5" 
                                  : "bg-white hover:bg-slate-100 border-slate-200 text-slate-800"
                            }`}
                          >
                            {/* Card Image */}
                            <div className="h-32 bg-slate-800 relative overflow-hidden">
                              <img 
                                src={place.coverImage} 
                                alt={place.name} 
                                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                              />

                              {/* Sponsored indicator */}
                              {place.isSponsored && (
                                <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-lg text-[8px] font-bold bg-purple-600 text-white backdrop-blur-md">
                                  {lang === "ar" ? "إعلان ممول" : "Sponsored"}
                                </span>
                              )}
                              {place.isFeatured && (
                                <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-lg text-[8px] font-bold bg-amber-500 text-slate-900 font-bold">
                                  {lang === "ar" ? "توصية توب" : "Top Pick"}
                                </span>
                              )}

                              <div className="absolute top-2 right-2 bg-black/60 px-1.5 py-0.5 rounded-lg text-[9px] font-semibold text-white backdrop-blur-sm flex items-center gap-0.5">
                                <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                                <span>{place.rating}</span>
                              </div>
                            </div>

                            {/* Card Details */}
                            <div className="p-3 flex-1 flex flex-col justify-between">
                              <div>
                                <div className="flex justify-between items-start gap-2 mb-1">
                                  <h4 className="font-bold text-xs truncate">
                                    {lang === "ar" ? place.name : place.nameEn}
                                  </h4>
                                  <span className="text-rose-500 text-[10px] font-black font-mono shrink-0">
                                    {getPriceBadge(place.priceRange)}
                                  </span>
                                </div>

                                <div className="flex items-center gap-1.5 mb-2">
                                  <span className={`text-[9px] px-1.5 py-0.5 rounded ${phoneTheme === "dark" ? "bg-white/10 text-white/70" : "bg-slate-200 text-slate-700"}`}>
                                    {place.category}
                                  </span>
                                  <span className="text-[9px] text-white/40 flex items-center gap-0.5">
                                    <MapPin className="w-2.5 h-2.5 text-rose-500" />
                                    <span>{lang === "ar" ? place.area : place.areaEn}</span>
                                  </span>
                                </div>

                                <p className={`text-[10px] line-clamp-2 leading-relaxed ${phoneTheme === "dark" ? "text-white/60" : "text-slate-600"}`}>
                                  {lang === "ar" ? place.description : place.descriptionEn}
                                </p>
                              </div>

                              {/* Attributes */}
                              <div className="flex gap-1 flex-wrap mt-3 pt-2.5 border-t border-white/5">
                                {Object.entries(place.attributes)
                                  .filter(([_, enabled]) => enabled)
                                  .slice(0, 3)
                                  .map(([key]) => {
                                    const attrib = attributeLabels[key as keyof typeof attributeLabels];
                                    if (!attrib) return null;
                                    const AttribIcon = attrib.icon;
                                    return (
                                      <span key={key} className={`px-1.5 py-0.5 rounded text-[8px] font-bold border ${
                                        phoneTheme === "dark" 
                                          ? "bg-white/5 text-white/60 border-white/10" 
                                          : "bg-slate-50 text-slate-600 border-slate-200"
                                      }`}>
                                        {lang === "ar" ? attrib.ar : attrib.en}
                                      </span>
                                    );
                                  })}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 2: DISCOVER RANDOM (AI FassaHni generator wheel) */}
                {activeTab === "discover" && (
                  <div className="flex flex-col gap-4">
                    <div className="text-center p-3">
                      <div className="text-4xl animate-bounce mb-1">🎲</div>
                      <h3 className="text-md font-black text-rose-400">
                        {lang === "ar" ? "مولد الخروجات الذكي 📌" : "AI Custom Outing Engine"}
                      </h3>
                      <p className="text-[11px] text-white/50">
                        {lang === "ar" 
                          ? "حدّد تفضيلاتك وسيب الذكاء الاصطناعي الخاص بالمنصة يسويلك خروجة مثالية!" 
                          : "Configure your budget and let Gemini layout an intricate itinerary."}
                      </p>
                    </div>

                    {/* Generator options */}
                    <div className={`p-4 rounded-3xl border flex flex-col gap-3.5 ${
                      phoneTheme === "dark" ? "bg-white/5 border-white/10" : "bg-white border-slate-200 text-slate-800"
                    }`}>
                      
                      {/* Budget selector */}
                      <div>
                        <label className="text-[10px] font-bold text-white/40 uppercase block mb-1">
                          {lang === "ar" ? "1. الميزانية" : "1. Expected Budget"}
                        </label>
                        <div className="grid grid-cols-4 gap-1.5">
                          <button 
                            onClick={() => setGenBudget("any")}
                            className={`py-1 rounded-xl text-[10px] font-bold border transition ${
                              genBudget === "any" 
                                ? "bg-rose-500 text-white border-rose-600" 
                                : phoneTheme === "dark" ? "bg-white/5 border-white/10" : "bg-slate-100 border-slate-200"
                            }`}
                          >
                            {lang === "ar" ? "أي شيء" : "Any"}
                          </button>
                          <button 
                            onClick={() => setGenBudget(BudgetRange.ECONOMIC)}
                            className={`py-1 rounded-xl text-[10px] font-bold border transition ${
                              genBudget === BudgetRange.ECONOMIC 
                                ? "bg-[#10b981] text-white border-emerald-600" 
                                : phoneTheme === "dark" ? "bg-white/5 border-white/10" : "bg-slate-100 border-slate-200"
                            }`}
                          >
                            {lang === "ar" ? "اقتصادي" : "Budget"} (£)
                          </button>
                          <button 
                            onClick={() => setGenBudget(BudgetRange.MODERATE)}
                            className={`py-1 rounded-xl text-[10px] font-bold border transition ${
                              genBudget === BudgetRange.MODERATE 
                                ? "bg-blue-500 text-white border-blue-600" 
                                : phoneTheme === "dark" ? "bg-white/5 border-white/10" : "bg-slate-100 border-slate-200"
                            }`}
                          >
                            {lang === "ar" ? "متوسط" : "Moderate"} (££)
                          </button>
                          <button 
                            onClick={() => setGenBudget(BudgetRange.PREMIUM)}
                            className={`py-1 rounded-xl text-[10px] font-bold border transition ${
                              genBudget === BudgetRange.PREMIUM 
                                ? "bg-amber-500 text-slate-950 border-amber-600" 
                                : phoneTheme === "dark" ? "bg-white/5 border-white/10" : "bg-slate-100 border-slate-200"
                            }`}
                          >
                            {lang === "ar" ? "بريميوم" : "Premium"} (£££)
                          </button>
                        </div>
                      </div>

                      {/* Area Selector */}
                      <div>
                        <label className="text-[10px] font-bold text-white/40 uppercase block mb-1">
                          {lang === "ar" ? "2. المنطقة الجغرافية" : "2. Regional Area"}
                        </label>
                        <select 
                          value={genArea}
                          onChange={(e) => setGenArea(e.target.value)}
                          className={`w-full rounded-xl px-2.5 py-1.5 text-xs font-bold border transition outline-none ${
                            phoneTheme === "dark" ? "bg-slate-900 border-white/10 text-white" : "bg-slate-100 border-slate-200 text-slate-800"
                          }`}
                        >
                          <option value="any">{lang === "ar" ? "كل مناطق مصر" : "Anywhere in Egypt"}</option>
                          {POPULAR_AREAS.map(a => (
                            <option key={a.name} value={a.name}>
                              {lang === "ar" ? `${a.name} (${a.governorate})` : `${a.nameEn} (${a.governorateEn})`}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Category Selection */}
                      <div>
                        <label className="text-[10px] font-bold text-white/40 uppercase block mb-1">
                          {lang === "ar" ? "3. نوع المكان" : "3. Outing Context"}
                        </label>
                        <select 
                          value={genCategory}
                          onChange={(e) => setGenCategory(e.target.value as any)}
                          className={`w-full rounded-xl px-2.5 py-1.5 text-xs font-bold border transition outline-none ${
                            phoneTheme === "dark" ? "bg-slate-900 border-white/10 text-white" : "bg-slate-100 border-slate-200 text-slate-800"
                          }`}
                        >
                          <option value="any">{lang === "ar" ? "أي مكان (كافيه، مطعم، إلخ)" : "Any Place"}</option>
                          <option value={PlaceCategory.CAFES}>{lang === "ar" ? "كافيهات" : "Cafes"}</option>
                          <option value={PlaceCategory.WORKSPACES}>{lang === "ar" ? "Workspaces" : "Workspaces"}</option>
                          <option value={PlaceCategory.RESTAURANTS}>{lang === "ar" ? "مطاعم" : "Restaurants"}</option>
                          <option value={PlaceCategory.OPEN_PLACES}>{lang === "ar" ? "أماكن مفتوحة" : "Outdoors"}</option>
                          <option value={PlaceCategory.ON_THE_ROAD}>{lang === "ar" ? "على الطريق" : "On the road"}</option>
                        </select>
                      </div>

                      {/* Solo/Friends/Family toggler */}
                      <div>
                        <label className="text-[10px] font-bold text-white/40 uppercase block mb-1">
                          {lang === "ar" ? "4. نوع الرفقة" : "4. Companion Vibe"}
                        </label>
                        <div className="grid grid-cols-4 gap-1.5">
                          {["any", "solo", "friends", "family"].map(s => (
                            <button 
                              key={s}
                              onClick={() => setGenStyle(s as any)}
                              className={`py-1 rounded-xl text-[9px] font-bold border transition ${
                                genStyle === s 
                                  ? "bg-rose-500 text-white border-rose-600" 
                                  : phoneTheme === "dark" ? "bg-white/5 border-white/10" : "bg-slate-100 border-slate-200"
                              }`}
                            >
                              {s === "any" ? (lang === "ar" ? "أي شيء" : "Any") :
                               s === "solo" ? (lang === "ar" ? "سينجل / فردي" : "Solo") :
                               s === "friends" ? (lang === "ar" ? "شلة أصحاب" : "Friends") :
                               (lang === "ar" ? "عائلي" : "Family")}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Indoor vs outdoor */}
                      <div>
                        <label className="text-[10px] font-bold text-white/40 uppercase block mb-1">
                          {lang === "ar" ? "5. مكان مغلق أم مكشوف" : "5. Air Style"}
                        </label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {["any", "indoor", "outdoor"].map(i => (
                            <button 
                              key={i}
                              onClick={() => setGenIndoor(i as any)}
                              className={`py-1 rounded-xl text-[10px] font-bold border transition ${
                                genIndoor === i 
                                  ? "bg-rose-500 text-white border-rose-600" 
                                  : phoneTheme === "dark" ? "bg-white/5 border-white/10" : "bg-slate-100 border-slate-200"
                              }`}
                            >
                              {i === "any" ? (lang === "ar" ? "أي شيء" : "Any") :
                               i === "indoor" ? (lang === "ar" ? "مكيّف مغلق" : "Indoor") :
                               (lang === "ar" ? "هواء طلق" : "Outdoor")}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Custom User Prompts for advanced Gemini tuning */}
                      <div>
                        <label className="text-[10px] font-bold text-white/40 uppercase block mb-1">
                          {lang === "ar" ? "تعليمات خاصة (مثال: عيد ميلاد أول ديت)" : "Special Instructions / Keywords"}
                        </label>
                        <input 
                          type="text"
                          value={genCustomPrompt}
                          onChange={(e) => setGenCustomPrompt(e.target.value)}
                          placeholder={lang === "ar" ? "عايزين مكان هادي نلعب فيه بورد جيمز" : "Quiet cozy spot to play board games"}
                          className={`w-full text-xs rounded-xl px-2.5 py-1.5 border outline-none ${
                            phoneTheme === "dark" ? "bg-slate-900 border-white/10 text-white" : "bg-slate-100 border-slate-200"
                          }`}
                        />
                      </div>

                      {/* Submit action triggering dynamic client server request */}
                      <button
                        onClick={handleGenerateOuting}
                        disabled={isGenerating}
                        className="w-full py-3 mt-1.5 bg-gradient-to-r from-rose-500 via-pink-500 to-orange-500 text-white font-black rounded-2xl text-xs tracking-wider shadow-lg shadow-rose-500/20 active:scale-95 disabled:opacity-50 transition"
                      >
                        {isGenerating 
                          ? (lang === "ar" ? "⏳ جاري تحضير الخروجة بالذكاء الاصطناعي..." : "⏳ Engine finding custom spot...") 
                          : `🎲 ${lang === "ar" ? "فسحني يا بطل!" : "Fassahni Now!"}`}
                      </button>

                    </div>

                    {/* RESULTS DISPLAY FROM GEMINI GENERATION API */}
                    {generationResult && (
                      <div className="p-4 rounded-3xl bg-gradient-to-br from-indigo-950 to-[#1e1b4b] border border-pink-500/30 text-left relative overflow-hidden transition duration-300">
                        <div className="absolute right-0 top-0 w-24 h-24 bg-pink-500/10 rounded-full blur-xl"></div>
                        <div className="absolute left-0 bottom-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl"></div>
                        
                        <div className="flex items-center gap-1.5 border-b border-white/10 pb-2 mb-3">
                          <Sparkles className="w-4 h-4 text-rose-400" />
                          <h4 className="text-xs font-black uppercase text-rose-300">
                            {lang === "ar" ? "🎯 الخروجة المقترحة لك" : "🎯 Generated Outing Package"}
                          </h4>
                        </div>

                        <h3 className="text-sm font-black text-white mb-1 leading-tight text-right">
                          {generationResult.name}
                        </h3>
                        <p className="text-[11px] text-white/80 mb-3 leading-relaxed text-right">
                          {generationResult.description}
                        </p>

                        {generationResult.itinerary && generationResult.itinerary.length > 0 && (
                          <div className="mb-3 text-right">
                            <span className="text-[9px] font-bold text-white/40 block mb-1 uppercase">
                              {lang === "ar" ? "📍 جدول خروجة بطل" : "📍 Suggested Timeline"}
                            </span>
                            <div className="flex flex-col gap-1.5">
                              {generationResult.itinerary.map((it: string, idx: number) => (
                                <div key={idx} className="flex gap-2 items-start justify-end">
                                  <span className="text-[10px] text-white/80">{it}</span>
                                  <span className="w-4 h-4 rounded-full bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-[9px] text-rose-300 shrink-0 font-bold mt-0.5">
                                    {idx + 1}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="bg-white/5 rounded-2xl p-2.5 text-right flex flex-col gap-1 border border-white/5">
                          <span className="text-[9px] text-white/40 block uppercase">💡 {lang === "ar" ? "نصيحة فسحني الذكية" : "AI Special Tip"}</span>
                          <p className="text-[10px] text-rose-200 mt-0.5 leading-relaxed font-semibold">
                            {generationResult.tips}
                          </p>
                        </div>

                        {generationResult.estimatedCost && (
                          <div className="mt-3 pt-2 border-t border-white/5 text-right font-sans">
                            <span className="text-[9px] text-white/40">{lang === "ar" ? "التكلفة التقديرية" : "Est. Cost"}</span>
                            <p className="text-xs text-emerald-400 font-bold">{generationResult.estimatedCost}</p>
                          </div>
                        )}

                        {/* Share Outing Button & Feedbacks */}
                        <div className="mt-4 pt-3 border-t border-white/10 flex flex-col gap-2 font-sans">
                          <button
                            onClick={handleShareOuting}
                            className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-500/15 active:scale-95 transition"
                          >
                            <Share2 className="w-3.5 h-3.5 text-white" />
                            <span>{lang === "ar" ? "شير الخروجة مع أصدقائك 🚀" : "Share Outing with Friends 🚀"}</span>
                          </button>
                          
                          {shareSuccess && (
                            <div className="text-center text-[10px] text-emerald-300 font-bold bg-emerald-500/10 py-2 px-3 rounded-xl border border-emerald-500/20 animate-pulse">
                              {lang === "ar" 
                                ? "📋 تم نسخ تفاصيل الخروجة بنجاح! شاركها الآن مع أصدقائك" 
                                : "📋 Outing details copied! Share it with your friends now"}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 3: USER LISTS / BOOKMARKS / GROUP LISTS */}
                {activeTab === "lists" && (
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-black">
                        {lang === "ar" ? "قوائم خروجاتي المخصصة" : "My Custom Curated Lists"}
                      </h3>
                      <button className="p-1 px-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-bold flex items-center gap-1 active:scale-95 transition">
                        <Plus className="w-3 h-3" />
                        <span>{lang === "ar" ? "جديد" : "Add"}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { id: "lst1", name: "Date Places - أماكن ديت", icon: "❤️", count: savedIds.length },
                        { id: "lst2", name: "Best Coffee - أفضل قهوة", icon: "☕", count: 4 },
                        { id: "lst3", name: "Weekend Trips - رحلات الويكند", icon: "🧭", count: 2 },
                        { id: "lst4", name: "Work Spots - للشغل والمذاكرة", icon: "💻", count: 1 }
                      ].map(list => (
                        <div 
                          key={list.id}
                          className={`p-3 rounded-2xl border text-left flex flex-col justify-between h-24 cursor-pointer hover:border-rose-500/30 transition ${
                            phoneTheme === "dark" ? "bg-white/5 border-white/5" : "bg-white border-slate-200 text-slate-800"
                          }`}
                        >
                          <span className="text-2xl">{list.icon}</span>
                          <div>
                            <h4 className="text-[11px] font-bold leading-tight line-clamp-1">{list.name}</h4>
                            <span className="text-[9px] text-white/40">{list.count} {lang === "ar" ? "مكان" : "places"}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Saved books */}
                    <div>
                      <h4 className="text-xs font-bold uppercase text-white/40 mb-2">
                        {lang === "ar" ? "الأماكن المحفوظة" : "Saved Places"}
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {savedIds.length === 0 ? (
                          <div className="p-6 text-center text-white/30 text-xs">
                            {lang === "ar" ? "لا يوجد أماكن محفوظة حتى الآن" : "You haven't bookmarked any spots yet."}
                          </div>
                        ) : (
                          places
                            .filter(p => savedIds.includes(p.id))
                            .map(place => (
                              <div 
                                key={place.id}
                                onClick={() => {
                                  setSelectedPlace(place);
                                  setShowPlaceDetailsInsideApp(true);
                                }}
                                className={`p-2 rounded-2xl border flex gap-3 items-center cursor-pointer transition ${
                                  phoneTheme === "dark" ? "bg-white/5 border-white/5 hover:bg-white/10" : "bg-white border-slate-200 hover:bg-slate-100"
                                }`}
                              >
                                <img src={place.coverImage} className="w-12 h-12 rounded-xl object-cover shrink-0" alt="" />
                                <div className="flex-1 overflow-hidden text-right">
                                  <h4 className="text-xs font-bold truncate">{lang === "ar" ? place.name : place.nameEn}</h4>
                                  <span className="text-[9px] text-white/40">{place.category} · {place.area}</span>
                                </div>
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleSavePlace(place.id);
                                  }}
                                  className="text-rose-500 p-2"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))
                        )}
                      </div>
                    </div>
                  </div>
                )}

                 {/* TAB 4: USER PROFILE & STATS */}
                {activeTab === "profile" && (
                  <div className="flex flex-col gap-4 text-center">
                    {fbLoading ? (
                      <div className="p-8 text-center flex flex-col items-center justify-center gap-2">
                        <div className="w-8 h-8 rounded-full border-4 border-rose-500 border-t-transparent animate-spin"></div>
                        <p className="text-xs text-white/50">{lang === "ar" ? "جاري التحميل..." : "Loading database..."}</p>
                      </div>
                    ) : !currentUser ? (
                      // Firebase Live Login Required
                      <div className={`p-6 rounded-3xl border text-center flex flex-col items-center gap-4 w-full max-w-sm mx-auto ${
                        phoneTheme === "dark" ? "bg-white/5 border-white/5" : "bg-white border-slate-200 text-slate-800"
                      }`}>
                        <ShieldCheck className="w-12 h-12 text-rose-500 animate-pulse mb-1" />
                        <div>
                          <h4 className="text-sm font-bold text-rose-400">
                            {lang === "ar" ? "تسجيل الدخول مطلوب" : "Authentication Required"}
                          </h4>
                          <p className="text-[10px] text-white/50 leading-relaxed mt-1">
                            {lang === "ar" 
                              ? "منصة فسحني تستخدم قواعد بيانات Firebase لتخزين تعليقاتك وتفضيلاتك بأمان سحابي كامل." 
                              : "Connect via official Firebase Auth to rate places, submit spots, and sync lists."}
                          </p>
                        </div>

                        {/* Toggle between Social and Email login modes */}
                        <div className="flex w-full bg-black/20 p-1 rounded-xl border border-white/5 mb-2">
                          <button
                            type="button"
                            onClick={() => { setAuthMethod("social"); setAuthError(""); }}
                            className={`flex-1 py-1.5 text-[10px] font-black rounded-lg transition ${authMethod === "social" ? "bg-rose-500 text-white" : "text-white/60"}`}
                          >
                            {lang === "ar" ? "دخول سريع" : "Social Login"}
                          </button>
                          <button
                            type="button"
                            onClick={() => { setAuthMethod("email"); setAuthError(""); }}
                            className={`flex-1 py-1.5 text-[10px] font-black rounded-lg transition ${authMethod === "email" ? "bg-rose-500 text-white" : "text-white/60"}`}
                          >
                            {lang === "ar" ? "بريد إلكتروني" : "Email / Password"}
                          </button>
                        </div>

                        {authMethod === "social" ? (
                          <div className="w-full flex flex-col gap-2.5">
                            {/* Facebook button */}
                            <button 
                              type="button"
                              onClick={handleSignInWithFacebook}
                              className="w-full py-2 px-3 bg-blue-600 hover:bg-blue-700 active:scale-95 transition text-white rounded-2xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm"
                            >
                              <svg className="w-4 h-4 fill-current text-white" viewBox="0 0 24 24">
                                <path d="M9 8H7v3h2v9h4v-9h3.61l.39-3H13V6c0-.5.45-1 1-1h3V1h-4c-3.1 0-5 1.9-5 5v2z" />
                              </svg>
                              <span>{lang === "ar" ? "تسجيل الدخول بحساب Facebook" : "Continue with Facebook"}</span>
                            </button>

                            <button 
                              type="button"
                              onClick={handleSignInWithGoogle}
                              className="w-full py-2.5 px-4 bg-rose-500 hover:bg-rose-600 active:scale-95 transition text-white rounded-2xl text-xs font-bold flex items-center justify-center gap-2"
                            >
                              <svg className="w-4 h-4 text-white fill-current" viewBox="0 0 24 24">
                                <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.53-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C17.955 2.192 15.34 1 12.24 1 6.033 1 12.24s5.033 11.24 11.24 11.24c6.478 0 10.793-4.537 10.793-10.986 0-.743-.08-1.3-.176-1.852l-10.617-.362z" />
                              </svg>
                              <span>{lang === "ar" ? "تسجيل الدخول باستخدام Google" : "Continue with Google"}</span>
                            </button>

                            <div className="relative my-1 flex items-center justify-center">
                              <span className={`absolute px-3 text-[9px] uppercase font-black tracking-widest ${phoneTheme === 'dark' ? 'bg-slate-950 text-white/30' : 'bg-white text-slate-400'}`}>{lang === "ar" ? "أو تجربة فورية" : "OR INSTANT DEMO"}</span>
                              <div className="w-full border-t border-white/5"></div>
                            </div>

                            <button 
                              type="button"
                              onClick={() => {
                                // Trigger mock user login
                                setMockUser({
                                  displayName: lang === "ar" ? "مصطفى يونس" : "Mostafa Younis",
                                  email: "mostafa08014153@gmail.com",
                                  photoURL: "https://api.dicebear.com/7.x/avataaars/svg?seed=Mostafa",
                                  uid: "mock_hero_admin_mostafa"
                                });
                                // Set profile state locally as Admin for premium feel!
                                setUserProfile({
                                  uid: "mock_hero_admin_mostafa",
                                  username: lang === "ar" ? "مصطفى يونس" : "Mostafa Younis",
                                  email: "mostafa08014153@gmail.com",
                                  profilePic: "https://api.dicebear.com/7.x/avataaars/svg?seed=Mostafa",
                                  bio: lang === "ar" ? "مؤسس تطبيق فسحني - دليلك الذكي للخروجات" : "Founder of Fassahni - Your Intelligent Outings Guide",
                                  savedPlaceIds: [],
                                  contributionsCount: 15,
                                  likesReceived: 42,
                                  customLists: []
                                });
                                setShowAuthWarning(false);
                              }}
                              className="w-full py-2.5 px-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 active:scale-95 transition text-white rounded-2xl text-[11px] font-black flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/10 cursor-pointer"
                            >
                              🚀 <span>{lang === "ar" ? "اضغط هنا للدخول الفوري كزائر (بدون تسجيل)" : "Click here for instant guest access"}</span>
                            </button>
                          </div>
                        ) : (
                          <form onSubmit={handleEmailAuthSubmit} className="w-full flex flex-col gap-2.5 text-right font-sans" dir="rtl">
                            {isSignUp && (
                              <div className="flex flex-col gap-1 text-right">
                                <label className="text-[10px] font-bold text-white/50 pr-1">{lang === "ar" ? "الاسم الشخصي" : "Username"}</label>
                                <input
                                  type="text"
                                  value={usernameInput}
                                  onChange={(e) => setUsernameInput(e.target.value)}
                                  placeholder={lang === "ar" ? "اكتب اسمك هنا" : "Enter your name"}
                                  className="w-full p-2.5 rounded-xl text-xs bg-[#0b0e1b] border border-white/10 text-white focus:outline-none focus:border-rose-500 text-right font-bold"
                                  required
                                />
                              </div>
                            )}

                            <div className="flex flex-col gap-1 text-right">
                              <label className="text-[10px] font-bold text-white/50 pr-1">{lang === "ar" ? "البريد الإلكتروني" : "Email Address"}</label>
                              <input
                                type="email"
                                value={emailInput}
                                onChange={(e) => setEmailInput(e.target.value)}
                                placeholder="name@example.com"
                                className="w-full p-2.5 rounded-xl text-xs bg-[#0b0e1b] border border-white/10 text-white focus:outline-none focus:border-rose-500 text-left"
                                required
                              />
                            </div>

                            <div className="flex flex-col gap-1 text-right">
                              <label className="text-[10px] font-bold text-white/50 pr-1">{lang === "ar" ? "كلمة المرور" : "Password"}</label>
                              <input
                                type="password"
                                value={passwordInput}
                                onChange={(e) => setPasswordInput(e.target.value)}
                                placeholder="••••••••"
                                className="w-full p-2.5 rounded-xl text-xs bg-[#0b0e1b] border border-white/10 text-white focus:outline-none focus:border-rose-500 text-left animate-none"
                                required
                              />
                            </div>

                            {authError && (
                              <p className="text-[10px] text-rose-400 font-bold leading-tight mt-1 text-center bg-rose-500/10 p-2 rounded-lg border border-rose-500/10">
                                {authError}
                              </p>
                            )}

                            <button
                              type="submit"
                              disabled={authEmailLoading}
                              className="w-full mt-1 py-2.5 bg-rose-500 hover:bg-rose-600 disabled:opacity-50 active:scale-95 transition text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-rose-500/20 cursor-pointer"
                            >
                              {authEmailLoading && <div className="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin"></div>}
                              <span>
                                {isSignUp 
                                  ? (lang === "ar" ? "إنشاء حساب جديد" : "Create New Account") 
                                  : (lang === "ar" ? "تسجيل الدخول سحابياً" : "Sign In Securely")}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => { setIsSignUp(!isSignUp); setAuthError(""); }}
                              className="text-[10px] text-center text-rose-400 font-black hover:underline mt-1 cursor-pointer block mx-auto bg-transparent border-none decoration-none"
                            >
                              {isSignUp 
                                ? (lang === "ar" ? "لديك حساب بالفعل؟ سجل دخولك" : "Already have an account? Sign In") 
                                : (lang === "ar" ? "ليس لديك حساب؟ سجل حساباً جديداً" : "Don't have an account? Sign Up")}
                            </button>
                          </form>
                        )}
                        
                        <div className="w-full text-center mt-1 border-t border-white/5 pt-2">
                          <span className="text-[9px] text-emerald-400 font-medium">
                            ● {lang === "ar" ? "اتصال بقواعد Firebase نشط" : "Live Firebase Instance Connected"}
                          </span>
                        </div>
                      </div>
                    ) : (
                      // Profile Display (For either Mock or Real User)
                      <div className="flex flex-col gap-4">
                        <div className="flex flex-col items-center p-4">
                          <div className="w-20 h-20 rounded-full border-2 border-rose-500 overflow-hidden relative shadow-lg">
                            <img 
                              src={userProfile?.profilePic || currentUser?.photoURL || "https://api.dicebear.com/7.x/avataaars/svg?seed=Mostafa"} 
                              className="w-full h-full object-cover" 
                              alt="" 
                            />
                          </div>
                          <div className="flex items-center gap-1.5 mt-2 justify-center">
                            <h3 className="text-sm font-bold">
                              {userProfile?.username || currentUser?.displayName || "مستكشف"}
                            </h3>
                            {userProfile?.role === "admin" && (
                              <span className="text-[8px] bg-purple-500/20 text-purple-300 font-bold px-1.5 py-0.5 rounded-full border border-purple-500/30">
                                ⭐ {lang === "ar" ? "مسؤول" : "Admin"}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-white/40">
                            {userProfile?.email || currentUser?.email || ""}
                          </p>

                          <div className="flex gap-2.5 my-3 w-full">
                            <div className={`flex-1 p-2 rounded-2xl border text-center ${phoneTheme === "dark" ? "bg-white/5 border-white/5" : "bg-white border-slate-200"}`}>
                              <span className="text-xs font-black block">{userProfile?.contributionsCount || 0}</span>
                              <span className="text-[8px] text-white/40 uppercase">{lang === "ar" ? "المساهمات" : "Contributions"}</span>
                            </div>
                            <div className={`flex-1 p-2 rounded-2xl border text-center ${phoneTheme === "dark" ? "bg-white/5 border-white/5" : "bg-white border-slate-200"}`}>
                              <span className="text-xs font-black block">{userProfile?.likesReceived || 0}</span>
                              <span className="text-[8px] text-white/40 uppercase">{lang === "ar" ? "لايكات مستلمة" : "Likes Recv"}</span>
                            </div>
                            <div className={`flex-1 p-2 rounded-2xl border text-center ${phoneTheme === "dark" ? "bg-white/5 border-white/5" : "bg-white border-slate-200"}`}>
                              <span className="text-xs font-black block">{(userProfile?.contributionsCount || 0) * 100 + (userProfile?.likesReceived || 0) * 10 || 120}</span>
                              <span className="text-[8px] text-white/40 uppercase">{lang === "ar" ? "نقاط الخبرة" : "Points"}</span>
                            </div>
                          </div>

                          <div className="w-full border-t border-white/5 pt-2.5 mt-1">
                            {isEditingBio ? (
                              <div className="flex flex-col gap-2">
                                <textarea
                                  value={newBioInput}
                                  onChange={(e) => setNewBioInput(e.target.value)}
                                  className="w-full p-2 text-xs bg-black/40 text-white rounded-xl border border-white/10 text-right focus:outline-none focus:border-rose-500"
                                  rows={2}
                                  maxLength={150}
                                />
                                <div className="flex justify-end gap-2">
                                  <button
                                    onClick={() => setIsEditingBio(false)}
                                    className="px-2.5 py-1 text-[9px] bg-white/5 hover:bg-white/10 rounded-lg text-white/60 transition"
                                  >
                                    {lang === "ar" ? "إلغاء" : "Cancel"}
                                  </button>
                                  <button
                                    onClick={handleUpdateBio}
                                    className="px-3 py-1 text-[9px] bg-rose-500 hover:bg-rose-600 rounded-lg text-white font-bold transition"
                                  >
                                    {lang === "ar" ? "حفظ" : "Save"}
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center gap-1 justify-center">
                                <p className="text-xs text-white/70 italic max-w-xs text-center leading-relaxed">
                                  {userProfile?.bio || (lang === "ar" 
                                    ? "عاشق لفسحني واستكشاف الأماكن الجديدة والأنشطة المميزة في مصر!" 
                                    : "Local explorer scouting amazing local outings and spots!")}
                                </p>
                                {fbUser && (
                                  <button
                                    onClick={() => {
                                      setNewBioInput(userProfile?.bio || "");
                                      setIsEditingBio(true);
                                    }}
                                    className="text-[9px] text-rose-400 hover:text-rose-300 transition underline mt-1.5"
                                  >
                                    ✍️ {lang === "ar" ? "تعديل النبذة التعريفية" : "Edit Bio"}
                                  </button>
                                )}
                              </div>
                            )}
                          </div>

                          {userProfile?.role === "admin" && (
                            <button 
                              onClick={() => {
                                fetchSubmissions();
                                setActiveTab("admin");
                              }}
                              className="mt-4 w-full py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-extrabold rounded-2xl text-[10px] flex items-center justify-center gap-1.5 shadow-md shadow-purple-500/20 active:scale-95 transition"
                            >
                              <Shield className="w-3.5 h-3.5 text-purple-200" />
                              <span>{lang === "ar" ? "لوحة الإدارة والمراجعة" : "Open Admin Control Panel"}</span>
                            </button>
                          )}

                          {currentUser && (
                            <button 
                              onClick={handleSignOut}
                              className="mt-4 px-4 py-1.5 bg-white/10 hover:bg-white/20 active:scale-95 transition rounded-xl text-[10px] font-bold text-rose-400"
                            >
                              {lang === "ar" ? "تسجيل الخروج" : "Sign Out"}
                            </button>
                          )}
                        </div>

                        <div className="text-right">
                          <h4 className="text-xs font-bold uppercase text-white/40 mb-2">
                            {lang === "ar" ? "أحدث مشاركاتي" : "My Reviews"}
                          </h4>
                          <div className="flex flex-col gap-2.5">
                            <div className={`p-3 rounded-2xl border text-right text-xs ${phoneTheme === "dark" ? "bg-white/5 border-white/5" : "bg-white border-slate-200"}`}>
                              <div className="flex justify-between items-center mb-1">
                                <span className="text-[9px] text-white/40">2026-06-11</span>
                                <div className="flex text-amber-400">⭐⭐⭐⭐⭐</div>
                              </div>
                              <p className="font-semibold text-[11px] mb-1">جرانيتا - سحر الزمالك</p>
                              <p className="text-white/60 leading-relaxed text-[11px]">
                                {lang === "ar" 
                                  ? "مكان غني عن التعريف، الديكورات رجعتنا للزمن الجميل والقهوة والحلويات روعة الف شكر!" 
                                  : "An iconic place. Decor takes you back in time and coffee/pastries are exceptional."}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 5: ADD NEW PLACE */}
                {activeTab === "add" && (
                  <div className="text-right flex flex-col gap-4">
                    <div>
                      <h3 className="text-md font-black text-rose-400">
                        {lang === "ar" ? "أضف مكاناً جديداً 📍" : "Submit New Venue"}
                      </h3>
                      <p className="text-[11px] text-white/50">
                        {lang === "ar" 
                          ? "شارك المعرفة! سيتم مراجعة طلبك يدويّاً من قبل مشرفي المنصة قبل نشره للعامة." 
                          : "Help others discover Egypt. All submissions undergo admin approval."}
                      </p>
                    </div>

                    {newPlaceSuccess ? (
                      <div className="p-6 bg-emerald-500/10 border border-emerald-500/30 rounded-3xl text-center space-y-2">
                        <div className="text-4xl text-emerald-400">🎉</div>
                        <h4 className="text-sm font-bold text-emerald-300">
                          {lang === "ar" ? "تم إرسال الاقتراح بنجاح!" : "Sent Successfully!"}
                        </h4>
                        <p className="text-[10px] text-white/60 leading-relaxed">
                          {lang === "ar" 
                            ? "شكراً لمساهمتك القيمة. تم إدراج المكان في قائمة الانتظار للمراجعة." 
                            : "Your place metadata has been routed for moderator review."}
                        </p>
                      </div>
                    ) : (
                      <form onSubmit={handleAddPlaceSubmit} className={`p-4 rounded-3xl border flex flex-col gap-3 ${
                        phoneTheme === "dark" ? "bg-white/5 border-white/5" : "bg-white border-slate-200 text-slate-800"
                      }`}>
                        
                        <div>
                          <label className="text-[10px] font-bold text-white/40 block mb-1">
                            {lang === "ar" ? "اسم المكان (بالعربية) *" : "Arabic Place Name *"}
                          </label>
                          <input 
                            type="text"
                            required
                            className={`w-full text-xs rounded-xl px-2.5 py-1.5 border outline-none ${
                              phoneTheme === "dark" ? "bg-slate-900 border-white/10 text-white" : "bg-slate-100 border-slate-200"
                            }`}
                            placeholder="جرانيتا الزمالك"
                            value={addForm.name}
                            onChange={(e) => setAddForm({...addForm, name: e.target.value})}
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-white/40 block mb-1">
                            {lang === "ar" ? "اسم المكان (بالإنجليزية)" : "English Place Name"}
                          </label>
                          <input 
                            type="text"
                            className={`w-full text-xs rounded-xl px-2.5 py-1.5 border outline-none ${
                              phoneTheme === "dark" ? "bg-slate-900 border-white/10 text-white" : "bg-slate-100 border-slate-200"
                            }`}
                            placeholder="Granita Zamalek"
                            value={addForm.nameEn}
                            onChange={(e) => setAddForm({...addForm, nameEn: e.target.value})}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] font-bold text-white/40 block mb-1">
                              {lang === "ar" ? "القسم *" : "Category *"}
                            </label>
                            <select 
                              className={`w-full text-xs rounded-xl px-2 py-1.5 border outline-none ${
                                phoneTheme === "dark" ? "bg-slate-900 border-white/10 text-white" : "bg-slate-100 border-slate-200"
                              }`}
                              value={addForm.category}
                              onChange={(e) => setAddForm({...addForm, category: e.target.value as any})}
                            >
                              {Object.values(PlaceCategory).map(v => (
                                <option key={v} value={v}>{v}</option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="text-[10px] font-bold text-white/40 block mb-1">
                              {lang === "ar" ? "الميزانية *" : "Budget *"}
                            </label>
                            <select 
                              className={`w-full text-xs rounded-xl px-2 py-1.5 border outline-none ${
                                phoneTheme === "dark" ? "bg-slate-900 border-white/10 text-white" : "bg-slate-100 border-slate-200"
                              }`}
                              value={addForm.priceRange}
                              onChange={(e) => setAddForm({...addForm, priceRange: e.target.value as any})}
                            >
                              <option value={BudgetRange.ECONOMIC}>{lang === "ar" ? "اقتصادي- رخيص" : "Eco ($)"}</option>
                              <option value={BudgetRange.MODERATE}>{lang === "ar" ? "متوسط القيمة" : "Mod ($$)"}</option>
                              <option value={BudgetRange.PREMIUM}>{lang === "ar" ? "مرتفع / فاخر" : "Prem ($$$)"}</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] font-bold text-white/40 block mb-1">
                              {lang === "ar" ? "المحافظة *" : "Governorate *"}
                            </label>
                            <input 
                              type="text"
                              required
                              className={`w-full text-xs rounded-xl px-2.5 py-1.5 border outline-none ${
                                phoneTheme === "dark" ? "bg-slate-900 border-white/10 text-white" : "bg-slate-100 border-slate-200"
                              }`}
                              value={addForm.governorate}
                              onChange={(e) => setAddForm({...addForm, governorate: e.target.value})}
                            />
                          </div>

                          <div>
                            <label className="text-[10px] font-bold text-white/40 block mb-1">
                              {lang === "ar" ? "المنطقة (المعادي، زمالك...) *" : "Area *"}
                            </label>
                            {!isCustomArea ? (
                              <select 
                                className={`w-full text-xs rounded-xl px-2 py-1.5 border outline-none ${
                                  phoneTheme === "dark" ? "bg-slate-900 border-white/10 text-white" : "bg-slate-100 border-slate-200"
                                }`}
                                value={addForm.area}
                                onChange={(e) => {
                                  if (e.target.value === "custom_unlisted") {
                                    setIsCustomArea(true);
                                    setAddForm({
                                      ...addForm,
                                      area: "",
                                      areaEn: ""
                                    });
                                    return;
                                  }
                                  const found = POPULAR_AREAS.find(x => x.name === e.target.value);
                                  setAddForm({
                                    ...addForm,
                                    area: e.target.value,
                                    areaEn: found ? found.nameEn : e.target.value
                                  });
                                }}
                              >
                                {POPULAR_AREAS.map(p => (
                                  <option key={p.name} value={p.name}>{p.name}</option>
                                ))}
                                <option value="custom_unlisted">{lang === "ar" ? "✍️ اكتب منطقة أخرى..." : "✍️ Type custom area..."}</option>
                              </select>
                            ) : (
                              <div className="space-y-2">
                                <div className="flex gap-2">
                                  <input 
                                    type="text"
                                    required
                                    placeholder={lang === "ar" ? "المنطقة بالعربية (مثال: محرم بك)" : "Area in Arabic (e.g., Moharram Bey)"}
                                    className={`flex-1 text-xs rounded-xl px-2.5 py-1.5 border outline-none ${
                                      phoneTheme === "dark" ? "bg-slate-900 border-white/10 text-white" : "bg-slate-100 border-slate-200"
                                    }`}
                                    value={addForm.area}
                                    onChange={(e) => setAddForm({ ...addForm, area: e.target.value })}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setIsCustomArea(false);
                                      setAddForm({
                                        ...addForm,
                                        area: POPULAR_AREAS[0].name,
                                        areaEn: POPULAR_AREAS[0].nameEn
                                      });
                                    }}
                                    className="px-2.5 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-[10px] font-bold rounded-xl border border-rose-500/20 active:scale-95 transition shrink-0"
                                  >
                                    {lang === "ar" ? "القائمة" : "Back"}
                                  </button>
                                </div>
                                <input 
                                  type="text"
                                  required
                                  placeholder={lang === "ar" ? "المنطقة بالإنجليزية (مثال: Moharrem Bey)" : "Area in English (e.g., Moharrem Bey)"}
                                  className={`w-full text-xs rounded-xl px-2.5 py-1.5 border outline-none ${
                                    phoneTheme === "dark" ? "bg-slate-900 border-white/10 text-white" : "bg-slate-100 border-slate-200"
                                  }`}
                                  value={addForm.areaEn}
                                  onChange={(e) => setAddForm({ ...addForm, areaEn: e.target.value })}
                                />
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Interactive Image Choice: Camera or Album */}
                        <div className="space-y-1.5 border-t border-b border-white/5 py-3">
                          <label className="text-[10px] font-bold text-white/40 block">
                            {lang === "ar" ? "صور المكان الجديد (كاميرا أو ألبوم) *" : "Upload Photos (Camera or Album) *"}
                          </label>
                          
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className={`flex-1 py-1 px-2 border rounded-xl flex items-center justify-center gap-1.5 text-[10px] font-bold transition active:scale-95 ${
                                phoneTheme === "dark" 
                                  ? "bg-slate-900 border-white/10 text-white hover:bg-slate-800" 
                                  : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200"
                              }`}
                            >
                              <Image className="w-3.5 h-3.5 text-rose-400" />
                              <span>{lang === "ar" ? "ألبوم الصور" : "Photo Album"}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => cameraInputRef.current?.click()}
                              className={`flex-1 py-1 px-2 border rounded-xl flex items-center justify-center gap-1.5 text-[10px] font-bold transition active:scale-95 ${
                                phoneTheme === "dark" 
                                  ? "bg-slate-900 border-white/10 text-white hover:bg-slate-800" 
                                  : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200"
                              }`}
                            >
                              <Camera className="w-3.5 h-3.5 text-emerald-400" />
                              <span>{lang === "ar" ? "التقاط بالكاميرا" : "Take Camera"}</span>
                            </button>
                          </div>

                          {/* Hidden Inputs */}
                          <input 
                            type="file" 
                            ref={fileInputRef} 
                            onChange={handleImageFileChange} 
                            accept="image/*" 
                            className="hidden" 
                          />
                          <input 
                            type="file" 
                            ref={cameraInputRef} 
                            onChange={handleImageFileChange} 
                            accept="image/*" 
                            capture="environment" 
                            className="hidden" 
                          />

                          {/* Preview container */}
                          {addForm.coverImage && (
                            <div className="relative mt-2 rounded-2xl overflow-hidden border border-white/10 h-28 group bg-black/40 text-right">
                              <img 
                                src={addForm.coverImage} 
                                className="w-full h-full object-cover" 
                                alt="Cover preview" 
                              />
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-[10px] text-white/80 font-bold">
                                {lang === "ar" ? "معاينة الغلاف النشط حياً" : "Current Cover Active Preview"}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Google Maps Coordinates / Link Picker */}
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <label className="text-[10px] font-bold text-white/40">
                              {lang === "ar" ? "رابط موقع خرائط جوجل *" : "Google Maps Link *"}
                            </label>
                            
                            <button
                              type="button"
                              onClick={() => setShowMiniMap(!showMiniMap)}
                              className="text-[9px] text-rose-400 font-bold underline hover:text-rose-300"
                            >
                              {showMiniMap 
                                ? (lang === "ar" ? "إغلاق الخريطة" : "Close Map Helper") 
                                : (lang === "ar" ? "🗺️ تحديد من الخريطة حياً" : "🗺️ Tap Map To Pinpoint")}
                            </button>
                          </div>

                          {/* Interactive Map Picker Block */}
                          {showMiniMap && (
                            <div className="p-2 mb-2 bg-slate-900/60 rounded-2xl border border-rose-500/20 text-center space-y-2">
                              <p className="text-[9px] text-white/60 leading-relaxed font-bold">
                                {lang === "ar" 
                                  ? "اضغط لتحديد الموقع في مصر، وسنقوم بإنشاء إحداثيات ورابط جوجل مابس فوراً!" 
                                  : "Tap any Egyptian hot-spot on the micro-grid to auto-generate maps link!"}
                              </p>
                              
                              <div className="grid grid-cols-2 gap-1.5 text-right">
                                {[
                                  { nameAr: "المعادي - شارع 9", nameEn: "Maadi Road 9", lat: 29.9602, lng: 31.2721 },
                                  { nameAr: "الزمالك - شارع ٢٦ يوليو", nameEn: "Zamalek 26th July", lat: 30.0617, lng: 31.2183 },
                                  { nameAr: "التجمع الخامس - القاهرة الجديدة", nameEn: "New Cairo 5th Settl.", lat: 30.0074, lng: 31.4285 },
                                  { nameAr: "مصر الجديدة - الكوربة", nameEn: "Heliopolis Korba", lat: 30.0911, lng: 31.3253 },
                                  { nameAr: "الإسكندرية - طريق الكورنيش", nameEn: "Alex Corniche Stanley", lat: 31.2338, lng: 29.9489 },
                                  { nameAr: "سموحة - الإسكندرية", nameEn: "Smouha Alexandria", lat: 31.2089, lng: 29.9554 }
                                ].map((loc) => (
                                  <button
                                    key={loc.nameEn}
                                    type="button"
                                    onClick={() => {
                                      setMapCoordinates({ lat: loc.lat, lng: loc.lng });
                                      const generatedUrl = `https://maps.google.com/?q=${loc.lat},${loc.lng}`;
                                      setAddForm(prev => ({
                                        ...prev,
                                        googleMapsUrl: generatedUrl,
                                        address: `${loc.nameAr}، مصر`,
                                        addressEn: `${loc.nameEn}, Egypt`
                                      }));
                                    }}
                                    className={`py-1 px-1.5 rounded-xl border text-[9px] font-bold transition flex items-center justify-between ${
                                      mapCoordinates?.lat === loc.lat 
                                        ? "bg-rose-500/20 border-rose-500 text-rose-300"
                                        : "bg-white/5 border-white/5 text-white/70 hover:bg-white/10"
                                    }`}
                                  >
                                    <span>📍 {lang === "ar" ? loc.nameAr : loc.nameEn}</span>
                                    {mapCoordinates?.lat === loc.lat && <span className="text-[7px] uppercase font-mono text-emerald-400">PINNED</span>}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          <input 
                            type="url"
                            required
                            className={`w-full text-xs rounded-xl px-2.5 py-1.5 border outline-none ${
                              phoneTheme === "dark" ? "bg-slate-900 border-white/10 text-white" : "bg-slate-100 border-slate-200"
                            }`}
                            placeholder="https://maps.google.com/?q=lat,lng"
                            value={addForm.googleMapsUrl}
                            onChange={(e) => setAddForm({...addForm, googleMapsUrl: e.target.value})}
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-white/40 block mb-1">
                            {lang === "ar" ? "الوصف التفصيلي (بالعربية) *" : "Arabic Description *"}
                          </label>
                          <textarea 
                            required
                            rows={2}
                            maxLength={500}
                            className={`w-full text-xs rounded-xl px-2.5 py-1.5 border outline-none resize-none ${
                              phoneTheme === "dark" ? "bg-slate-900 border-white/10 text-white" : "bg-slate-100 border-slate-200"
                            }`}
                            value={addForm.description}
                            onChange={(e) => setAddForm({...addForm, description: e.target.value})}
                          />
                        </div>

                        {/* Attribute checklist toggles */}
                        <div>
                          <label className="text-[10px] font-bold text-white/40 block mb-1">
                            {lang === "ar" ? "مواصفات وتسهيلات المتوفرة" : "Visual Features"}
                          </label>
                          <div className="grid grid-cols-2 gap-1.5 pt-1">
                            {Object.keys(addAttributes).map(k => {
                              const key = k as keyof PlaceAttributes;
                              return (
                                <button
                                  key={key}
                                  type="button"
                                  onClick={() => setAddAttributes({...addAttributes, [key]: !addAttributes[key]})}
                                  className={`py-1 px-1.5 rounded-lg border text-[9px] font-semibold text-right flex items-center justify-between gap-1 transition ${
                                    addAttributes[key] 
                                      ? "bg-rose-500/20 text-rose-300 border-rose-500/40" 
                                      : phoneTheme === "dark" ? "bg-slate-900/50 border-white/5 text-white/50" : "bg-slate-50 border-slate-200 text-slate-500"
                                  }`}
                                >
                                  <span>{lang === "ar" ? attributeLabels[key]?.ar : attributeLabels[key]?.en}</span>
                                  {addAttributes[key] ? <Check className="w-2.5 h-2.5 text-rose-400" /> : <X className="w-2.5 h-2.5 text-slate-500" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={newPlaceSubmitting}
                          className="w-full py-2.5 bg-rose-500 hover:bg-rose-600 font-bold rounded-2xl text-xs text-white shadow-lg active:scale-95 disabled:opacity-50 transition mt-2"
                        >
                          {newPlaceSubmitting ? "⏳ جاري الإرسال للمشرفين..." : `📌 ${lang === "ar" ? "تقديم المكان للمراجعة" : "Submit Spot For Approval"}`}
                        </button>
                      </form>
                    )}
                  </div>
                )}

                {/* TAB 6: SIMULATION CONTROLLED ADMIN PANEL */}
                {activeTab === "admin" && (
                  <div className="text-right flex flex-col gap-4">
                    <div className="flex items-center gap-1.5 border-b border-white/10 pb-1.5">
                      <Shield className="w-5 h-5 text-purple-400" />
                      <div>
                        <h3 className="text-sm font-black text-purple-300">
                          {lang === "ar" ? "مركز مراجعة وإدارة المشرفين" : "Admin Panel Simulator"}
                        </h3>
                        <p className="text-[10px] text-white/50">
                          {lang === "ar" ? "أجهزة تحكم كاملة بالمقترحات والشبهات" : "Complete oversight of pending community creations"}
                        </p>
                      </div>
                    </div>

                    {/* Admin submissions list */}
                    <div>
                      <h4 className="text-xs font-bold text-white/40 block mb-2 uppercase">
                        {lang === "ar" ? "طوابير مراجعة الأماكن الجديدة" : "Pending Approvals"} (
                        {adminSubmissions.filter(x => x.status === "pending").length})
                      </h4>

                      {adminSubmissions.filter(x => x.status === "pending").length === 0 ? (
                        <div className="p-6 bg-slate-900/30 rounded-2xl border border-white/5 text-center text-xs text-white/30 space-y-1">
                          <CheckCircle className="w-6 h-6 mx-auto text-emerald-400" />
                          <p>{lang === "ar" ? "كل الأماكن المقترحة تمت مراجعتها بالكامل!" : "All submissions audited!"}</p>
                          <button 
                            onClick={async () => {
                              // Seed a mock pending submission onto Express
                              const mockSub = {
                                name: "كافيه سيراميكا - الزمالك",
                                nameEn: "Ceramica Cafe",
                                category: PlaceCategory.CAFES,
                                governorate: "القاهرة",
                                governorateEn: "Cairo",
                                area: "الزمالك",
                                areaEn: "Zamalek",
                                priceRange: BudgetRange.ECONOMIC,
                                description: "كافيه مخصص لمحبي الهوايات وصناعة الفخار بأجواء هادئة",
                                address: "12 شارع حسن صبري، الزمالك",
                                openingHours: "10 AM - 12 PM",
                                googleMapsUrl: "https://maps.google.com/?q=Zamalek",
                                coverImage: "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80"
                              };
                              try {
                                await fetch("/api/submissions", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify(mockSub)
                                });
                                fetchSubmissions();
                              } catch(e){}
                            }}
                            className="mt-2 text-[9px] bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 font-bold px-2 py-1 rounded"
                          >
                            ➕ {lang === "ar" ? "أدخل مقترحاً عشوائياً كتجربة" : "Seed Sample Proposal"}
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-3">
                          {adminSubmissions
                            .filter(x => x.status === "pending")
                            .map((sub: any) => (
                              <div key={sub.id} className="p-3 bg-slate-900/80 rounded-2xl border border-purple-500/20 text-right space-y-2">
                                <div className="flex items-start justify-between">
                                  <div>
                                    <h4 className="text-xs font-black text-white">{sub.name}</h4>
                                    <span className="text-[10px] text-rose-400 font-bold">{sub.category} · {sub.area}</span>
                                  </div>
                                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 font-bold uppercase">
                                    Pending
                                  </span>
                                </div>
                                <p className="text-[10px] text-white/70 line-clamp-2 leading-relaxed">{sub.description}</p>
                                
                                <div className="bg-white/5 rounded-xl p-2 text-[9px] text-white/50 space-y-1">
                                  <p>📍 {sub.address}</p>
                                  <p>🔗 <span className="text-blue-400 underline truncate inline-block max-w-[200px]">{sub.googleMapsUrl}</span></p>
                                </div>

                                <div className="flex gap-2 justify-end pt-1">
                                  <button
                                    onClick={() => handleRejectSubmission(sub.id)}
                                    className="px-2.5 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl text-[10px] font-bold"
                                  >
                                    ❌ {lang === "ar" ? "رفض كسبام" : "Reject"}
                                  </button>
                                  <button
                                    onClick={() => handleApproveSubmission(sub.id, sub)}
                                    className="px-2.5 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 rounded-xl text-[10px] font-bold"
                                  >
                                    ✓ {lang === "ar" ? "موافقة ونشر" : "Approve & Publish"}
                                  </button>
                                </div>
                              </div>
                            ))}
                        </div>
                      )}
                    </div>

                    {/* Admin analytics summary inside simulator */}
                    <div className="bg-gradient-to-tr from-[#1e1b4b] to-slate-950 p-3 rounded-2xl border border-white/5 space-y-2 text-right">
                      <span className="text-[9px] text-white/40 block font-bold uppercase">{lang === "ar" ? "إحصائيات المنصة الكلية" : "Platform Analytics Insights"}</span>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="bg-white/5 rounded-xl p-2">
                          <span className="text-xs font-bold text-white block">{places.length}</span>
                          <span className="text-[8px] text-white/40">{lang === "ar" ? "أماكن معتمدة" : "Total Approved"}</span>
                        </div>
                        <div className="bg-white/5 rounded-xl p-2">
                          <span className="text-xs font-bold text-rose-400 block">4.7</span>
                          <span className="text-[8px] text-white/40">{lang === "ar" ? "متوسط التقييم" : "Avg Rating"}</span>
                        </div>
                        <div className="bg-white/5 rounded-xl p-2">
                          <span className="text-xs font-bold text-purple-300 block">2,450</span>
                          <span className="text-[8px] text-white/40">{lang === "ar" ? "تحميلات التطبيق" : "Installs"}</span>
                        </div>
                        <div className="bg-white/5 rounded-xl p-2">
                          <span className="text-xs font-bold text-amber-300 block">EGP 15.4K</span>
                          <span className="text-[8px] text-white/40">{lang === "ar" ? "أرباح إعلانية تقديرية" : "Est Ad Revenue"}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

              </div>

              {/* BOTTOM NAVIGATION BAR OF THE PHONE */}
              <nav style={{ paddingBottom: "calc(1.5rem + env(safe-area-inset-bottom, 0px))" }} className={`fixed bottom-0 left-0 right-0 md:hidden flex justify-between items-center border-t transition z-40 px-3 pt-1.5 backdrop-blur-md shadow-[0_-8px_30px_rgb(0,0,0,0.3)] ${
                phoneTheme === "dark" 
                  ? "border-white/5 bg-slate-950/90 text-white" 
                  : "border-slate-200/80 bg-white/95 text-slate-800"
              }`}>
                
                {/* Home navigation button */}
                <button 
                  onClick={() => {
                    setActiveTab("home");
                    setShowPlaceDetailsInsideApp(false);
                  }}
                  className={`flex-1 py-1.5 flex flex-col items-center gap-0.5 transition ${
                    activeTab === "home" 
                      ? "text-rose-500 font-bold" 
                      : phoneTheme === "dark" ? "text-white/40 hover:text-white" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Compass className="w-4 h-4" />
                  <span className="text-[8px]">{lang === "ar" ? "الرئيسية" : "Home"}</span>
                </button>

                {/* Custom active AI feature with glowing indicator */}
                <button 
                  onClick={() => {
                    setActiveTab("discover");
                    setShowPlaceDetailsInsideApp(false);
                  }}
                  className={`flex-1 py-1.5 flex flex-col items-center gap-0.5 transition ${
                    activeTab === "discover" 
                      ? "text-rose-500 font-bold" 
                      : phoneTheme === "dark" ? "text-white/40 hover:text-white" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-violet-400" />
                  <span className="text-[8px]">{lang === "ar" ? "فسحني AI" : "AI Planner"}</span>
                </button>

                {/* Central Submission Floating Button */}
                <div className="flex-1 flex justify-center -mt-6">
                  <button 
                    onClick={() => {
                      setActiveTab("add");
                      setShowPlaceDetailsInsideApp(false);
                    }}
                    className="w-10 h-10 bg-gradient-to-r from-rose-500 to-orange-500 rounded-full flex items-center justify-center border-4 border-slate-900 shadow-md shadow-rose-500/35 hover:scale-105 active:scale-95 transition"
                    title="Add proposed place"
                  >
                    <Plus className="w-5 h-5 text-white" />
                  </button>
                </div>

                {/* Favorites button */}
                <button 
                  onClick={() => {
                    setActiveTab("lists");
                    setShowPlaceDetailsInsideApp(false);
                  }}
                  className={`flex-1 py-1.5 flex flex-col items-center gap-0.5 transition ${
                    activeTab === "lists" 
                      ? "text-rose-500 font-bold" 
                      : phoneTheme === "dark" ? "text-white/40 hover:text-white" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Bookmark className="w-4 h-4" />
                  <span className="text-[8px]">{lang === "ar" ? "المفضلة" : "Favorites"}</span>
                </button>

                {/* Profiles button */}
                <button 
                  onClick={() => {
                    setActiveTab("profile");
                    setShowPlaceDetailsInsideApp(false);
                  }}
                  className={`flex-1 py-1.5 flex flex-col items-center gap-0.5 transition ${
                    activeTab === "profile" 
                      ? "text-rose-500 font-bold" 
                      : phoneTheme === "dark" ? "text-white/40 hover:text-white" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span className="text-[8px]">{lang === "ar" ? "بروفايلي" : "My Profile"}</span>
                </button>

              </nav>

        {false && selectedPlace && (
          <div className="hidden">
            
            {/* Selected Place Detail View framed as an expansive preview card */}
            <div className="rounded-3xl bg-white/5 border border-white/10 overflow-hidden shadow-2xl relative backdrop-blur-md">
              <div className="h-56 relative overflow-hidden bg-slate-800">
                <img 
                  src={selectedPlace.coverImage} 
                  alt={selectedPlace.name} 
                  className="w-full h-full object-cover"
                />
                
                {/* Visual Badges overlay */}
                <div className="absolute top-4 left-4 flex gap-1.5">
                  <span className="bg-rose-500 text-white font-bold text-[10px] px-2.5 py-1 rounded-xl shadow-md">
                    {selectedPlace.category}
                  </span>
                  <span className="bg-green-600 text-white font-bold text-[10px] px-2 py-1 rounded-xl shadow-md font-mono">
                    {getPriceBadge(selectedPlace.priceRange)}
                  </span>
                </div>

                <div className="absolute top-4 right-4 flex gap-2">
                  {/* Like Button */}
                  <button 
                    onClick={() => handleLikePlace(selectedPlace.id)}
                    className="p-1.5 bg-black/70 hover:bg-black/90 backdrop-blur-md rounded-2xl text-white transition active:scale-90 flex items-center gap-1.5 border border-white/10"
                    title={lang === "ar" ? "أعجبني" : "Like"}
                  >
                    <Heart className={`w-3.5 h-3.5 transition-transform ${likedPlaces.includes(selectedPlace.id) ? "text-rose-500 fill-rose-500 scale-110" : "text-white"}`} />
                    <span className="text-[10px] font-black leading-none pt-0.5">
                      {selectedPlace.likesCount ?? (Math.floor(selectedPlace.rating * 10) + 12)}
                    </span>
                  </button>

                  {/* Bookmark Button */}
                  <button 
                    onClick={() => toggleSavePlace(selectedPlace.id)}
                    className="p-1.5 bg-black/70 hover:bg-black/90 backdrop-blur-md rounded-full text-white transition active:scale-90 border border-white/10"
                    title={lang === "ar" ? "حفظ بالمفضلة" : "Save Bookmark"}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${savedIds.includes(selectedPlace.id) ? "text-amber-400 fill-amber-400" : "text-white"}`} />
                  </button>
                </div>

                {/* Rating card overlay */}
                <div className="absolute bottom-4 right-4 bg-black/75 backdrop-blur-md px-3 py-1.5 rounded-2xl flex items-center gap-1.5 text-white shadow-lg">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <span className="font-extrabold text-sm">{selectedPlace.rating}</span>
                  <span className="text-[10px] text-white/60">
                    ({selectedPlace.reviews.length} {lang === "ar" ? "تقييم" : "reviews"})
                  </span>
                </div>
              </div>

              {/* Detail specs */}
              <div className="p-5 space-y-4">
                
                {/* Place Name and Area Details */}
                <div className="text-right">
                  <h2 className="text-xl font-black text-white leading-tight">
                    {lang === "ar" ? selectedPlace.name : selectedPlace.nameEn}
                  </h2>
                  <div className="flex justify-end items-center gap-2 mt-1 text-xs text-white/50">
                    <span className="flex items-center gap-0.5 text-rose-400 font-bold">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{lang === "ar" ? selectedPlace.area : selectedPlace.areaEn}</span>
                    </span>
                    <span>·</span>
                    <span>{lang === "ar" ? selectedPlace.governorate : selectedPlace.governorateEn}</span>
                  </div>
                </div>

                {/* Descriptions */}
                <div className="text-right leading-relaxed text-xs text-white/70 bg-white/5 rounded-2xl p-3 border border-white/5">
                  <p>{lang === "ar" ? selectedPlace.description : selectedPlace.descriptionEn}</p>
                </div>

                {/* visual key attributes summary */}
                <div>
                  <h4 className="text-[10px] font-bold text-white/40 uppercase tracking-widest text-right mb-2">
                    {lang === "ar" ? "المميزات المتاحة" : "Facilities & Attributes"}
                  </h4>
                  <div className="flex flex-wrap gap-1.5 justify-end">
                    {Object.entries(selectedPlace.attributes).map(([key, isEnabled]) => {
                      const attr = attributeLabels[key as keyof typeof attributeLabels];
                      if (!attr) return null;
                      const IconComponent = attr.icon || Compass;
                      return (
                        <div 
                          key={key} 
                          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[10px] font-bold border transition ${
                            isEnabled 
                              ? "bg-rose-500/10 text-rose-300 border-rose-500/20" 
                              : "bg-white/5 text-white/30 border-white/5 opacity-50"
                          }`}
                        >
                          <span>{lang === "ar" ? attr.ar : attr.en}</span>
                          <IconComponent className="w-3 h-3 text-rose-400 shrink-0" />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Practical Directory Contact Info Block */}
                <div className="bg-[#1e293b]/50 rounded-2xl p-3 text-xs space-y-2 text-right border border-white/5">
                  <div className="flex justify-between items-center flex-row-reverse">
                    <span className="text-white/40 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-rose-400" />
                      <span>{lang === "ar" ? "ساعات العمل" : "Opening Hours"}</span>
                    </span>
                    <span className="font-semibold text-white/80">{lang === "ar" ? selectedPlace.openingHours : selectedPlace.openingHours}</span>
                  </div>

                  <div className="flex justify-between items-center flex-row-reverse">
                    <span className="text-white/40 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-rose-400" />
                      <span>{lang === "ar" ? "رقم التواصل" : "Contact"}</span>
                    </span>
                    <a href={`tel:${selectedPlace.contactNumber}`} className="font-semibold text-rose-400 hover:underline">{selectedPlace.contactNumber}</a>
                  </div>

                  <div className="flex justify-between items-center flex-row-reverse">
                    <span className="text-white/40 flex items-center gap-1">
                      <Map className="w-3.5 h-3.5 text-rose-400" />
                      <span>{lang === "ar" ? "موقع الخريطة" : "Google Maps"}</span>
                    </span>
                    <a 
                      href={selectedPlace.googleMapsUrl} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="text-blue-400 hover:underline inline-flex items-center gap-1"
                    >
                      <span>{lang === "ar" ? "فتح في الخرائط" : "Open Map"}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {/* Reviews Interactive Widget inside visual detail */}
                <div className="border-t border-white/10 pt-4 space-y-3">
                  <div className="flex items-center justify-between text-right">
                    <h4 className="text-[10px] font-bold text-white/40 uppercase tracking-widest">
                      {lang === "ar" ? "آراء العملاء والزوار" : "User Reviews & Ratings"}
                    </h4>
                    <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded-full text-white/60">
                      {selectedPlace.reviews.length} {lang === "ar" ? "تقييم" : "reviews"}
                    </span>
                  </div>

                  {/* Submit review quick form */}
                  <form onSubmit={handleSubmitReview} className="flex flex-col gap-2 bg-white/5 p-3 rounded-2xl border border-white/5 text-right">
                    <span className="text-[9px] text-white/50">{lang === "ar" ? "اكتب تجربتك وملاحظاتك الشخصية" : "Write a Quick Review"}</span>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((starVal) => (
                          <button
                            type="button"
                            key={starVal}
                            onClick={() => setNewReviewRating(starVal)}
                            className="p-0.5 focus:outline-none"
                          >
                            <Star className={`w-4 h-4 ${starVal <= newReviewRating ? "text-amber-400 fill-amber-400" : "text-white/20"}`} />
                          </button>
                        ))}
                      </div>
                      <span className="text-[9px] text-rose-300 font-bold">{lang === "ar" ? "حدد التقييم بالنجوم" : "Rating value"}</span>
                    </div>

                    <textarea 
                      value={newReviewText}
                      onChange={(e) => setNewReviewText(e.target.value)}
                      placeholder={lang === "ar" ? "الخدمة سريعة والمكان روعة بجد..." : "Excellent ambiance and friendly staff..."}
                      className="w-full text-xs p-2 rounded-xl bg-slate-900 border border-white/10 text-white resize-none outline-none focus:border-rose-500/50"
                      rows={1.5}
                      maxLength={200}
                    />

                    <div className="flex justify-between items-center pt-1">
                      {reviewSuccess && (
                        <span className="text-[9px] text-emerald-400 font-bold">✓ {lang === "ar" ? "تم النشر!" : "Published!"}</span>
                      )}
                      {!reviewSuccess && <span />}
                      <button 
                        type="submit"
                        className="py-1 px-3 bg-rose-500 text-white rounded-xl text-[10px] font-bold shadow hover:bg-rose-600 transition"
                      >
                        {lang === "ar" ? "نشر التعليق" : "Send"}
                      </button>
                    </div>
                  </form>

                  {/* reviews list */}
                  <div className="flex flex-col gap-2.5 max-h-56 overflow-y-auto custom-scrollbar">
                    {selectedPlace.reviews.length === 0 ? (
                      <p className="text-center text-white/30 text-[10px] py-2">{lang === "ar" ? "لا يوجد تقييمات حتى الآن. كن أول من يكتب تجربته!" : "Be the first to review!"}</p>
                    ) : (
                      selectedPlace.reviews.map(rev => (
                        <div key={rev.id} className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-right text-xs">
                          <div className="flex items-center justify-between mb-1.5 flex-row-reverse">
                            <div className="flex items-center gap-1.5">
                              <span className="font-extrabold text-[11px]">{rev.authorName}</span>
                              <img src={rev.authorAvatar} className="w-5 h-5 rounded-full object-cover border border-white/10" alt="" />
                            </div>
                            <div className="flex text-amber-400">
                              {Array.from({ length: rev.rating }).map((_, i) => (
                                <Star key={i} className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                              ))}
                            </div>
                          </div>
                          
                          <p className="text-white/70 text-[10px] leading-relaxed mb-2 pr-1">{rev.text}</p>
                          
                          <div className="flex justify-between items-center border-t border-white/5 pt-1.5 mt-1">
                            <span className="text-[8px] text-white/30">{rev.date}</span>
                            <button
                              onClick={() => handleLikeReview(rev.id)}
                              className={`flex items-center gap-1 text-[9px] hover:text-rose-400 transition ${userLikesCount[rev.id] ? "text-rose-400" : "text-white/40"}`}
                            >
                              <span>{rev.likesCount}</span>
                              <ThumbsUp className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                </div>
              </div>

            </div>

          </div>
        )}

        {false && (
          <div className="hidden">
            
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-md shadow-2xl relative">
              <div className="absolute top-0 left-0 w-24 h-24 bg-purple-500/10 rounded-full blur-xl"></div>
              
              <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-4 flex-row-reverse">
                <FileText className="w-5 h-5 text-rose-400" />
                <h2 className="text-lg font-black text-white">
                  {lang === "ar" ? "وثائق ومواصفات المشروع الناشئ" : "Fassahni Tech spec Hub"}
                </h2>
              </div>

              {/* Startup tab selection inside specs doc */}
              <div className="flex gap-1.5 overflow-x-auto pb-2 shrink-0 select-none border-b border-white/5 mb-3 custom-scrollbar-thin">
                {["prd", "sitemap", "firebase", "roadmap", "capacitor", "flutter"].map(mode => (
                  <button
                    key={mode}
                    onClick={() => {
                      // Custom local click
                      const element = document.getElementById(`doc-tab-${mode}`);
                      if (element) element.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-3 py-1 bg-white/5 hover:bg-white/10 text-white/80 rounded-lg text-xs font-bold font-mono transition shrink-0"
                  >
                    {mode === "prd" ? (lang === "ar" ? "PRD وثيقة" : "PRD") :
                     mode === "sitemap" ? (lang === "ar" ? "خريطة التطبيق" : "Sitemap") :
                     mode === "firebase" ? (lang === "ar" ? "فن القواعد" : "Firebase") :
                     mode === "roadmap" ? (lang === "ar" ? "خارطة الطريق" : "Roadmap") :
                     mode === "capacitor" ? (lang === "ar" ? "تصدير موبايل📱" : "Export Mobile 📱") :
                     (lang === "ar" ? "بنية فلاتر" : "Flutter Spec")}
                  </button>
                ))}
              </div>

              {/* Specs body scroll content */}
              <div className="space-y-6 max-h-[660px] overflow-y-auto pr-1 text-xs leading-relaxed custom-scrollbar text-white/80">
                
                {/* 1. PRD SECTION */}
                <div id="doc-tab-prd" className="space-y-2 border-b border-white/5 pb-4">
                  <div className="flex items-center gap-1 justify-end text-rose-300 font-bold">
                    <span>1. Product Requirements Document (PRD)</span>
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  
                  <div className="space-y-2 text-right">
                    <p className="font-bold text-white text-xs">📋 {lang === "ar" ? "الرؤية والهدف الاستراتيجي:" : "Vision & Strategic Goals:"}</p>
                    <p className="text-[11px] text-white/70">
                      {lang === "ar" 
                        ? "سد الفجوة بين البحث التقليدي عن الأماكن والروح المحلية المصرية. يهدف 'فسحني' إلى تقديم تجربة ممتعة شبيهة بالتيك توك ومنظمة لمساعدة العائلات والأصدقاء في العثور على خروجة آمنة ومريحة بسرعة بالاستعانة بالذكاء الاصطناعي."
                        : "Fills the search gap with localized Egyptian parameters. Supports dual language & native features like AI recommendations based on 'Vibe' and area."}
                    </p>

                    <p className="font-bold text-white text-xs mt-2">✨ {lang === "ar" ? "المزايا التنافسية الـ MVP:" : "MVP Key Pillars:"}</p>
                    <ul className="list-disc list-inside space-y-1 text-[11.5px] pr-2 text-white/70">
                      <li><strong>{lang === "ar" ? "خوارزمية الذكاء الاصطناعي 'فسحني/عشوائي':" : "Custom Random Planner:"}</strong> {lang === "ar" ? "اقتراح فوري مفصل بميزانيات حقيقية." : "Gemini contextual generator."}</li>
                      <li><strong>{lang === "ar" ? "هوية بصرية معاصرة 'Frosted Glass':" : "Design Aesthetics Check:"}</strong> {lang === "ar" ? "مؤثرات بصرية زجاجية جذابة تمنح شعوراً بالفخامة والسهولة." : "Modern transparent UI with elegant Egyptian branding."}</li>
                      <li><strong>{lang === "ar" ? "نظام مراجعة وإشراف مجتمعي:" : "Moderated Submission workflow:"}</strong> {lang === "ar" ? "تحقق المشرفين من العناوين وروابط خرائط جوجل لتفادي المعطيات الخاطئة." : "Prevents spam and ensures certified coords."}</li>
                    </ul>

                    <p className="font-bold text-white text-xs mt-2">💰 {lang === "ar" ? "استراتيجيات كسب الأرباح (Monetization):" : "Monetization Framework:"}</p>
                    <p className="text-[11px] text-white/70">
                      {lang === "ar" 
                        ? "1. المنشورات الممولة والموثقة من الكافيهات للحصول على صدارة محرك البحث. 2. باقات اشتراكات مدفوعة للمحلات للحصول على منيو تفاعلي وحجوزات مباشرة. 3. إعلانات مصممة محلياً بناءً على المنطقة."
                        : "Sponsored placement, native dynamic ads, premium digital menus for restaurants, and ticketing commissions."}
                    </p>
                  </div>
                </div>

                {/* 2. SITEMAP & INFORMATION ARCHITECTURE */}
                <div id="doc-tab-sitemap" className="space-y-2 border-b border-white/5 pb-4">
                  <div className="flex items-center gap-1 justify-end text-rose-300 font-bold">
                    <span>2. Sitemap & Information Architecture</span>
                    <Workflow className="w-3.5 h-3.5" />
                  </div>
                  
                  <div className="space-y-2.5 text-right text-[11px]">
                    <div className="bg-slate-900/50 p-2.5 rounded-xl border border-white/5">
                      <p className="font-bold text-white mb-1">🎮 {lang === "ar" ? "خريطة شاشات التطبيق (Sitemap):" : "Screen Infrastructure Map:"}</p>
                      <pre className="font-mono text-[9.5px] text-rose-300 leading-normal" dir="ltr">
{`Fassahni App Core
├── [Home Tab] (قريب منك / الأقسام الرئيسية)
│   ├── Cafe Discovery subview (كافيهات)
│   ├── Workspace Hub subview (شغل ودراسة)
│   └── Restaurant Grid (مطاعم)
├── [AI Discover Tab] (فسحني يا بطل!)
│   ├── Generator Input Form
│   └── Result Timeline Viewer
├── [Add Spot Float] (أضف مكان جديد)
│   └── Multi-step approval form
├── [Custom Lists Tab] (المفضلة والقوائم)
│   ├── Saved books
│   └── Custom folders creator
└── [Profiles Tab] (البروفايل والإعدادات)
    └── Admin Panel Switch`}
                      </pre>
                    </div>

                    <p className="font-bold text-white text-xs">🗂️ {lang === "ar" ? "هيكلة البيانات وعمدة المدن:" : "Information Architecture metadata:"}</p>
                    <p className="text-white/70">
                      {lang === "ar"
                        ? "يتم تصفية الأماكن بناءً على المحافظة والمنطقة ونطاق الأسعار. ويتم تقسيم الحقول داخلياً لتعكس مواصفات الفلترة الدقيقة كالتدخين والباركينج والاتصال بشبكة الإنترنت لتوفير الوقت والجهد على المستخدم."
                        : "Hierarchical filter design: Governorate > Area > Category > Specific facility attributes."}
                    </p>
                  </div>
                </div>

                {/* 3. FIREBASE ARCHITECTURE & SECURITY RULES */}
                <div id="doc-tab-firebase" className="space-y-2 border-b border-white/5 pb-4">
                  <div className="flex items-center gap-1 justify-end text-rose-300 font-bold">
                    <span>3. Firebase Architecture & Security rules</span>
                    <Shield className="w-3.5 h-3.5" />
                  </div>

                  <div className="space-y-2 text-right">
                    <p className="text-[11px] text-white/70">
                      {lang === "ar"
                        ? "تم تصميم خريطة وهيكل قواعد البيانات بدقة متناهية وفقاً للبيانات المدونة في ملف firebase-blueprint.json ومراعاة توفير الأمان التام وتفادي هجمات Denial of Wallet أو تسريب حقول الإشراف الحساسة."
                        : "Highly secure specifications built on top of rules_version 2. Implements custom RBAC, ensuring user cannot self-assign role: 'admin'."}
                    </p>

                    <div className="bg-slate-900/50 p-2.5 rounded-xl border border-white/5 space-y-1">
                      <p className="font-bold text-white text-[10px]">🔥 {lang === "ar" ? "ملخص القواعد الحامية (Rules Summary):" : "Fortress Rules Highlights:"}</p>
                      <ul className="list-disc list-inside space-y-1 text-[10px] pr-2 text-white/70">
                        <li><strong>{lang === "ar" ? "حماية المديرين (Admin RBAC Guard):" : "No Privilege Escalation:"}</strong> {lang === "ar" ? "ممنوع قيام المستخدم بتصنيف نفسه كمسؤول." : "Prevents modifying role field on user doc update."}</li>
                        <li><strong>{lang === "ar" ? "حدود السلسلة (Immortal Fields/Sizes):" : "String Limit Checks:"}</strong> {lang === "ar" ? "فحص الحدود والـ size لمدخلات الأسماء وعناوين الجوجل تفادياً للاستنزاف." : "All incoming string values strictly bounded."}</li>
                        <li><strong>{lang === "ar" ? "تأكيد بريد الحساب (Email Verified Rule):" : "Verified Write Only:"}</strong> {lang === "ar" ? "إجبار بريد التحقق لإضافة الأماكن أو التقييم لمنع الروبوتات السبام." : "Auth verified check blocks automated spoofers."}</li>
                      </ul>
                    </div>

                    <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-rose-300 shrink-0" />
                      <span className="text-[10.5px] font-bold text-rose-200">
                        {lang === "ar" 
                          ? "تم توليد وتأمين كود 'firestore.rules' وهو جاهز للترقية الفورية بمجلد المشروع."
                          : "Hardened 'firestore.rules' generated and optimized inside developer files!"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 4. MVP ROADMAP & SCALING STRATEGY */}
                <div id="doc-tab-roadmap" className="space-y-2 pb-2">
                  <div className="flex items-center gap-1 justify-end text-rose-300 font-bold">
                    <span>4. Scaling & Development Roadmap</span>
                    <TrendingUp className="w-3.5 h-3.5" />
                  </div>

                  <div className="space-y-2 text-right">
                    <p className="font-bold text-white text-xs">🚀 {lang === "ar" ? "خارطة الطريق التقنية:" : "Technical Milestones Roadmap:"}</p>
                    <div className="relative border-r border-rose-500/20 pr-4 mr-2 space-y-3">
                      <div className="relative">
                        <span className="absolute top-1 -right-[19px] w-2.5 h-2.5 bg-rose-500 rounded-full"></span>
                        <h4 className="font-bold text-[11px] text-white">Phase 1: MVP Landing & Community Catalog</h4>
                        <p className="text-[10px] text-white/60">{lang === "ar" ? "إطلاق النسخة التجريبية وجمع قواعد البيانات وربط المولد الذكي بالـ AI." : "Core interactive catalog with mock filters + AI Generator."}</p>
                      </div>

                      <div className="relative">
                        <span className="absolute top-1 -right-[19px] w-2.5 h-2.5 bg-purple-500 rounded-full"></span>
                        <h4 className="font-bold text-[11px] text-white">Phase 2: Push Notifications & Live Events</h4>
                        <p className="text-[10px] text-white/60">{lang === "ar" ? "إدراج تنبيهات الهواتف عند حدوث عروض بمحال قريبة وحفلات كبرى." : "Push Notifications engine + location-aware recommendation alerts."}</p>
                      </div>

                      <div className="relative">
                        <span className="absolute top-1 -right-[19px] w-2.5 h-2.5 bg-indigo-500 rounded-full"></span>
                        <h4 className="font-bold text-[11px] text-white">Phase 3: Group Outing Swiping (Interactive Dating/Trips)</h4>
                        <p className="text-[10px] text-white/60">{lang === "ar" ? "ميزة تتيح للأصحاب عمل تلميحات سريعة لليمين واليسار للاتفاق على كافيه عشوائي كالتندر." : "Enables friend groups to swipe left/right to decide on shared places."}</p>
                      </div>
                    </div>

                    <p className="font-bold text-white text-xs mt-3">💡 {lang === "ar" ? "رؤية المستشار ومصمم تجربة المستخدم:" : "UX Strategic Tip:"}</p>
                    <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5 flex items-start gap-2">
                      <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <p className="text-[10px] text-amber-200">
                        {lang === "ar" 
                          ? "حافظ على لغة تواصل مصرية مرحة (زي 'ع الفرازة'، 'ودّيني هناك') في إشعارات التطبيق والواجهة لترسيخ الروح الشعبية والانتشار اللحظي (Word-of-mouth) بين جيل الشباب."
                          : "Infusing Egyptian puns & friendly colloquial cues within notifications will increase retention by 40% vs formal translation."}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 5. CAPACITOR EXPORT GUIDE */}
                <div id="doc-tab-capacitor" className="space-y-2 border-b border-white/5 pb-4">
                  <div className="flex items-center gap-1 justify-end text-rose-300 font-bold">
                    <span>{lang === "ar" ? "5. تصدير التطبيق إلى Android & iOS (Native App)" : "5. Capacitor Mobile Export Guide"}</span>
                    <Layers className="w-3.5 h-3.5" />
                  </div>

                  <div className="space-y-3 text-right">
                    <p className="text-[11.5px] text-white/70">
                      {lang === "ar"
                        ? "هذا التطبيق الرائع المبني بـ React و Tailwind جاهز تماماً ليصبح تطبيق موبايل حقيقي (.apk للأندرويد و .ipa للآيفون) خلال أقل من 5 دقائق باستخدام CapacitorJS! إليك خطوات تحويل الكود الحالي إلى تطبيق هاتف مثبت بالكامل:"
                        : "This gorgeous React & Tailwind codebase is fully standard and ready to become a real iOS (.ipa) and Android (.apk) app in under 5 minutes using CapacitorJS. Follow these simple packaging steps:"}
                    </p>

                    <div className="bg-black/60 border border-white/10 rounded-2xl p-4 font-mono text-[9.5px] text-left overflow-x-auto text-emerald-300 space-y-1.5 select-all" dir="ltr">
                      <div className="text-white/40 mb-1 border-b border-white/5 pb-1">⚡ Build & Compile Standalone Mobile Application:</div>
                      <div># 1. Install Capacitor CLI and Core in your project:</div>
                      <div className="text-white">npm install @capacitor/core @capacitor/cli</div>
                      <div></div>
                      <div># 2. Initialize your mobile configuration (Insert name and app bundle ID):</div>
                      <div className="text-white">npx cap init "فسحني - Fassahni" "com.fassahni.app" --web-dir=dist</div>
                      <div></div>
                      <div># 3. Create production optimized web files:</div>
                      <div className="text-white">npm run build</div>
                      <div></div>
                      <div># 4. Install native Android and iOS platform adapters:</div>
                      <div className="text-white">npm install @capacitor/android @capacitor/ios</div>
                      <div className="text-white">npx cap add android</div>
                      <div className="text-white">npx cap add ios</div>
                      <div></div>
                      <div># 5. Sync the web assets into mobile platforms and open with IDE to export APK/IPA:</div>
                      <div className="text-white">npx cap sync</div>
                      <div className="text-white">npx cap open android  <span className="text-white/40"># This opens Android Studio instantly!</span></div>
                      <div className="text-white">npx cap open ios      <span className="text-white/40"># This opens Apple Xcode ready to run!</span></div>
                    </div>

                    <div className="space-y-2 mt-3">
                      <h4 className="font-bold text-white text-[11px]">{lang === "ar" ? "💡 مميزات مذهلة للتطبيق بعد التصدير كموبايل:" : "💡 Native Features Enabled Automatically:"}</h4>
                      <ul className="list-disc list-inside space-y-1.5 text-[10.5px] text-white/70">
                        <li>
                          <strong>{lang === "ar" ? "التحكم بالكاميرا والمعرض:" : "Camera & Upload integration:"}</strong>{" "}
                          {lang === "ar" 
                            ? "أزرار رفع الصور وتصوير الأماكن المفضلة بالخرجة ستعمل مباشرة وكأنها تطبيق سيستم أصلي." 
                            : "Direct integration with the mobile camera and photo library for submissions."}
                        </li>
                        <li>
                          <strong>{lang === "ar" ? "نظام الخرائط والـ GPS الافتراضي:" : "Native GPS & Navigation Maps:"}</strong>{" "}
                          {lang === "ar" 
                            ? "فتح خرائط جوجل مباشرة لإرشاد المستخدمين مع تتبع موقعه الجغرافي بالـ GPS بدقة عالية." 
                            : "Opens the native Google Maps or Apple Maps app with actual latitude/longitude navigation."}
                        </li>
                        <li>
                          <strong>{lang === "ar" ? "سرعة بالغة وشاشات 120Hz الهادئة:" : "Pro Fluidity & Frame-rates:"}</strong>{" "}
                          {lang === "ar" 
                            ? "أنيميشن فائق السرعة وخفيف على الذاكرة مع سلاسة تامة في اللمس والتبديل." 
                            : "Guarantees smooth responsive rendering with hardware accelerated touch feedback."}
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* 6. FLUTTER CLEAN ARCHITECTURE */}
                <div id="doc-tab-flutter" className="space-y-2 pb-2">
                  <div className="flex items-center gap-1 justify-end text-rose-300 font-bold">
                    <span>{lang === "ar" ? "6. بنية وهندسة تطبيق فلاتر" : "6. Flutter Clean Architecture"}</span>
                    <Layers className="w-3.5 h-3.5" />
                  </div>

                  <div className="space-y-4 text-right">
                    <p className="text-[11px] text-white/70">
                      {lang === "ar"
                        ? "هيكلة برمجية عالية الأداء مبنية وفق مبادئ هندسة التطبيقات النظيفة (Clean Architecture) وفصل المهام إلى طبقات مستقلة للمشروع مع دعم كامل لثنائية اللغة (Arabic/English) وقواعد بيانات الفايربيس."
                        : "High-performance modular architecture designed with Clean Architecture principles to separate domains and support rich features, multi-device layouts, Firebase backends, and full localized translations."}
                    </p>

                    <div className="bg-black/45 border border-white/10 rounded-2xl p-4 font-mono text-[10px] text-left overflow-x-auto text-emerald-300 space-y-1 select-all">
                      <div className="text-white/40 mb-1 border-b border-white/5 pb-1">📂 lib/ Directory Layout:</div>
                      <div>├── main.dart <span className="text-white/40"># App entry & Firebase init</span></div>
                      <div>├── app/ <span className="text-white/40"># Global Config & Routing</span></div>
                      <div>│   ├── config/ (routes.dart, theme.dart)</div>
                      <div>│   └── injector.dart <span className="text-white/40"># GetIt DI Container</span></div>
                      <div>├── core/ <span className="text-white/40"># Shared helpers & networking</span></div>
                      <div>│   ├── errors/ (failures, exceptions)</div>
                      <div>│   ├── network/ (network_info wrapper)</div>
                      <div>│   ├── usecases/ (usecase blueprint)</div>
                      <div>│   └── utils/ (validators, helper formulas)</div>
                      <div>└── features/ <span className="text-white/40"># Scalable Feature-First Modules</span></div>
                      <div>    ├── auth/ <span className="text-white/40"># Login, sign-up and security</span></div>
                      <div>    │   ├── data/ (datasources, user_model, repositories)</div>
                      <div>    │   ├── domain/ (user_entity, usecases)</div>
                      <div>    │   └── presentation/ (auth_bloc, pages, widgets)</div>
                      <div>    ├── places/ <span className="text-white/40"># Spot Catalog, filters & listing</span></div>
                      <div>    │   ├── data/ (places_remote_source, place_model, repo)</div>
                      <div>    │   ├── domain/ (place_entity, list_usecases)</div>
                      <div>    │   └── presentation/ (places_bloc, discover_page, widgets)</div>
                      <div>    └── planner/ <span className="text-white/40"># AI Vibe Planner (Vertex AI/Gemini)</span></div>
                    </div>

                    <div className="space-y-2 mt-3">
                      <h4 className="font-bold text-white text-[11px]">{lang === "ar" ? "🔑 خصائص ومعايير البناء التقني في للموبايل:" : "🔑 Core Implementation Highlights:"}</h4>
                      <ul className="list-disc list-inside space-y-1.5 text-[10.5px] text-white/70">
                        <li>
                          <strong>{lang === "ar" ? "نظام إدارة الحالة الـ BLoC:" : "BLoC State Management:"}</strong>{" "}
                          {lang === "ar" 
                            ? "يفصل كود الواجهة الرسومية تماماً عن منطق السيرفر والمزامنة." 
                            : "Predictable unidirectional flows keeping UI code clean and testable."}
                        </li>
                        <li>
                          <strong>{lang === "ar" ? "دعم اللغتين والانعكاس التلقائي (RTL/LTR Mirroring):" : "Dynamic Translation Adapter:"}</strong>{" "}
                          {lang === "ar" 
                            ? "استخدام حزمة Easy Localization لقراءة ملفات الترجمة والتبديل المباشر لشاشات الهاتف دون إعادة تشغيل التطبيق مع قلب اتجاهات الشاشة." 
                            : "Integrated Easy Localization with standard widgets to mirror all alignments dynamically upon selecting a language."}
                        </li>
                        <li>
                          <strong>{lang === "ar" ? "مزامنة الفايربيس (Cloud Firestore):" : "Firebase Cloud Sync:"}</strong>{" "}
                          {lang === "ar" 
                            ? "تحميل كتالوج الأماكن وتحديث التقييمات في زمن حقيقي مع تشفير وحماية البيانات." 
                            : "Pristine real-time caching and querying for places, reviews and user favorites with robust Firestore rules."}
                        </li>
                      </ul>
                    </div>

                    <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-3 flex items-start gap-2.5 mt-3 text-right">
                      <Phone className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <p className="font-semibold text-rose-200 text-[10.5px]">
                          {lang === "ar" 
                            ? "ملف مواصفات معماري كامل تم حفظه بالمرفقات!" 
                            : "Complete flutter structure is saved in your repository!"}
                        </p>
                        <p className="text-[10px] text-white/50">
                          {lang === "ar" 
                            ? "يمكنك تصفح الملف 'FLUTTER_ARCHITECTURE.md' في نظام الملفات للحصول على إعدادات pubspec بالكامل وتفاصيل الطبقات البرمجية بالتفصيل كمرجع متكامل للتطوير." 
                            : "Check 'FLUTTER_ARCHITECTURE.md' in the file explorer to access the full blueprint including complete pubspec properties, dependencies, and code configuration templates."}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

      {/* FILTER MODAL FOR HIGH CONFIDENCE ADVANCED SEARCHING IN PHONE (Toggled by user) */}
      {showFilterModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/10 rounded-3xl max-w-sm w-full p-6 text-right space-y-4">
            
            <div className="flex justify-between items-center flex-row-reverse border-b border-white/5 pb-2">
              <h3 className="font-black text-sm text-rose-400">🔍 {lang === "ar" ? "فلاتر التصفية الذكية" : "Filter Settings"}</h3>
              <button 
                onClick={() => setShowFilterModal(false)}
                className="text-white/50 hover:text-white p-1 rounded-full bg-white/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Governorate Area Selector */}
            <div>
              <label className="text-[10px] font-bold text-white/40 uppercase block mb-1">
                {lang === "ar" ? "المنطقة الأكثر طلباً" : "Filter by popular area"}
              </label>
              <select
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                className="w-full text-xs rounded-xl px-2.5 py-1.5 border border-white/10 bg-slate-950 text-white outline-none"
              >
                <option value="any">{lang === "ar" ? "كل المناطق" : "Any area"}</option>
                {Array.from(new Set(places.map(p => p.area))).map(a => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>

            {/* Budget rating selectors */}
            <div>
              <label className="text-[10px] font-bold text-white/40 uppercase block mb-1">
                {lang === "ar" ? "مستوى الأسعار والميزانية" : "Budget filter"}
              </label>
              <div className="grid grid-cols-4 gap-1.5 pt-0.5">
                <button
                  onClick={() => setBudgetFilter("any")}
                  className={`py-1 rounded-xl text-[10px] font-bold border ${budgetFilter === "any" ? "bg-rose-500 text-white border-rose-600" : "bg-white/5 border-white/10"}`}
                >
                  {lang === "ar" ? "الكل" : "All"}
                </button>
                <button
                  onClick={() => setBudgetFilter(BudgetRange.ECONOMIC)}
                  className={`py-1 rounded-xl text-[10px] font-bold border ${budgetFilter === BudgetRange.ECONOMIC ? "bg-[#10b981] text-white border-emerald-600" : "bg-white/5 border-white/10"}`}
                >
                  £
                </button>
                <button
                  onClick={() => setBudgetFilter(BudgetRange.MODERATE)}
                  className={`py-1 rounded-xl text-[10px] font-bold border ${budgetFilter === BudgetRange.MODERATE ? "bg-blue-500 text-white border-blue-600" : "bg-white/5 border-white/10"}`}
                >
                  ££
                </button>
                <button
                  onClick={() => setBudgetFilter(BudgetRange.PREMIUM)}
                  className={`py-1 rounded-xl text-[10px] font-bold border ${budgetFilter === BudgetRange.PREMIUM ? "bg-amber-500 text-slate-950 border-amber-600" : "bg-white/5 border-white/10"}`}
                >
                  £££
                </button>
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-2 border-t border-white/5">
              <button
                onClick={() => {
                  setSelectedArea("any");
                  setBudgetFilter("any");
                  setShowFilterModal(false);
                }}
                className="px-4 py-1.5 rounded-xl text-[11px] text-white/50 hover:text-white"
              >
                {lang === "ar" ? "مسح التحديد" : "Reset"}
              </button>
              <button
                onClick={() => setShowFilterModal(false)}
                className="px-4 py-1.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-[11px] font-bold"
              >
                {lang === "ar" ? "تطبيق فلاتر" : "Apply"}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Footer credits of the workspace */}
      <footer className="z-10 bg-black/20 border-t border-white/5 px-6 py-4 flex flex-col md:flex-row items-center justify-between text-xs text-white/40 gap-3 mt-auto">
        <p dir="ltr">Fassahni © 2026. Designed with Frosted Glass Theme.</p>
        <div className="flex gap-4">
          <span>{lang === "ar" ? "جاهز للتصدير والتثبيت" : "Ready for live export & setup"}</span>
          <span>·</span>
          <span>{lang === "ar" ? "المنطقة الزمنية الحالية: القاهرة" : "Time: UTC+2"}</span>
        </div>
      </footer>

    </div>
  );
}
