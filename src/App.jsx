// #region Imports
import React, { useState, useEffect, useMemo } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  signInWithPopup,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  collection,
  updateDoc,
  deleteDoc,
  onSnapshot,
} from "firebase/firestore";
import { auth, db, googleProvider } from "./firebase";
import beeLogo from "./assets/bee-logo.png";
// #endregion

// #region Custom SVG Icons & Wireframe Shapes
const SilverBeeIcon = ({ className = "w-6 h-6" }) => (
  <svg
    viewBox="0 0 100 100"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Tier 1: Silver Bee"
  >
    <defs>
      <linearGradient id="silverBeeGrad" x1="20" y1="15" x2="80" y2="85" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F1F5F9" />
        <stop offset="50%" stopColor="#CBD5E1" />
        <stop offset="100%" stopColor="#94A3B8" />
      </linearGradient>
    </defs>
    <path d="M40 20C36 13 31 11 27 11" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M60 20C64 13 69 11 73 11" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M22 48C13 46 11 56 19 61" fill="url(#silverBeeGrad)" stroke="#0F172A" strokeWidth="3" />
    <path d="M78 48C87 46 89 56 81 61" fill="url(#silverBeeGrad)" stroke="#0F172A" strokeWidth="3" />
    <path
      d="M50 18C34 18 26 27 25 36C19 39 18 46 21 52C19 61 21 71 27 78C34 86 43 89 50 89C57 89 66 86 73 78C79 71 81 61 79 52C82 46 81 39 75 36C74 27 66 18 50 18Z"
      fill="url(#silverBeeGrad)"
      stroke="#0F172A"
      strokeWidth="3.5"
    />
    <ellipse cx="38" cy="31" rx="7" ry="4.5" transform="rotate(-15 38 31)" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
    <circle cx="39" cy="30" r="1.5" fill="#0F172A" />
    <ellipse cx="62" cy="31" rx="7" ry="4.5" transform="rotate(15 62 31)" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
    <circle cx="61" cy="30" r="1.5" fill="#0F172A" />
    <path
      d="M27 40C33 46 41 48 46 47M73 40C67 46 59 48 54 47"
      stroke="#0F172A"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    <path d="M21 57C36 63 64 63 79 57L76 69C62 74 38 74 24 69L21 57Z" fill="#0F172A" />
    <path d="M29 77C41 81 59 81 71 77C65 84 57 88 50 88C43 88 35 84 29 77Z" fill="#0F172A" />
  </svg>
);

const WireframeBeeAvatar = ({ expression = "happy" }) => (
  <svg viewBox="0 0 80 76" className="w-12 h-12 drop-shadow-md select-none pointer-events-none" fill="none">
    <ellipse cx="36" cy="18" rx="11" ry="8" transform="rotate(-25 36 18)" fill="#21091C" stroke="#E29B47" strokeWidth="2.2" />
    <ellipse cx="52" cy="16" rx="11" ry="8" transform="rotate(15 52 16)" fill="#21091C" stroke="#E29B47" strokeWidth="2.2" />
    <path d="M26 26C21 19 16 18 13 20" stroke="#E29B47" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M35 24C34 17 37 14 40 15" stroke="#E29B47" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="34" cy="44" r="21" fill="#21091C" stroke="#E29B47" strokeWidth="2.5" />
    <circle cx="34" cy="44" r="17" stroke="#E29B47" strokeWidth="1.2" strokeDasharray="3 2" />
    {expression === "happy" && (
      <>
        <path d="M25 41C26.5 37.5 29.5 37.5 31 41" stroke="#E29B47" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M37 41C38.5 37.5 41.5 37.5 43 41" stroke="#E29B47" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M30 48C32 51 36 51 38 48Z" stroke="#E29B47" strokeWidth="2" fill="#E29B47" fillOpacity="0.25" />
      </>
    )}
    {expression === "smile" && (
      <>
        <circle cx="28" cy="40" r="2" fill="#E29B47" />
        <circle cx="40" cy="40" r="2" fill="#E29B47" />
        <path d="M28 47C31 51 37 51 40 47" stroke="#E29B47" strokeWidth="2.2" strokeLinecap="round" />
      </>
    )}
    {expression === "uwu" && (
      <>
        <path d="M25 40C26.5 43.5 29.5 43.5 31 40" stroke="#E29B47" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M37 40C38.5 43.5 41.5 43.5 43 40" stroke="#E29B47" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M31 48Q34 51 37 48" stroke="#E29B47" strokeWidth="2" strokeLinecap="round" />
      </>
    )}
    {expression === "wavy" && (
      <>
        <path d="M25 41C26.5 37.5 29.5 37.5 31 41" stroke="#E29B47" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M37 41C38.5 37.5 41.5 37.5 43 41" stroke="#E29B47" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M27 49Q30.5 46 34 49T41 49" stroke="#E29B47" strokeWidth="2.2" strokeLinecap="round" />
      </>
    )}
  </svg>
);

const NewBurstBadge = () => (
  <div className="relative flex items-center justify-center w-14 h-12 select-none pointer-events-none rotate-6">
    <svg viewBox="0 0 90 70" className="w-full h-full drop-shadow">
      <polygon
        points="45,2 56,14 78,8 70,26 88,36 69,44 76,62 55,54 45,68 35,54 14,62 21,44 2,36 20,26 12,8 34,14"
        fill="#FFFBEB"
        stroke="#21091C"
        strokeWidth="2.5"
      />
    </svg>
    <span className="absolute text-[11px] font-black tracking-tight text-[#21091C]">NEW!</span>
  </div>
);

const HoneycombChecklistBadge = () => (
  <div className="relative w-14 h-12 flex items-center select-none pointer-events-none">
    <svg viewBox="0 0 64 64" className="w-10 h-10 text-amber-300/95 drop-shadow" fill="currentColor">
      <ellipse cx="32" cy="36" rx="11" ry="15" />
      <circle cx="32" cy="19" r="6" />
      <ellipse cx="18" cy="27" rx="10" ry="5" transform="rotate(-25 18 27)" opacity="0.85" />
      <ellipse cx="46" cy="27" rx="10" ry="5" transform="rotate(25 46 27)" opacity="0.85" />
      <path d="M27 14L23 8M37 14L41 8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
    <div className="-ml-3 mt-2 w-8 h-9 rounded-md bg-amber-100/95 border-2 border-rose-400/80 shadow-md p-1 flex flex-col justify-between">
      <div className="flex items-center gap-0.5">
        <span className="h-0.5 flex-1 bg-amber-700/60 rounded" />
        <span className="text-[7px] leading-none text-emerald-600 font-black">✓</span>
      </div>
      <div className="flex items-center gap-0.5">
        <span className="h-0.5 flex-1 bg-amber-700/60 rounded" />
        <span className="w-1.5 h-1.5 border border-rose-400 rounded-[1px]" />
      </div>
      <div className="flex items-center gap-0.5">
        <span className="h-0.5 flex-1 bg-amber-700/60 rounded" />
        <span className="w-1.5 h-1.5 border border-rose-400 rounded-[1px]" />
      </div>
    </div>
  </div>
);

const HEXAGON_CLIP_STYLE = {
  clipPath: "polygon(25% 4%, 75% 4%, 98% 50%, 75% 96%, 25% 96%, 2% 50%)",
};

const EMPTY_ART_CANVAS =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500" viewBox="0 0 500 500">
      <rect width="500" height="500" fill="#2C0D26"/>
      <polygon points="155,60 345,60 440,250 345,440 155,440 60,250" fill="none" stroke="#E29B47" stroke-width="6" stroke-dasharray="12 10"/>
    </svg>`
  );
// #endregion

export default function App() {
  // #region Auth & Navigation States
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("home"); // 'home' | 'commission' | 'standard' | 'profile' | 'discovery' | 'messages' | 'editor'
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState("signup"); // 'signup' | 'signin'
  const [authEmailInput, setAuthEmailInput] = useState("");
  const [authPasswordInput, setAuthPasswordInput] = useState("");

  const [commissionFilter, setCommissionFilter] = useState("Trending"); // 'Trending' | 'RANDOM' | 'LATEST'
  const [selectedArtPost, setSelectedArtPost] = useState(null);
  const [selectedCommission, setSelectedCommission] = useState(null);

  // Empty post collections — only posts you create are added
  const [artPosts, setArtPosts] = useState([]);
  const [commissionListings, setCommissionListings] = useState([]);
  const [checkies, setCheckies] = useState([]);

  // Create Post Modals
  const [showCreateArtModal, setShowCreateArtModal] = useState(false);
  const [newArtForm, setNewArtForm] = useState({
    title: "ART POST",
    subtitle: "",
    artist: "",
    description: "",
    imageUrl: "",
    beeExpression: "happy",
    isNew: true,
  });

  const [showCreateCommModal, setShowCreateCommModal] = useState(false);
  const [newCommForm, setNewCommForm] = useState({
    status: "OPEN",
    artist: "",
    title: "",
    style: "",
    price: "",
    turnaround: "7 Days",
    slots: "1 Slot Open",
    imageUrl: "",
    beeExpression: "happy",
    notes: "",
  });
  // #endregion

  const handleGoogleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const signedUser = result.user;
      const userRef = doc(db, "users", signedUser.uid);
      const userSnap = await getDoc(userRef);
      if (!userSnap.exists()) {
        await setDoc(userRef, {
          uid: signedUser.uid,
          displayName: signedUser.displayName || signedUser.email?.split("@")[0] || "Creator",
          email: signedUser.email,
          photoURL: signedUser.photoURL,
          tier: 1,
          createdAt: new Date(),
        });
      }
      setShowAuthModal(false);
    } catch (error) {
      console.error("Error signing in with Google:", error);
    }
  };

  const handleEmailAuthSubmit = async (e) => {
    e.preventDefault();
    if (!authEmailInput.trim() || !authPasswordInput.trim()) return;
    try {
      if (authMode === "signup") {
        const res = await createUserWithEmailAndPassword(auth, authEmailInput.trim(), authPasswordInput);
        await setDoc(doc(db, "users", res.user.uid), {
          profile: {
            displayName: authEmailInput.split("@")[0],
            contactEmail: authEmailInput.trim(),
            bio: "",
            portfolioLink: "",
            avatarUrl: "",
            bannerUrl: "",
            tier: 1,
          },
        });
      } else {
        await signInWithEmailAndPassword(auth, authEmailInput.trim(), authPasswordInput);
      }
      setAuthEmailInput("");
      setAuthPasswordInput("");
      setShowAuthModal(false);
    } catch (error) {
      console.error("Auth error:", error);
      alert(error.message || "Authentication failed.");
    }
  };

  const [selectedUserEmail, setSelectedUserEmail] = useState(null);
  const activeProfileEmail = selectedUserEmail || user?.email || "";
  const isSelfProfile = Boolean(user && activeProfileEmail === user.email);

  const userCheckiesCollection = checkies.filter(
    (c) => (c.ownerEmail || c.authorEmail) === activeProfileEmail
  );

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [layoutMode, setLayoutMode] = useState("side-by-side");
  const [showDraftsModal, setShowDraftsModal] = useState(false);

  const [discoverySearchInput, setDiscoverySearchInput] = useState("");
  const [discoverySearchQuery, setDiscoverySearchQuery] = useState("");

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setIsSettingsOpen(false);
      setActiveTab("home");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  // Checkie Editor States
  const [editingCheckieId, setEditingCheckieId] = useState(null);
  const [checkieMode, setCheckieMode] = useState(1);
  const [checkieTitle, setCheckieTitle] = useState("");
  const [checkieDesc, setCheckieDesc] = useState("");
  const [checkieTasks, setCheckieTasks] = useState([]);
  const [checkieSlides, setCheckieSlides] = useState([]);

  // Profile & Modals States
  const [profileData, setProfileData] = useState({});
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editForm, setEditForm] = useState({ ...profileData });

  const [selectedCheckie, setSelectedCheckie] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [showDoneModal, setShowDoneModal] = useState(false);
  const [activeTaskRef, setActiveTaskRef] = useState(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isWorkspaceUnlocked, setIsWorkspaceUnlocked] = useState(false);

  const isModeOneCheckie = (item) =>
    item?.mode === 1 || item?.type === "Checklist & Pictures" || item?.type === "Mode 1";

  const isCheckieAuthor = (item) => {
    if (!user || !item) return false;
    return (
      (item.ownerEmail && item.ownerEmail === user.email) ||
      (item.authorEmail && item.authorEmail === user.email) ||
      (item.authorId && item.authorId === user.uid)
    );
  };

  const handleEditCheckie = (item) => {
    if (!isCheckieAuthor(item)) {
      alert("Only the author can edit this checkie.");
      return;
    }
    setEditingCheckieId(item.id);
    setCheckieTitle(item.title || "");
    setCheckieDesc(item.description || "");
    setCheckieMode(item.mode || 1);
    setCheckieTasks(item.tasks || []);
    setCheckieSlides(item.slides || []);
    setIsWorkspaceUnlocked(true);
    setShowDraftsModal(false);
    setSelectedCheckie(null);
    setActiveTab("editor");
  };

  const handleDeleteCheckie = async (item) => {
    if (!isCheckieAuthor(item)) {
      alert("Only the author can delete this checkie.");
      return;
    }
    if (!window.confirm(`Delete "${item.title || "this checkie"}"? This cannot be undone.`)) {
      return;
    }
    try {
      await deleteDoc(doc(db, "checkies", String(item.id)));
      setCheckies((prev) => prev.filter((c) => c.id !== item.id));
      if (selectedCheckie?.id === item.id) {
        setSelectedCheckie(null);
        setActiveTaskRef(null);
      }
      if (editingCheckieId === item.id) {
        setEditingCheckieId(null);
        setCheckieTitle("");
        setCheckieDesc("");
        setCheckieTasks([]);
        setCheckieSlides([]);
        setIsWorkspaceUnlocked(false);
        setActiveTab("profile");
      }
    } catch (error) {
      console.error("Error deleting checkie:", error);
      alert("Failed to delete checkie.");
    }
  };

  // #region Auth & Real-Time Firestore Sync
  useEffect(() => {
    let unsubscribeCheckies = null;
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (unsubscribeCheckies) {
        unsubscribeCheckies();
        unsubscribeCheckies = null;
      }
      if (currentUser) {
        setUser({
          uid: currentUser.uid,
          email: currentUser.email,
          displayName: currentUser.displayName || currentUser.email?.split("@")[0] || "Creator",
        });
        setSelectedUserEmail(currentUser.email);
        try {
          const userDocRef = doc(db, "users", currentUser.uid);
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            const data = userDocSnap.data();
            setProfileData({
              tier: 1,
              contactEmail: currentUser.email,
              ...(data.profile || {}),
            });
          } else {
            const defaultProfile = {
              displayName: currentUser.email ? currentUser.email.split("@")[0] : "Creator",
              contactEmail: currentUser.email,
              bio: "",
              portfolioLink: "",
              avatarUrl: "",
              bannerUrl: "",
              tier: 1,
            };
            await setDoc(userDocRef, { profile: defaultProfile });
            setProfileData(defaultProfile);
          }

          unsubscribeCheckies = onSnapshot(
            collection(db, "checkies"),
            (querySnapshot) => {
              const loadedCheckies = [];
              querySnapshot.forEach((docSnap) => {
                const data = docSnap.data();
                const isMine =
                  data.ownerEmail === currentUser.email ||
                  data.authorEmail === currentUser.email ||
                  data.authorId === currentUser.uid;
                const isPublished = !(
                  data.isDraft ||
                  data.status === "draft" ||
                  data.isPublished === false
                );
                if (isMine || isPublished) {
                  loadedCheckies.push({ id: docSnap.id, ...data });
                }
              });
              setCheckies(loadedCheckies);
            },
            (error) => {
              console.error("Error listening to checkies from Firestore:", error);
            }
          );
        } catch (error) {
          console.error("Error fetching user data from Firestore:", error);
        }
      } else {
        setUser(null);
        setSelectedUserEmail(null);
        setProfileData({});
        setCheckies([]);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeCheckies) unsubscribeCheckies();
    };
  }, []);
  // #endregion

  const readImageFile = (file, onLoaded) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => onLoaded(reader.result);
    reader.readAsDataURL(file);
  };

  const handleCreateArtPost = (e) => {
    e.preventDefault();
    if (!newArtForm.subtitle.trim()) return alert("Please enter a post caption or title.");
    const authorName =
      newArtForm.artist.trim() ||
      profileData?.displayName ||
      user?.displayName ||
      (user?.email ? user.email.split("@")[0] : "Creator");

    const created = {
      id: `ap_${Date.now()}`,
      title: newArtForm.title.trim() || "ART POST",
      subtitle: newArtForm.subtitle.trim(),
      artist: authorName,
      artistEmail: user?.email || "",
      imageUrl: newArtForm.imageUrl || EMPTY_ART_CANVAS,
      likes: 0,
      comments: 0,
      saves: 0,
      isNew: newArtForm.isNew,
      beeExpression: newArtForm.beeExpression,
      liked: false,
      saved: false,
      description: newArtForm.description.trim(),
    };

    setArtPosts((prev) => [created, ...prev]);
    setNewArtForm({
      title: "ART POST",
      subtitle: "",
      artist: "",
      description: "",
      imageUrl: "",
      beeExpression: "happy",
      isNew: true,
    });
    setShowCreateArtModal(false);
  };

  const handleCreateCommissionPost = (e) => {
    e.preventDefault();
    if (!newCommForm.title.trim()) return alert("Please enter a commission title.");
    const authorName =
      newCommForm.artist.trim() ||
      profileData?.displayName ||
      user?.displayName ||
      (user?.email ? user.email.split("@")[0] : "Creator");

    const created = {
      id: `c_${Date.now()}`,
      status: newCommForm.status,
      artist: authorName,
      tier: "Tier 1: Silver Bee",
      title: newCommForm.title.trim(),
      style: newCommForm.style.trim(),
      price: newCommForm.price.trim(),
      turnaround: newCommForm.turnaround.trim(),
      slots: newCommForm.slots.trim(),
      imageUrl: newCommForm.imageUrl || EMPTY_ART_CANVAS,
      beeExpression: newCommForm.beeExpression,
      trendingScore: Date.now(),
      createdAtOrder: Date.now(),
      notes: newCommForm.notes.trim(),
    };

    setCommissionListings((prev) => [created, ...prev]);
    setNewCommForm({
      status: "OPEN",
      artist: "",
      title: "",
      style: "",
      price: "",
      turnaround: "7 Days",
      slots: "1 Slot Open",
      imageUrl: "",
      beeExpression: "happy",
      notes: "",
    });
    setShowCreateCommModal(false);
  };

  const openAuthorProfile = (authorEmail) => {
    if (!authorEmail) return;
    setSelectedUserEmail(authorEmail);
    setActiveTab("profile");
  };

  const openCheckieModal = (checkie) => {
    setSelectedCheckie(checkie);
    setUploadedImage(null);
    setActiveTaskRef(null);
    setCurrentSlideIndex(0);
  };

  const toggleTask = (checkieId, taskId) => {
    setCheckies((prev) =>
      prev.map((c) => {
        if (c.id === checkieId) {
          const newTasks = c.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t));
          return { ...c, tasks: newTasks };
        }
        return c;
      })
    );
    if (selectedCheckie && selectedCheckie.id === checkieId) {
      const nextTasks = selectedCheckie.tasks.map((t) =>
        t.id === taskId ? { ...t, done: !t.done } : t
      );
      setSelectedCheckie({ ...selectedCheckie, tasks: nextTasks });
    }
  };

  const handleSaveProgress = () => {
    if (!selectedCheckie) return;
    setCheckies((prev) =>
      prev.map((c) => (c.id === selectedCheckie.id ? { ...c, isSaved: true } : c))
    );
    setSelectedCheckie(null);
    setUploadedImage(null);
    setActiveTaskRef(null);
  };

  const handleSaveAndComplete = () => {
    if (!selectedCheckie) return;
    setCheckies((prev) =>
      prev.map((c) =>
        c.id === selectedCheckie.id
          ? {
              ...c,
              isSaved: true,
              savedImage: uploadedImage,
              lastSlideIndex: currentSlideIndex,
            }
          : c
      )
    );
    setShowDoneModal(true);
  };

  const handleCompleteCheckie = () => {
    if (!selectedCheckie) return;
    setShowDoneModal(true);
    setCheckies((prev) =>
      prev.map((c) => {
        if (c.id === selectedCheckie.id) {
          return {
            ...c,
            isSaved: false,
            tasks: c.tasks.map((t) => ({ ...t, done: false })),
          };
        }
        return c;
      })
    );
    setUploadedImage(null);
    setSelectedCheckie(null);
    setActiveTaskRef(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setUploadedImage(URL.createObjectURL(e.dataTransfer.files[0]));
    }
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    readImageFile(file, (result) => setEditForm((prev) => ({ ...prev, avatarUrl: result })));
  };

  const handleBannerUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    readImageFile(file, (result) => setEditForm((prev) => ({ ...prev, bannerUrl: result })));
  };

  const handleQuickBannerUpload = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file || !user?.uid) return;
    readImageFile(file, async (result) => {
      const updatedProfile = { ...profileData, bannerUrl: result };
      setProfileData(updatedProfile);
      try {
        await setDoc(doc(db, "users", user.uid), { profile: updatedProfile }, { merge: true });
      } catch (err) {
        console.error("Error updating cover banner:", err);
      }
    });
  };

  const handleSaveProfile = async () => {
    if (!user || !user.uid) return;
    try {
      const updatedProfile = {
        ...editForm,
        tier: editForm.tier || 1,
      };
      setProfileData(updatedProfile);
      const userDocRef = doc(db, "users", user.uid);
      await setDoc(
        userDocRef,
        {
          profile: updatedProfile,
          checkies,
        },
        { merge: true }
      );
      setIsEditingProfile(false);
    } catch (error) {
      console.error("Error saving data:", error);
    }
  };

  const handlePublishDraft = async (draftId) => {
    const target = checkies.find((item) => item.id === draftId);
    if (target && !isCheckieAuthor(target)) {
      alert("Only the author can publish this checkie.");
      return;
    }
    try {
      const checkieRef = doc(db, "checkies", String(draftId));
      const publishedFields = {
        isDraft: false,
        status: "published",
        publishedAt: new Date().toISOString(),
      };
      await updateDoc(checkieRef, publishedFields);
      setCheckies((prev) =>
        prev.map((item) => (item.id === draftId ? { ...item, ...publishedFields } : item))
      );
    } catch (error) {
      console.error("Error publishing draft:", error);
    }
  };

  const getBadgeStyle = (type) => {
    switch (type) {
      case "Checklist Only":
        return "bg-indigo-950/70 text-indigo-300 border-indigo-800/80";
      case "Checklist & Pictures":
        return "bg-purple-950/70 text-purple-300 border-purple-800/80";
      case "Viewing Only":
        return "bg-amber-950/70 text-amber-300 border-amber-800/80";
      case "Mixed":
        return "bg-teal-950/70 text-teal-300 border-teal-800/80";
      default:
        return "bg-slate-950 text-slate-300 border-slate-700";
    }
  };

  const getCommissionStatusStyle = (status) => {
    switch (status) {
      case "OPEN":
        return "border-[#21091C] bg-emerald-300/90 text-[#21091C]";
      case "PO ONLY":
        return "border-[#21091C] bg-amber-200/95 text-[#21091C]";
      case "WAITLIST":
        return "border-[#21091C] bg-orange-300/95 text-[#21091C]";
      case "CLOSED":
        return "border-[#21091C] bg-rose-300/95 text-[#21091C]";
      default:
        return "border-[#21091C] bg-[#FFFBEB] text-[#21091C]";
    }
  };

  const toggleArtPostLike = (postId, e) => {
    e.stopPropagation();
    setArtPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
          : p
      )
    );
  };

  const toggleArtPostSave = (postId, e) => {
    e.stopPropagation();
    setArtPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, saved: !p.saved, saves: p.saved ? p.saves - 1 : p.saves + 1 }
          : p
      )
    );
  };

  const displayedCommissions = useMemo(() => {
    const list = [...commissionListings];
    if (commissionFilter === "Trending") {
      return list.sort((a, b) => (b.trendingScore || 0) - (a.trendingScore || 0));
    }
    if (commissionFilter === "LATEST") {
      return list.sort((a, b) => (b.createdAtOrder || 0) - (a.createdAtOrder || 0));
    }
    if (commissionFilter === "RANDOM") {
      return list.sort((a, b) => String(b.id).localeCompare(String(a.id)));
    }
    return list;
  }, [commissionListings, commissionFilter]);

  const renderMode1HoneycombCard = (checkie) => {
    const canManage = isCheckieAuthor(checkie);
    const doneCount = (checkie.tasks || []).filter((t) => t.done).length;
    const totalCount = (checkie.tasks || []).length;

    return (
      <div
        key={checkie.id}
        onClick={() => openCheckieModal(checkie)}
        className="relative aspect-square w-full max-w-[330px] mx-auto cursor-pointer group transition-transform duration-300 hover:scale-[1.03] drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)]"
      >
        <div className="absolute top-1 left-2 z-20 transition-transform duration-300 group-hover:-rotate-6">
          <HoneycombChecklistBadge />
        </div>

        {canManage && (
          <div
            className="absolute top-5 right-10 z-20 flex items-center gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => handleEditCheckie(checkie)}
              className="w-7 h-7 rounded-full bg-amber-950/85 hover:bg-amber-500 text-amber-100 hover:text-slate-950 border border-amber-300/40 flex items-center justify-center text-xs shadow-md transition-colors"
              title="Edit Checkie"
            >
              ✎
            </button>
            <button
              type="button"
              onClick={() => handleDeleteCheckie(checkie)}
              className="w-7 h-7 rounded-full bg-amber-950/85 hover:bg-rose-600 text-rose-200 hover:text-white border border-rose-400/40 flex items-center justify-center text-xs shadow-md transition-colors"
              title="Delete Checkie"
            >
              ✕
            </button>
          </div>
        )}

        <div
          style={HEXAGON_CLIP_STYLE}
          className="w-full h-full bg-[#B45309] p-[5px] transition-colors group-hover:bg-amber-300"
        >
          <div
            style={HEXAGON_CLIP_STYLE}
            className="w-full h-full bg-gradient-to-br from-[#D96B16] via-[#C85A11] to-[#A84308] px-11 py-10 flex flex-col items-center justify-between text-center"
          >
            <div className="pt-1">
              <span className="inline-block text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-950/50 text-amber-200 border border-amber-300/30">
                • {checkie.type || "Mode 1"}
              </span>
            </div>

            <div className="my-auto px-2">
              <h3 className="font-black text-lg sm:text-xl text-white leading-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)] group-hover:text-amber-100 line-clamp-2">
                {checkie.title}
              </h3>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openAuthorProfile(checkie.ownerEmail || checkie.authorEmail);
                }}
                className="mt-1 text-xs font-semibold text-amber-200 hover:text-white hover:underline"
              >
                by {checkie.author || checkie.authorName}
              </button>
            </div>

            <div className="w-full pt-2 border-t border-amber-200/25 flex items-center justify-center gap-2 text-[11px]">
              <span className="px-2 py-0.5 rounded-md bg-amber-950/55 text-amber-100 font-semibold">
                {checkie.isSaved ? `${doneCount}/${totalCount} done` : `${totalCount} tasks`}
              </span>
              <span className="font-bold text-white group-hover:translate-x-0.5 transition-transform">
                Open &rarr;
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const getProfileForEmail = (targetEmail) => {
    if (targetEmail === user?.email) return profileData;
    const stored = localStorage.getItem(`profile_${targetEmail}`);
    if (stored) return JSON.parse(stored);
    return {
      displayName: targetEmail ? targetEmail.split("@")[0] : "Creator",
      contactEmail: targetEmail || "",
      bio: "",
      portfolioLink: "",
      avatarUrl: "",
      bannerUrl: "",
      tier: 1,
    };
  };

  const isDraftItem = (item) =>
    Boolean(item.isDraft || item.status === "draft" || item.isPublished === false);

  const editingItem = checkies.find((c) => c.id === editingCheckieId);
  const isEditingPublished = Boolean(editingItem && !isDraftItem(editingItem));

  return (
    <div className="min-h-screen bg-[#21091C] text-[#FFFBEB] flex flex-col relative overflow-x-hidden font-sans">
      {/* #region TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-30 bg-[#21091C]/95 backdrop-blur-md border-b-2 border-[#E29B47]/50 px-5 sm:px-8 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-5 sm:gap-8">
          <button
            type="button"
            onClick={() => setActiveTab("home")}
            className="flex items-center gap-2 text-left group"
          >
            <span className="font-black text-xl sm:text-2xl tracking-wider text-[#E29B47] group-hover:text-amber-300 transition-colors">
              HONEYCOMMZ
            </span>
          </button>

          <nav className="flex items-center gap-4 sm:gap-6 text-sm sm:text-base font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab("commission")}
              className={`transition-colors pb-0.5 ${
                activeTab === "commission"
                  ? "text-[#E29B47] border-b-2 border-[#E29B47]"
                  : "text-[#FFFBEB]/90 hover:text-[#E29B47]"
              }`}
            >
              Commissions
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("standard")}
              className={`transition-colors pb-0.5 ${
                activeTab === "standard" || activeTab === "discovery"
                  ? "text-[#E29B47] border-b-2 border-[#E29B47]"
                  : "text-[#FFFBEB]/90 hover:text-[#E29B47]"
              }`}
            >
              Checklists
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => setActiveTab("messages")}
            title="Direct Messages"
            className={`w-9 h-9 rounded-full border-2 flex items-center justify-center transition-all ${
              activeTab === "messages"
                ? "border-[#E29B47] bg-[#E29B47]/20 text-[#E29B47]"
                : "border-[#E29B47]/70 text-[#E29B47] hover:bg-[#E29B47]/15"
            }`}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              <circle cx="8.5" cy="12" r="1" fill="currentColor" />
              <circle cx="12" cy="12" r="1" fill="currentColor" />
              <circle cx="15.5" cy="12" r="1" fill="currentColor" />
            </svg>
          </button>

          {!user && (
            <button
              type="button"
              onClick={() => {
                setAuthMode("signup");
                setShowAuthModal(true);
              }}
              className="px-3.5 py-1 rounded-md bg-[#E29B47] hover:bg-amber-400 text-[#21091C] font-extrabold text-xs sm:text-sm shadow transition-all"
            >
              Sign Up
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              if (!user) {
                setAuthMode("signin");
                setShowAuthModal(true);
              } else {
                setSelectedUserEmail(user.email);
                setActiveTab("profile");
              }
            }}
            className={`flex items-center gap-1.5 text-sm font-semibold transition-colors ${
              activeTab === "profile" ? "text-[#E29B47]" : "text-[#FFFBEB] hover:text-[#E29B47]"
            }`}
          >
            <span className="w-7 h-7 rounded-full border-2 border-[#FFFBEB]/80 flex items-center justify-center">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="12" cy="8" r="3.5" />
                <path d="M5 19c1.5-3.5 4.2-5 7-5s5.5 1.5 7 5" strokeLinecap="round" />
              </svg>
            </span>
            <span className="hidden sm:inline">Profile</span>
          </button>

          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="p-1.5 text-[#FFFBEB] hover:text-[#E29B47] transition-colors"
            title="Menu & Settings"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </header>
      {/* #endregion */}

      {/* #region SETTINGS / MENU DRAWER */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setIsSettingsOpen(false)} />
          <div className="relative w-80 bg-[#2C0D26] h-full border-l-2 border-[#E29B47]/40 p-6 flex flex-col justify-between z-10 shadow-2xl">
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-[#E29B47]/30 pb-3">
                <h3 className="font-bold text-lg text-[#E29B47]">HoneyCommz Menu</h3>
                <button onClick={() => setIsSettingsOpen(false)} className="p-1 rounded-lg text-amber-200/70 hover:text-white">
                  ✕
                </button>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300/70 mb-2">Pages</p>
                {[
                  { id: "home", label: "Front Page (Art Feed)" },
                  { id: "commission", label: "Commissions Board" },
                  { id: "standard", label: "Checklists (Standard Mode)" },
                  { id: "discovery", label: "Community Discovery" },
                  { id: "messages", label: "Direct Messages" },
                ].map((nav) => (
                  <button
                    key={nav.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(nav.id);
                      setIsSettingsOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                      activeTab === nav.id
                        ? "bg-[#E29B47] text-[#21091C]"
                        : "bg-[#21091C]/70 text-amber-100 hover:bg-[#3A1233]"
                    }`}
                  >
                    {nav.label}
                  </button>
                ))}
              </div>

              <div>
                <label className="text-[11px] font-bold text-amber-300/70 uppercase tracking-wider block mb-2">
                  Checklist Artwork Layout
                </label>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    onClick={() => setLayoutMode("side-by-side")}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-medium transition-all ${
                      layoutMode === "side-by-side"
                        ? "bg-[#E29B47]/20 border-[#E29B47] text-[#E29B47]"
                        : "bg-[#21091C]/60 border-amber-900/50 text-amber-100/80"
                    }`}
                  >
                    <span>Side by Side</span>
                    {layoutMode === "side-by-side" && <span>✓</span>}
                  </button>
                  <button
                    onClick={() => setLayoutMode("stacked")}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-medium transition-all ${
                      layoutMode === "stacked"
                        ? "bg-[#E29B47]/20 border-[#E29B47] text-[#E29B47]"
                        : "bg-[#21091C]/60 border-amber-900/50 text-amber-100/80"
                    }`}
                  >
                    <span>On Top of Each Other</span>
                    {layoutMode === "stacked" && <span>✓</span>}
                  </button>
                </div>
              </div>
            </div>

            {user ? (
              <button
                onClick={handleSignOut}
                className="w-full py-2.5 px-4 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold text-sm flex items-center justify-center gap-2 transition-colors border border-rose-500/40"
              >
                Sign Out
              </button>
            ) : (
              <button
                onClick={() => {
                  setIsSettingsOpen(false);
                  setAuthMode("signin");
                  setShowAuthModal(true);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-[#E29B47] hover:bg-amber-400 text-[#21091C] font-bold text-sm transition-colors"
              >
                Sign In / Sign Up
              </button>
            )}
          </div>
        </div>
      )}
      {/* #endregion */}

      {/* #region MAIN CONTENT VIEWS */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 py-6">
        {/* ===================================================================== */}
        {/* 1. FRONT PAGE (Your Hexagon Image Posts + Welcome Hero Sidebar)     */}
        {/* ===================================================================== */}
        {activeTab === "home" && (
          <div className="space-y-5 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-semibold text-amber-200/80">
                Front Page • Create a post to show your image inside a hexagon
              </p>
              <button
                type="button"
                onClick={() => setShowCreateArtModal(true)}
                className="px-4 py-2 rounded-xl bg-[#E29B47] hover:bg-amber-400 text-[#21091C] font-extrabold text-xs sm:text-sm shadow-lg transition-transform active:scale-[0.98]"
              >
                + Create Hexagon Art Post
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* LEFT SIDE: Hexagon Image Art Post Grid */}
              <div className="lg:col-span-7">
                {artPosts.length === 0 ? (
                  <div className="border-2 border-dashed border-[#E29B47]/45 rounded-2xl p-10 text-center bg-[#2C0D26]/40">
                    <p className="text-base font-bold text-[#FFFBEB]">No art posts yet</p>
                    <p className="text-xs text-amber-200/75 mt-1 mb-4">
                      Click "+ Create Hexagon Art Post" to upload an image and display it in a hexagon.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowCreateArtModal(true)}
                      className="px-4 py-2 rounded-xl bg-[#E29B47] hover:bg-amber-400 text-[#21091C] font-extrabold text-xs transition-colors"
                    >
                      + Create Hexagon Art Post
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-8 pt-2">
                    {artPosts.map((post) => (
                      <div
                        key={post.id}
                        onClick={() => setSelectedArtPost(post)}
                        className="relative aspect-square w-full max-w-[310px] mx-auto cursor-pointer group transition-transform duration-300 hover:scale-[1.03]"
                      >
                        <div className="absolute -top-3 -left-2 z-20 transition-transform duration-300 group-hover:-rotate-6">
                          <WireframeBeeAvatar expression={post.beeExpression} />
                        </div>

                        {post.isNew && (
                          <div className="absolute -top-2 right-2 z-20 transition-transform duration-300 group-hover:scale-110">
                            <NewBurstBadge />
                          </div>
                        )}

                        <div
                          style={HEXAGON_CLIP_STYLE}
                          className="w-full h-full bg-[#6B3A18] p-[4px] shadow-[0_12px_28px_rgba(0,0,0,0.55)] group-hover:bg-[#FFFBEB] transition-colors"
                        >
                          <div
                            style={HEXAGON_CLIP_STYLE}
                            className="w-full h-full bg-[#E29B47] relative overflow-hidden flex flex-col items-center justify-between text-center"
                          >
                            <img
                              src={post.imageUrl || EMPTY_ART_CANVAS}
                              alt={post.subtitle}
                              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-gradient-to-b from-[#21091C]/50 via-[#21091C]/45 to-[#21091C]/85" />

                            <span className="relative z-10 pt-5 text-[11px] font-extrabold uppercase tracking-wider text-[#FFFBEB] drop-shadow">
                              by {post.artist}
                            </span>

                            <div className="relative z-10 my-auto px-8">
                              <h2 className="font-black text-2xl sm:text-3xl tracking-tight text-[#FFFBEB] drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)] uppercase select-none">
                                {post.title}
                              </h2>
                              <p className="text-xs font-bold text-[#ECE29A] mt-1 line-clamp-2 drop-shadow">
                                {post.subtitle}
                              </p>
                            </div>

                            <div
                              className="relative z-10 pb-5 flex items-center justify-center gap-4 text-xs font-black text-[#FFFBEB]"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={(e) => toggleArtPostLike(post.id, e)}
                                className={`flex items-center gap-1 hover:scale-110 transition-transform ${
                                  post.liked ? "text-rose-300" : "text-[#FFFBEB]"
                                }`}
                                title="Like Post"
                              >
                                <span>♥</span>
                                <span>{post.likes}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setSelectedArtPost(post)}
                                className="flex items-center gap-1 hover:scale-110 transition-transform"
                                title="Comments"
                              >
                                <span>💬</span>
                                <span>{post.comments}</span>
                              </button>

                              <button
                                type="button"
                                onClick={(e) => toggleArtPostSave(post.id, e)}
                                className={`flex items-center gap-1 hover:scale-110 transition-transform ${
                                  post.saved ? "text-emerald-300" : "text-[#FFFBEB]"
                                }`}
                                title="Verify / Bookmark"
                              >
                                <span>✓</span>
                                <span>{post.saves}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* RIGHT SIDE: Vertical Divider + Welcome Hero Card + 3 Value Prop Boxes */}
              <div className="lg:col-span-5 lg:border-l-2 lg:border-[#E29B47]/50 lg:pl-8 flex flex-col gap-5 pt-2">
                <div className="relative bg-[#ECE29A] text-[#5C5320] rounded-sm p-7 sm:p-8 shadow-2xl border-2 border-[#D4C776]">
                  <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-snug">
                    Welcome to
                  </h1>
                  <p className="text-3xl sm:text-4xl font-black tracking-tight mt-3 text-[#4B4318]">
                    Honey Commz!
                  </p>

                  <div className="mt-4 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setActiveTab("commission")}
                      className="px-4 py-2 rounded-lg bg-[#21091C] hover:bg-[#3A1233] text-[#ECE29A] text-xs font-extrabold uppercase tracking-wider transition-colors shadow"
                    >
                      Explore Commissions &rarr;
                    </button>
                    <img
                      src={beeLogo}
                      alt="HoneyCommz Bee"
                      className="w-16 h-16 object-contain drop-shadow"
                    />
                  </div>
                </div>

                <div className="space-y-4 pt-1">
                  <div className="border-2 border-[#FFFBEB]/85 bg-[#21091C]/60 px-5 py-3.5 text-center shadow-md hover:border-[#E29B47] transition-colors">
                    <p className="text-base sm:text-lg font-bold tracking-wide text-[#FFFBEB]">
                      Made for artists &amp; creators
                    </p>
                  </div>

                  <div className="border-2 border-[#FFFBEB]/85 bg-[#21091C]/60 px-5 py-3.5 text-center shadow-md hover:border-[#E29B47] transition-colors">
                    <p className="text-base sm:text-lg font-bold tracking-wide text-[#FFFBEB]">
                      No Generative AI
                    </p>
                  </div>

                  <div
                    onClick={() => setActiveTab("standard")}
                    className="border-2 border-[#FFFBEB]/85 bg-[#21091C]/60 px-5 py-3.5 text-center shadow-md hover:border-[#E29B47] cursor-pointer transition-colors"
                  >
                    <p className="text-base sm:text-lg font-bold tracking-wide text-[#FFFBEB]">
                      Free ideas &amp; Design inspo
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* 2. COMMISSIONS PAGE (Filter Pills + Your Hexagon Commission Posts)   */}
        {/* ===================================================================== */}
        {activeTab === "commission" && (
          <div className="space-y-8 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {["Trending", "RANDOM", "LATEST"].map((pill) => {
                  const isActive = commissionFilter === pill;
                  return (
                    <button
                      key={pill}
                      type="button"
                      onClick={() => setCommissionFilter(pill)}
                      className={`px-5 py-1.5 rounded-full text-xs sm:text-sm font-extrabold tracking-wide border-2 transition-all ${
                        isActive
                          ? "bg-[#E29B47] border-[#E29B47] text-[#21091C] shadow-md"
                          : "bg-transparent border-[#E29B47]/80 text-[#E29B47] hover:bg-[#E29B47]/15"
                      }`}
                    >
                      {pill}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setShowCreateCommModal(true)}
                className="px-4 py-2 rounded-xl bg-[#E29B47] hover:bg-amber-400 text-[#21091C] font-extrabold text-xs sm:text-sm shadow-lg transition-transform active:scale-[0.98]"
              >
                + Post Commission
              </button>
            </div>

            {displayedCommissions.length === 0 ? (
              <div className="border-2 border-dashed border-[#E29B47]/45 rounded-2xl p-10 text-center bg-[#2C0D26]/40">
                <p className="text-base font-bold text-[#FFFBEB]">No commission posts yet</p>
                <p className="text-xs text-amber-200/75 mt-1 mb-4">
                  Click "+ Post Commission" to upload a sample image and display it in a hexagon.
                </p>
                <button
                  type="button"
                  onClick={() => setShowCreateCommModal(true)}
                  className="px-4 py-2 rounded-xl bg-[#E29B47] hover:bg-amber-400 text-[#21091C] font-extrabold text-xs transition-colors"
                >
                  + Post Commission
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10 pt-2">
                {displayedCommissions.map((comm) => (
                  <div
                    key={comm.id}
                    onClick={() => setSelectedCommission(comm)}
                    className="relative aspect-square w-full max-w-[330px] mx-auto cursor-pointer group transition-transform duration-300 hover:scale-[1.03]"
                  >
                    <div className="absolute -top-3 -left-2 z-20 transition-transform duration-300 group-hover:-rotate-6">
                      <WireframeBeeAvatar expression={comm.beeExpression} />
                    </div>

                    <div
                      style={HEXAGON_CLIP_STYLE}
                      className="w-full h-full bg-[#6B3A18] p-[4px] shadow-[0_14px_28px_rgba(0,0,0,0.55)] group-hover:bg-[#FFFBEB] transition-colors"
                    >
                      <div
                        style={HEXAGON_CLIP_STYLE}
                        className="w-full h-full bg-[#E29B47] relative overflow-hidden flex flex-col justify-between text-[#FFFBEB]"
                      >
                        <img
                          src={comm.imageUrl || EMPTY_ART_CANVAS}
                          alt={comm.title}
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-[#21091C]/55 via-[#21091C]/65 to-[#21091C]/90" />

                        <div className="relative z-10 flex justify-start pl-8 pt-6">
                          <span
                            className={`inline-block px-3 py-1 text-xs font-black uppercase tracking-wider border-2 -rotate-3 shadow-md ${getCommissionStatusStyle(
                              comm.status
                            )}`}
                          >
                            {comm.status}
                          </span>
                        </div>

                        <div className="relative z-10 my-auto text-center px-9">
                          <h3 className="font-black text-lg sm:text-xl text-[#FFFBEB] leading-snug drop-shadow">
                            {comm.title}
                          </h3>
                          {comm.style && (
                            <p className="text-xs font-bold text-[#E29B47] mt-1 drop-shadow">
                              {comm.style}
                            </p>
                          )}
                          {comm.price && (
                            <p className="mt-2 inline-block px-3 py-0.5 rounded-full bg-[#E29B47] text-xs font-black text-[#21091C] shadow">
                              {comm.price}
                            </p>
                          )}
                        </div>

                        <div className="relative z-10 pb-6 px-8 flex items-center justify-between text-[11px] font-extrabold text-[#FFFBEB]">
                          <span>@{comm.artist}</span>
                          <span>{comm.slots || "View"} &rarr;</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ===================================================================== */}
        {/* 3. CHECKLISTS / STANDARD MODE                                         */}
        {/* ===================================================================== */}
        {activeTab === "standard" && (
          <div>
            <div className="mb-6 border-b border-[#E29B47]/30 pb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-[#FFFBEB] mb-1">
                  Artist Checklists &amp; Design Inspo
                </h2>
                <p className="text-xs text-amber-200/80">
                  Create or select a checkie to audit your artwork.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("discovery")}
                  className="px-3.5 py-2 rounded-xl bg-[#2C0D26] hover:bg-[#3A1233] text-[#E29B47] border border-[#E29B47]/40 text-xs font-bold transition-colors"
                >
                  Community Feed
                </button>
                {user && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCheckieId(null);
                      setCheckieTitle("");
                      setCheckieDesc("");
                      setCheckieTasks([]);
                      setCheckieSlides([]);
                      setCheckieMode(1);
                      setIsWorkspaceUnlocked(false);
                      setActiveTab("editor");
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#E29B47] hover:bg-amber-400 text-[#21091C] text-xs font-extrabold transition-colors"
                  >
                    + Create Checkie
                  </button>
                )}
              </div>
            </div>

            {checkies.filter((c) => !isDraftItem(c)).length === 0 ? (
              <div className="border-2 border-dashed border-[#E29B47]/45 rounded-2xl p-10 text-center bg-[#2C0D26]/40">
                <p className="text-base font-bold text-[#FFFBEB]">No checklists yet</p>
                <p className="text-xs text-amber-200/75 mt-1">
                  Sign in and click "+ Create Checkie" to build your own checklist.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 items-center">
                {checkies
                  .filter((checkie) => !isDraftItem(checkie))
                  .map((checkie) => {
                    if (isModeOneCheckie(checkie)) {
                      return renderMode1HoneycombCard(checkie);
                    }
                    const canManage = isCheckieAuthor(checkie);
                    return (
                      <div
                        key={checkie.id}
                        onClick={() => openCheckieModal(checkie)}
                        className="aspect-square p-6 rounded-2xl bg-[#2C0D26] border border-[#E29B47]/30 hover:border-[#E29B47] cursor-pointer transition-all hover:scale-[1.02] flex flex-col justify-between shadow-xl relative group"
                      >
                        <div>
                          <div className="mb-3 flex items-center justify-between gap-2">
                            <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border ${getBadgeStyle(checkie.type)}`}>
                              • {checkie.type}
                            </span>
                            {canManage && (
                              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                                <button
                                  type="button"
                                  onClick={() => handleEditCheckie(checkie)}
                                  className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-amber-600 text-slate-200 hover:text-white text-[10px] font-semibold border border-slate-700 transition-colors"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCheckie(checkie)}
                                  className="px-2 py-1 rounded-lg bg-rose-950/60 hover:bg-rose-600 text-rose-300 hover:text-white text-[10px] font-semibold border border-rose-800/60 transition-colors"
                                >
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                          <h3 className="font-bold text-xl text-white mb-1 group-hover:text-[#E29B47] transition-colors">
                            {checkie.title}
                          </h3>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openAuthorProfile(checkie.ownerEmail || checkie.authorEmail);
                            }}
                            className="text-xs text-[#E29B47] hover:underline"
                          >
                            by {checkie.author || checkie.authorName}
                          </button>
                        </div>

                        <div className="pt-4 border-t border-[#E29B47]/20 flex items-center justify-between">
                          <span className="text-xs bg-[#21091C] px-2.5 py-1 rounded-lg text-amber-200/80 font-medium border border-[#E29B47]/25">
                            {checkie.isSaved
                              ? `${(checkie.tasks || []).filter((t) => t.done).length}/${(checkie.tasks || []).length} done`
                              : `${(checkie.tasks || []).length} tasks`}
                          </span>
                          <span className="text-xs font-bold text-[#E29B47] group-hover:translate-x-0.5 transition-transform">
                            Open &rarr;
                          </span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        )}

        {/* ===================================================================== */}
        {/* 4. PROFILE TAB                                                        */}
        {/* ===================================================================== */}
        {activeTab === "profile" && (() => {
          const activeProfile = getProfileForEmail(activeProfileEmail);
          const draftItems = userCheckiesCollection.filter(isDraftItem);
          const publishedItems = userCheckiesCollection.filter((item) => !isDraftItem(item));
          const displayEmail = activeProfile?.contactEmail || activeProfileEmail;

          return (
            <div className="space-y-6 pb-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-white">Artist Profile</h2>
                  {!isSelfProfile && activeProfileEmail && (
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold">
                      Viewing {activeProfile?.displayName || activeProfileEmail}
                    </span>
                  )}
                </div>
                {user?.email && !isSelfProfile && (
                  <button
                    type="button"
                    onClick={() => setSelectedUserEmail(user.email)}
                    className="text-xs px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold border border-slate-700 transition-colors"
                  >
                    &larr; Back to My Profile
                  </button>
                )}
              </div>

              <div className="rounded-3xl bg-[#2C0D26] border border-[#E29B47]/35 shadow-2xl overflow-hidden">
                <div className="h-36 sm:h-44 w-full bg-gradient-to-r from-[#3A1233] via-[#5A2118] to-[#21091C] relative">
                  {activeProfile?.bannerUrl && (
                    <img
                      src={activeProfile.bannerUrl}
                      alt="Profile Banner"
                      className="w-full h-full object-cover"
                    />
                  )}
                  {isSelfProfile && (
                    <label className="absolute top-3 right-3 px-3 py-1.5 rounded-xl bg-slate-950/75 hover:bg-slate-900 text-white text-xs font-semibold border border-white/15 cursor-pointer backdrop-blur-sm transition-colors">
                      Change Cover
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleQuickBannerUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                <div className="px-6 pb-6">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-14 mb-4">
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-amber-500/20 border-4 border-[#2C0D26] overflow-hidden flex items-center justify-center text-3xl font-bold text-amber-300 shadow-xl shrink-0">
                      {activeProfile?.avatarUrl ? (
                        <img
                          src={activeProfile.avatarUrl}
                          alt={activeProfile.displayName || "Avatar"}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>
                          {(activeProfile?.displayName || displayEmail || "U")
                            .charAt(0)
                            .toUpperCase()}
                        </span>
                      )}
                    </div>

                    {isSelfProfile && (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditForm(profileData);
                            setIsEditingProfile((prev) => !prev);
                          }}
                          className="px-4 py-2 rounded-xl bg-[#21091C] hover:bg-[#3A1233] text-amber-200 text-xs font-semibold border border-[#E29B47]/40 transition-colors"
                        >
                          {isEditingProfile ? "Cancel Edit" : "Edit Profile"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCheckieId(null);
                            setCheckieTitle("");
                            setCheckieDesc("");
                            setCheckieTasks([]);
                            setCheckieSlides([]);
                            setCheckieMode(1);
                            setIsWorkspaceUnlocked(false);
                            setActiveTab("editor");
                          }}
                          className="px-4 py-2 rounded-xl bg-[#E29B47] hover:bg-amber-400 text-[#21091C] text-xs font-bold transition-colors shadow-lg"
                        >
                          + Create Checkie
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowDraftsModal(true)}
                          className="px-4 py-2 rounded-xl bg-[#21091C] hover:bg-[#3A1233] text-amber-300 text-xs font-semibold border border-amber-500/40 transition-colors"
                        >
                          Draft Box ({draftItems.length})
                        </button>
                      </div>
                    )}
                  </div>

                  {!isEditingProfile ? (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-2xl font-bold text-white">
                          {activeProfile?.displayName ||
                            (displayEmail ? displayEmail.split("@")[0] : "Creator")}
                        </h3>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-800/90 text-slate-100 border border-slate-500/50 shadow-sm">
                          <SilverBeeIcon className="w-4 h-4" />
                          <span>Tier 1: Silver Bee</span>
                        </span>
                      </div>

                      {displayEmail && <p className="text-xs text-amber-200/75">{displayEmail}</p>}
                      {activeProfile?.bio && (
                        <p className="text-sm text-amber-100/90 max-w-2xl">{activeProfile.bio}</p>
                      )}
                      {activeProfile?.portfolioLink && (
                        <div>
                          <a
                            href={activeProfile.portfolioLink}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#E29B47] hover:underline"
                          >
                            {activeProfile.portfolioLink} &nearr;
                          </a>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="mt-4 p-4 rounded-2xl bg-[#21091C]/80 border border-[#E29B47]/30 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs text-amber-200/80 block mb-1">Display Name</label>
                          <input
                            type="text"
                            value={editForm.displayName || ""}
                            onChange={(e) =>
                              setEditForm({ ...editForm, displayName: e.target.value })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#2C0D26] border border-[#E29B47]/40 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-amber-200/80 block mb-1">Contact Email</label>
                          <input
                            type="email"
                            value={editForm.contactEmail || ""}
                            onChange={(e) =>
                              setEditForm({ ...editForm, contactEmail: e.target.value })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#2C0D26] border border-[#E29B47]/40 text-sm text-white"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-amber-200/80 block mb-1">Bio</label>
                        <textarea
                          rows={2}
                          value={editForm.bio || ""}
                          onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-[#2C0D26] border border-[#E29B47]/40 text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-amber-200/80 block mb-1">Portfolio Link</label>
                        <input
                          type="url"
                          value={editForm.portfolioLink || ""}
                          onChange={(e) =>
                            setEditForm({ ...editForm, portfolioLink: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-[#2C0D26] border border-[#E29B47]/40 text-sm text-white"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs text-amber-200/80 block mb-1">Avatar Image</label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleAvatarUpload}
                            className="text-xs text-amber-200/80"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-amber-200/80 block mb-1">Banner Image</label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleBannerUpload}
                            className="text-xs text-amber-200/80"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setIsEditingProfile(false)}
                          className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveProfile}
                          className="px-4 py-2 rounded-xl bg-[#E29B47] hover:bg-amber-400 text-xs font-bold text-[#21091C]"
                        >
                          Save Profile
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">
                    Published Checkies ({publishedItems.length})
                  </h3>
                </div>

                {publishedItems.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-[#2C0D26]/60 border border-[#E29B47]/25 text-center text-sm text-amber-200/75">
                    No published checkies yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 items-center">
                    {publishedItems.map((item) => {
                      if (isModeOneCheckie(item)) {
                        return renderMode1HoneycombCard(item);
                      }
                      const canManage = isCheckieAuthor(item);
                      return (
                        <div
                          key={item.id}
                          onClick={() => openCheckieModal(item)}
                          className="p-5 rounded-2xl bg-[#2C0D26] border border-[#E29B47]/30 hover:border-[#E29B47] cursor-pointer transition-all flex flex-col justify-between gap-4"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border ${getBadgeStyle(item.type)}`}>
                                • {item.type}
                              </span>
                              {canManage && (
                                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                                  <button
                                    type="button"
                                    onClick={() => handleEditCheckie(item)}
                                    className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-amber-600 text-slate-200 hover:text-white text-[10px] font-semibold"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteCheckie(item)}
                                    className="px-2 py-1 rounded-lg bg-rose-950/60 hover:bg-rose-600 text-rose-300 hover:text-white text-[10px] font-semibold"
                                  >
                                    Delete
                                  </button>
                                </div>
                              )}
                            </div>
                            <h4 className="font-bold text-lg text-white">{item.title}</h4>
                            {item.description && (
                              <p className="text-xs text-amber-200/75 mt-1 line-clamp-2">
                                {item.description}
                              </p>
                            )}
                          </div>
                          <div className="text-xs text-[#E29B47] font-bold">
                            {(item.tasks || []).length} tasks &rarr;
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* ===================================================================== */}
        {/* 5. DISCOVERY TAB                                                      */}
        {/* ===================================================================== */}
        {activeTab === "discovery" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E29B47]/30 pb-4">
              <div>
                <h2 className="text-2xl font-bold text-white">Community Discovery</h2>
                <p className="text-xs text-amber-200/80">
                  Browse published checklists and click an author name to inspect their profile.
                </p>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setDiscoverySearchQuery(discoverySearchInput.trim().toLowerCase());
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={discoverySearchInput}
                  onChange={(e) => setDiscoverySearchInput(e.target.value)}
                  placeholder="Search checkies or artists..."
                  className="px-3.5 py-2 rounded-xl bg-[#2C0D26] border border-[#E29B47]/40 text-xs text-white placeholder-amber-200/50"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#E29B47] hover:bg-amber-400 text-[#21091C] text-xs font-bold"
                >
                  Search
                </button>
              </form>
            </div>

            {(() => {
              const filtered = checkies.filter((item) => {
                if (isDraftItem(item)) return false;
                if (!discoverySearchQuery) return true;
                const hay = `${item.title || ""} ${item.author || ""} ${item.authorName || ""} ${item.type || ""}`.toLowerCase();
                return hay.includes(discoverySearchQuery);
              });

              if (filtered.length === 0) {
                return (
                  <div className="p-10 rounded-2xl bg-[#2C0D26]/60 border border-[#E29B47]/30 text-center text-sm text-amber-200/80">
                    No matching community checkies found.
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 items-center">
                  {filtered.map((item) =>
                    isModeOneCheckie(item) ? (
                      renderMode1HoneycombCard(item)
                    ) : (
                      <div
                        key={item.id}
                        onClick={() => openCheckieModal(item)}
                        className="p-6 rounded-2xl bg-[#2C0D26] border border-[#E29B47]/30 hover:border-[#E29B47] cursor-pointer transition-all flex flex-col justify-between gap-4"
                      >
                        <div>
                          <span className={`inline-block text-[10px] font-semibold px-2.5 py-1 rounded-full border mb-3 ${getBadgeStyle(item.type)}`}>
                            • {item.type}
                          </span>
                          <h3 className="font-bold text-lg text-white">{item.title}</h3>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openAuthorProfile(item.ownerEmail || item.authorEmail);
                            }}
                            className="mt-1 text-xs text-[#E29B47] hover:underline"
                          >
                            by {item.author || item.authorName}
                          </button>
                        </div>
                        <div className="text-xs font-bold text-[#E29B47]">Open &rarr;</div>
                      </div>
                    )
                  )}
                </div>
              );
            })()}
          </div>
        )}

        {/* ===================================================================== */}
        {/* 6. MESSAGES TAB                                                       */}
        {/* ===================================================================== */}
        {activeTab === "messages" && (
          <div className="max-w-3xl mx-auto rounded-2xl bg-[#2C0D26] border border-[#E29B47]/40 p-6 sm:p-8 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E29B47]/30 pb-4">
              <div>
                <h2 className="text-xl font-black text-[#E29B47]">Direct Messages</h2>
                <p className="text-xs text-amber-200/80">
                  Coordinate commission details and feedback directly with creators.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("commission")}
                className="px-3.5 py-1.5 rounded-lg bg-[#E29B47] text-[#21091C] text-xs font-extrabold"
              >
                Commissions
              </button>
            </div>
            <p className="text-sm text-amber-100/85">
              {user
                ? `Signed in as ${user.email}. Select a post or commission listing to start a thread.`
                : "Sign in to send and receive commission messages."}
            </p>
          </div>
        )}

        {/* ===================================================================== */}
        {/* 7. CHECKIE EDITOR TAB                                                 */}
        {/* ===================================================================== */}
        {activeTab === "editor" && (
          <div className="max-w-3xl mx-auto rounded-2xl bg-[#2C0D26] border border-[#E29B47]/40 p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-[#E29B47]/30 pb-4">
              <div>
                <h2 className="text-xl font-black text-[#E29B47]">
                  {editingCheckieId ? "Edit Checkie" : "Create New Checkie"}
                </h2>
                <p className="text-xs text-amber-200/80">
                  Build a checklist for your artwork or commission workflow.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("standard")}
                className="px-3 py-1.5 rounded-lg bg-[#21091C] text-amber-200 text-xs font-bold border border-[#E29B47]/30"
              >
                &larr; Back
              </button>
            </div>

            {!isWorkspaceUnlocked ? (
              <div className="space-y-4">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300/80">
                  Choose Checkie Mode
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { mode: 1, label: "Mode 1: Checklist & Pictures" },
                    { mode: 2, label: "Mode 2: Checklist Only" },
                    { mode: 3, label: "Mode 3: Viewing Only" },
                    { mode: 4, label: "Mode 4: Mixed" },
                  ].map((m) => (
                    <button
                      key={m.mode}
                      type="button"
                      onClick={() => {
                        setCheckieMode(m.mode);
                        setIsWorkspaceUnlocked(true);
                      }}
                      className="p-4 rounded-xl bg-[#21091C] hover:bg-[#3A1233] border border-[#E29B47]/40 text-left text-sm font-bold text-[#FFFBEB] transition-colors"
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-amber-200/80 block mb-1">Title</label>
                  <input
                    type="text"
                    value={checkieTitle}
                    onChange={(e) => setCheckieTitle(e.target.value)}
                    placeholder="e.g., Character Lineart Audit"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#21091C] border border-[#E29B47]/40 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-amber-200/80 block mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={checkieDesc}
                    onChange={(e) => setCheckieDesc(e.target.value)}
                    placeholder="Optional notes or instructions..."
                    className="w-full px-3.5 py-2 rounded-xl bg-[#21091C] border border-[#E29B47]/40 text-sm text-white"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-amber-200/80">Checklist Items</label>
                    <button
                      type="button"
                      onClick={() =>
                        setCheckieTasks((prev) => [
                          ...prev,
                          { id: `task_${Date.now()}_${prev.length}`, text: "", done: false },
                        ])
                      }
                      className="px-3 py-1 rounded-lg bg-[#E29B47]/20 hover:bg-[#E29B47]/30 text-[#E29B47] text-xs font-bold border border-[#E29B47]/40"
                    >
                      + Add Step
                    </button>
                  </div>
                  {checkieTasks.map((task, idx) => (
                    <div key={task.id} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={task.text}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCheckieTasks((prev) =>
                            prev.map((t, i) => (i === idx ? { ...t, text: val } : t))
                          );
                        }}
                        placeholder={`Step ${idx + 1}`}
                        className="flex-1 px-3 py-2 rounded-xl bg-[#21091C] border border-[#E29B47]/30 text-sm text-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setCheckieTasks((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="px-2.5 py-2 rounded-xl bg-rose-950/60 text-rose-300 text-xs font-bold"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!checkieTitle.trim()) return alert("Please add a title.");
                      const typeLabel =
                        checkieMode === 1
                          ? "Checklist & Pictures"
                          : checkieMode === 2
                          ? "Checklist Only"
                          : checkieMode === 3
                          ? "Viewing Only"
                          : "Mixed";

                      const newItem = {
                        id: editingCheckieId || `chk_${Date.now()}`,
                        title: checkieTitle.trim(),
                        description: checkieDesc.trim(),
                        author:
                          profileData?.displayName ||
                          user?.displayName ||
                          (user?.email ? user.email.split("@")[0] : "Creator"),
                        ownerEmail: user?.email || "",
                        authorEmail: user?.email || "",
                        authorId: user?.uid || "",
                        type: typeLabel,
                        mode: checkieMode,
                        isSaved: false,
                        isDraft: false,
                        status: "published",
                        tasks: checkieTasks.filter((t) => t.text.trim()),
                        slides: checkieSlides,
                      };

                      setCheckies((prev) => {
                        const exists = prev.some((c) => c.id === newItem.id);
                        return exists
                          ? prev.map((c) => (c.id === newItem.id ? newItem : c))
                          : [newItem, ...prev];
                      });

                      setEditingCheckieId(null);
                      setIsWorkspaceUnlocked(false);
                      setActiveTab("standard");
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#E29B47] hover:bg-amber-400 text-[#21091C] text-xs font-extrabold shadow-lg"
                  >
                    {isEditingPublished ? "Update Checkie" : "Publish Checkie"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* #region CREATE HEXAGON ART POST MODAL (FRONT PAGE) */}
      {showCreateArtModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setShowCreateArtModal(false)}
          />
          <form
            onSubmit={handleCreateArtPost}
            className="relative z-10 w-full max-w-lg rounded-2xl bg-[#2C0D26] border-2 border-[#E29B47] p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#E29B47]/30 pb-3">
              <h3 className="text-lg font-black text-[#E29B47]">Create Hexagon Art Post</h3>
              <button
                type="button"
                onClick={() => setShowCreateArtModal(false)}
                className="text-amber-200 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-amber-200/80 block mb-1">Badge Title</label>
                <input
                  type="text"
                  value={newArtForm.title}
                  onChange={(e) => setNewArtForm({ ...newArtForm, title: e.target.value })}
                  placeholder="ART POST"
                  className="w-full px-3 py-2 rounded-xl bg-[#21091C] border border-[#E29B47]/40 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-amber-200/80 block mb-1">Your Name</label>
                <input
                  type="text"
                  value={newArtForm.artist}
                  onChange={(e) => setNewArtForm({ ...newArtForm, artist: e.target.value })}
                  placeholder={profileData?.displayName || user?.displayName || "Your name"}
                  className="w-full px-3 py-2 rounded-xl bg-[#21091C] border border-[#E29B47]/40 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-amber-200/80 block mb-1">
                Caption / Artwork Title *
              </label>
              <input
                type="text"
                required
                value={newArtForm.subtitle}
                onChange={(e) => setNewArtForm({ ...newArtForm, subtitle: e.target.value })}
                placeholder="What is this artwork?"
                className="w-full px-3 py-2 rounded-xl bg-[#21091C] border border-[#E29B47]/40 text-sm text-white"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-amber-200/80 block mb-1">
                Upload Hexagon Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files && e.target.files[0];
                  readImageFile(file, (result) =>
                    setNewArtForm((prev) => ({ ...prev, imageUrl: result }))
                  );
                }}
                className="w-full text-xs text-amber-200 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#E29B47] file:text-[#21091C] file:font-bold"
              />
              {newArtForm.imageUrl && (
                <div className="mt-3 flex justify-center">
                  <div
                    style={HEXAGON_CLIP_STYLE}
                    className="w-28 h-28 bg-[#E29B47] p-1 shadow-md"
                  >
                    <img
                      src={newArtForm.imageUrl}
                      alt="Preview"
                      style={HEXAGON_CLIP_STYLE}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 items-center">
              <div>
                <label className="text-xs font-bold text-amber-200/80 block mb-1">Bee Expression</label>
                <select
                  value={newArtForm.beeExpression}
                  onChange={(e) => setNewArtForm({ ...newArtForm, beeExpression: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#21091C] border border-[#E29B47]/40 text-sm text-white"
                >
                  <option value="happy">Happy</option>
                  <option value="smile">Smile</option>
                  <option value="uwu">UwU</option>
                  <option value="wavy">Wavy</option>
                </select>
              </div>
              <label className="flex items-center gap-2 pt-5 text-xs font-bold text-amber-100 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newArtForm.isNew}
                  onChange={(e) => setNewArtForm({ ...newArtForm, isNew: e.target.checked })}
                  className="rounded accent-[#E29B47]"
                />
                Show "NEW!" burst badge
              </label>
            </div>

            <div>
              <label className="text-xs font-bold text-amber-200/80 block mb-1">Notes</label>
              <textarea
                rows={2}
                value={newArtForm.description}
                onChange={(e) => setNewArtForm({ ...newArtForm, description: e.target.value })}
                placeholder="Optional details about your process..."
                className="w-full px-3 py-2 rounded-xl bg-[#21091C] border border-[#E29B47]/40 text-sm text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateArtModal(false)}
                className="px-4 py-2 rounded-xl bg-[#21091C] text-amber-200 text-xs font-bold border border-[#E29B47]/30"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#E29B47] hover:bg-amber-400 text-[#21091C] text-xs font-extrabold shadow-lg"
              >
                Post to Front Page
              </button>
            </div>
          </form>
        </div>
      )}
      {/* #endregion */}

      {/* #region CREATE HEXAGON COMMISSION POST MODAL */}
      {showCreateCommModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setShowCreateCommModal(false)}
          />
          <form
            onSubmit={handleCreateCommissionPost}
            className="relative z-10 w-full max-w-lg rounded-2xl bg-[#2C0D26] border-2 border-[#E29B47] p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#E29B47]/30 pb-3">
              <h3 className="text-lg font-black text-[#E29B47]">Post Hexagon Commission</h3>
              <button
                type="button"
                onClick={() => setShowCreateCommModal(false)}
                className="text-amber-200 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-amber-200/80 block mb-1">Status Tag</label>
                <select
                  value={newCommForm.status}
                  onChange={(e) => setNewCommForm({ ...newCommForm, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#21091C] border border-[#E29B47]/40 text-sm text-white"
                >
                  <option value="OPEN">OPEN</option>
                  <option value="PO ONLY">PO ONLY</option>
                  <option value="WAITLIST">WAITLIST</option>
                  <option value="CLOSED">CLOSED</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-amber-200/80 block mb-1">Your Name</label>
                <input
                  type="text"
                  value={newCommForm.artist}
                  onChange={(e) => setNewCommForm({ ...newCommForm, artist: e.target.value })}
                  placeholder={profileData?.displayName || user?.displayName || "Your name"}
                  className="w-full px-3 py-2 rounded-xl bg-[#21091C] border border-[#E29B47]/40 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-amber-200/80 block mb-1">
                Commission Title *
              </label>
              <input
                type="text"
                required
                value={newCommForm.title}
                onChange={(e) => setNewCommForm({ ...newCommForm, title: e.target.value })}
                placeholder="e.g., Character Bust / Half-Body"
                className="w-full px-3 py-2 rounded-xl bg-[#21091C] border border-[#E29B47]/40 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-amber-200/80 block mb-1">Style</label>
                <input
                  type="text"
                  value={newCommForm.style}
                  onChange={(e) => setNewCommForm({ ...newCommForm, style: e.target.value })}
                  placeholder="Style"
                  className="w-full px-3 py-2 rounded-xl bg-[#21091C] border border-[#E29B47]/40 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-amber-200/80 block mb-1">Price</label>
                <input
                  type="text"
                  value={newCommForm.price}
                  onChange={(e) => setNewCommForm({ ...newCommForm, price: e.target.value })}
                  placeholder="Price"
                  className="w-full px-3 py-2 rounded-xl bg-[#21091C] border border-[#E29B47]/40 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-amber-200/80 block mb-1">Slots</label>
                <input
                  type="text"
                  value={newCommForm.slots}
                  onChange={(e) => setNewCommForm({ ...newCommForm, slots: e.target.value })}
                  placeholder="Slots"
                  className="w-full px-3 py-2 rounded-xl bg-[#21091C] border border-[#E29B47]/40 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-amber-200/80 block mb-1">
                Upload Sample Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files && e.target.files[0];
                  readImageFile(file, (result) =>
                    setNewCommForm((prev) => ({ ...prev, imageUrl: result }))
                  );
                }}
                className="w-full text-xs text-amber-200 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#E29B47] file:text-[#21091C] file:font-bold"
              />
              {newCommForm.imageUrl && (
                <div className="mt-3 flex justify-center">
                  <div
                    style={HEXAGON_CLIP_STYLE}
                    className="w-28 h-28 bg-[#E29B47] p-1 shadow-md"
                  >
                    <img
                      src={newCommForm.imageUrl}
                      alt="Commission Preview"
                      style={HEXAGON_CLIP_STYLE}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="text-xs font-bold text-amber-200/80 block mb-1">Terms &amp; Notes</label>
              <textarea
                rows={2}
                value={newCommForm.notes}
                onChange={(e) => setNewCommForm({ ...newCommForm, notes: e.target.value })}
                placeholder="Turnaround, revision policy, or contact instructions..."
                className="w-full px-3 py-2 rounded-xl bg-[#21091C] border border-[#E29B47]/40 text-sm text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateCommModal(false)}
                className="px-4 py-2 rounded-xl bg-[#21091C] text-amber-200 text-xs font-bold border border-[#E29B47]/30"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#E29B47] hover:bg-amber-400 text-[#21091C] text-xs font-extrabold shadow-lg"
              >
                Publish Commission
              </button>
            </div>
          </form>
        </div>
      )}
      {/* #endregion */}

      {/* #region ART POST DETAIL MODAL */}
      {selectedArtPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setSelectedArtPost(null)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-[#2C0D26] border-2 border-[#E29B47] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <WireframeBeeAvatar expression={selectedArtPost.beeExpression} />
                <div>
                  <span className="text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#E29B47] text-[#21091C]">
                    {selectedArtPost.title}
                  </span>
                  <h3 className="text-lg font-extrabold text-[#FFFBEB] mt-1">
                    {selectedArtPost.subtitle}
                  </h3>
                  <p className="text-xs text-amber-200/80">by {selectedArtPost.artist}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArtPost(null)}
                className="text-amber-200 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="flex justify-center py-2">
              <div
                style={HEXAGON_CLIP_STYLE}
                className="w-48 h-48 bg-[#E29B47] p-1 shadow-xl"
              >
                <img
                  src={selectedArtPost.imageUrl || EMPTY_ART_CANVAS}
                  alt={selectedArtPost.subtitle}
                  style={HEXAGON_CLIP_STYLE}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {selectedArtPost.description && (
              <p className="text-sm text-amber-100/90 leading-relaxed bg-[#21091C]/70 p-4 rounded-xl border border-[#E29B47]/25">
                {selectedArtPost.description}
              </p>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-[#E29B47]/25 text-sm font-bold">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={(e) => {
                    toggleArtPostLike(selectedArtPost.id, e);
                    setSelectedArtPost((prev) =>
                      prev
                        ? {
                            ...prev,
                            liked: !prev.liked,
                            likes: prev.liked ? prev.likes - 1 : prev.likes + 1,
                          }
                        : null
                    );
                  }}
                  className="hover:text-[#E29B47]"
                >
                  ♥ {selectedArtPost.likes}
                </button>
                <span>💬 {selectedArtPost.comments}</span>
                <span>✓ {selectedArtPost.saves}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArtPost(null)}
                className="px-4 py-1.5 rounded-lg bg-[#E29B47] text-[#21091C] text-xs font-extrabold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      {/* #endregion */}

      {/* #region COMMISSION DETAIL MODAL */}
      {selectedCommission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setSelectedCommission(null)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-[#2C0D26] border-2 border-[#E29B47] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  className={`inline-block px-3 py-0.5 text-xs font-black uppercase tracking-wider border ${getCommissionStatusStyle(
                    selectedCommission.status
                  )}`}
                >
                  {selectedCommission.status}
                </span>
                <h3 className="text-xl font-black text-[#FFFBEB] mt-2">
                  {selectedCommission.title}
                </h3>
                <p className="text-xs text-[#E29B47] font-bold">
                  Artist: @{selectedCommission.artist}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCommission(null)}
                className="text-amber-200 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="flex justify-center py-1">
              <div
                style={HEXAGON_CLIP_STYLE}
                className="w-40 h-40 bg-[#E29B47] p-1 shadow-lg"
              >
                <img
                  src={selectedCommission.imageUrl || EMPTY_ART_CANVAS}
                  alt={selectedCommission.title}
                  style={HEXAGON_CLIP_STYLE}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-[#21091C]/80 p-4 rounded-xl border border-[#E29B47]/30">
              <div>
                <span className="text-amber-200/60 block">Style</span>
                <span className="font-bold text-[#FFFBEB]">{selectedCommission.style || "—"}</span>
              </div>
              <div>
                <span className="text-amber-200/60 block">Rate</span>
                <span className="font-bold text-[#E29B47]">{selectedCommission.price || "—"}</span>
              </div>
              <div>
                <span className="text-amber-200/60 block">Turnaround</span>
                <span className="font-bold text-[#FFFBEB]">{selectedCommission.turnaround || "—"}</span>
              </div>
              <div>
                <span className="text-amber-200/60 block">Availability</span>
                <span className="font-bold text-[#FFFBEB]">{selectedCommission.slots || "—"}</span>
              </div>
            </div>

            {selectedCommission.notes && (
              <p className="text-sm text-amber-100/90 leading-relaxed">
                {selectedCommission.notes}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedCommission(null);
                  setActiveTab("messages");
                }}
                className="px-4 py-2 rounded-xl bg-[#E29B47] hover:bg-amber-400 text-[#21091C] text-xs font-extrabold"
              >
                Message Artist
              </button>
            </div>
          </div>
        </div>
      )}
      {/* #endregion */}

      {/* #region AUTH MODAL */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setShowAuthModal(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-[#2C0D26] border-2 border-[#E29B47] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E29B47]/30 pb-3">
              <h3 className="text-lg font-black text-[#E29B47]">
                {authMode === "signup" ? "Create HoneyCommz Account" : "Sign In to HoneyCommz"}
              </h3>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="text-amber-200 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="w-full py-2.5 px-4 rounded-xl bg-[#FFFBEB] hover:bg-amber-100 text-[#21091C] font-extrabold text-xs sm:text-sm shadow transition-colors"
            >
              Continue with Google
            </button>

            <form onSubmit={handleEmailAuthSubmit} className="space-y-3 pt-1">
              <div>
                <label className="text-xs font-bold text-amber-200/80 block mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={authEmailInput}
                  onChange={(e) => setAuthEmailInput(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#21091C] border border-[#E29B47]/40 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-amber-200/80 block mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={authPasswordInput}
                  onChange={(e) => setAuthPasswordInput(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#21091C] border border-[#E29B47]/40 text-sm text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#E29B47] hover:bg-amber-400 text-[#21091C] font-extrabold text-xs sm:text-sm shadow"
              >
                {authMode === "signup" ? "Sign Up with Email" : "Sign In with Email"}
              </button>
            </form>

            <div className="text-center text-xs text-amber-200/80 pt-1">
              {authMode === "signup" ? (
                <button
                  type="button"
                  onClick={() => setAuthMode("signin")}
                  className="text-[#E29B47] font-bold hover:underline"
                >
                  Already have an account? Sign In
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setAuthMode("signup")}
                  className="text-[#E29B47] font-bold hover:underline"
                >
                  Need an account? Sign Up
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      {/* #endregion */}

      {/* #region CHECKIE AUDIT MODAL */}
      {selectedCheckie && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setSelectedCheckie(null)}
          />
          <div className="relative z-10 w-full max-w-2xl rounded-2xl bg-[#2C0D26] border-2 border-[#E29B47] p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 border-b border-[#E29B47]/30 pb-3">
              <div>
                <span className={`inline-block text-[10px] font-semibold px-2.5 py-0.5 rounded-full border mb-1 ${getBadgeStyle(selectedCheckie.type)}`}>
                  {selectedCheckie.type}
                </span>
                <h3 className="text-xl font-black text-white">{selectedCheckie.title}</h3>
                <p className="text-xs text-amber-200/75">
                  by {selectedCheckie.author || selectedCheckie.authorName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCheckie(null)}
                className="text-amber-200 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className="border-2 border-dashed border-[#E29B47]/45 rounded-xl p-4 text-center bg-[#21091C]/60"
            >
              {uploadedImage ? (
                <img
                  src={uploadedImage}
                  alt="Artwork audit preview"
                  className="max-h-56 mx-auto rounded-lg object-contain"
                />
              ) : (
                <p className="text-xs text-amber-200/80">
                  Drag and drop an image here to audit against your checklist
                </p>
              )}
            </div>

            <div className="space-y-2">
              {(selectedCheckie.tasks || []).map((task) => (
                <label
                  key={task.id}
                  onClick={() => setActiveTaskRef(task.id)}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                    activeTaskRef === task.id
                      ? "bg-[#3A1233] border-[#E29B47]"
                      : "bg-[#21091C]/70 border-[#E29B47]/20"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(task.done)}
                    onChange={() => toggleTask(selectedCheckie.id, task.id)}
                    className="w-4 h-4 accent-[#E29B47]"
                  />
                  <span className={`text-sm ${task.done ? "line-through text-amber-200/50" : "text-white"}`}>
                    {task.text}
                  </span>
                </label>
              ))}
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={handleSaveProgress}
                className="px-4 py-2 rounded-xl bg-[#21091C] text-amber-200 text-xs font-bold border border-[#E29B47]/40"
              >
                Save Progress
              </button>
              <button
                type="button"
                onClick={handleSaveAndComplete}
                className="px-4 py-2 rounded-xl bg-[#E29B47] hover:bg-amber-400 text-[#21091C] text-xs font-extrabold"
              >
                Complete Checkie
              </button>
            </div>
          </div>
        </div>
      )}
      {/* #endregion */}

      {/* #region DONE MODAL */}
      {showDoneModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setShowDoneModal(false)}
          />
          <div className="relative z-10 w-full max-w-sm rounded-2xl bg-[#2C0D26] border-2 border-[#E29B47] p-6 text-center shadow-2xl space-y-4">
            <h3 className="text-xl font-black text-[#E29B47]">Checklist Complete</h3>
            <p className="text-xs text-amber-100/85">
              Your progress has been saved.
            </p>
            <button
              type="button"
              onClick={() => {
                handleCompleteCheckie();
                setShowDoneModal(false);
              }}
              className="px-5 py-2 rounded-xl bg-[#E29B47] text-[#21091C] text-xs font-extrabold"
            >
              Done
            </button>
          </div>
        </div>
      )}
      {/* #endregion */}

      {/* #region DRAFTS MODAL */}
      {showDraftsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setShowDraftsModal(false)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-[#2C0D26] border-2 border-[#E29B47] p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E29B47]/30 pb-3">
              <h3 className="text-lg font-black text-[#E29B47]">Draft Box</h3>
              <button
                type="button"
                onClick={() => setShowDraftsModal(false)}
                className="text-amber-200 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>
            {userCheckiesCollection.filter(isDraftItem).length === 0 ? (
              <p className="text-xs text-amber-200/75 py-4 text-center">No drafts saved.</p>
            ) : (
              <div className="space-y-3">
                {userCheckiesCollection.filter(isDraftItem).map((draft) => (
                  <div
                    key={draft.id}
                    className="p-3.5 rounded-xl bg-[#21091C] border border-[#E29B47]/30 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-bold text-white">{draft.title || "Untitled Draft"}</p>
                      <p className="text-[11px] text-amber-200/70">{draft.type}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handlePublishDraft(draft.id)}
                        className="px-3 py-1 rounded-lg bg-[#E29B47] text-[#21091C] text-xs font-extrabold"
                      >
                        Publish
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      {/* #endregion */}
    </div>
  );
}

