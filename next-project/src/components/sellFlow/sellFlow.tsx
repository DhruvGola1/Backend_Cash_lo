"use client";

import api from "@/lib/api";
import { BaseUrl } from "@/lib/url";
import React, {
  createContext,
  useContext,
  useReducer,
  useRef,
  useEffect,
  useState,
} from "react";

// ============================================================
// 1. DATA — edit your brands, models, prices here
// ============================================================

const BRANDS = [
  "Apple",
  "Samsung",
  "OnePlus",
  "Xiaomi",
  "Vivo",
  "Oppo",
] as const;
type Brand = (typeof BRANDS)[number];
type DeviceType = "Phone" | "Tablet";

const PHONE_MODELS: Record<Brand, string[]> = {
  Apple: [
    "iPhone 15 Pro Max",
    "iPhone 15 Pro",
    "iPhone 15",
    "iPhone 14 Pro Max",
    "iPhone 14 Pro",
    "iPhone 14",
    "iPhone 13",
    "iPhone 12",
    "iPhone 11",
  ],
  Samsung: [
    "Galaxy S24 Ultra",
    "Galaxy S24",
    "Galaxy S23 Ultra",
    "Galaxy S23",
    "Galaxy S22",
    "Galaxy A54",
    "Galaxy A34",
    "Galaxy M34",
  ],
  OnePlus: [
    "OnePlus 12",
    "OnePlus 11",
    "OnePlus 10 Pro",
    "OnePlus 9 Pro",
    "OnePlus Nord 3",
    "OnePlus Nord CE 3",
  ],
  Xiaomi: [
    "Xiaomi 14",
    "Xiaomi 13 Pro",
    "Xiaomi 12",
    "Redmi Note 13 Pro",
    "Redmi Note 12 Pro",
    "POCO X6",
  ],
  Vivo: ["Vivo X100", "Vivo V30 Pro", "Vivo V29", "Vivo T2 Pro", "Vivo Y100"],
  Oppo: [
    "Oppo Find X6 Pro",
    "Oppo Reno 11 Pro",
    "Oppo Reno 10 Pro",
    "Oppo F25 Pro",
    "Oppo A79",
  ],
};

const TABLET_MODELS: Record<Brand, string[]> = {
  Apple: [
    'iPad Pro 12.9" (2024)',
    'iPad Pro 11" (2024)',
    "iPad Air (2024)",
    "iPad 10th Gen",
    "iPad Mini 6",
  ],
  Samsung: [
    "Galaxy Tab S9 Ultra",
    "Galaxy Tab S9+",
    "Galaxy Tab S9",
    "Galaxy Tab A9+",
    "Galaxy Tab A9",
  ],
  OnePlus: ["OnePlus Pad", "OnePlus Pad Go"],
  Xiaomi: ["Xiaomi Pad 6", "Xiaomi Pad 5", "Redmi Pad SE"],
  Vivo: ["Vivo Pad 2"],
  Oppo: ["Oppo Pad 2", "Oppo Pad Air"],
};

const MODEL_STORAGE_MAP: Record<string, string[]> = {
  "iPhone 15 Pro Max": ["256GB", "512GB", "1TB"],
  "iPhone 15 Pro": ["128GB", "256GB", "512GB"],
  "iPhone 14": ["128GB", "256GB"],
  "iPhone 11": ["64GB", "128GB"],
  "Galaxy S24 Ultra": ["256GB", "512GB", "1TB"],
  "Galaxy S23": ["128GB", "256GB"],
  "Galaxy A34": ["128GB"],
  "OnePlus 12": ["256GB", "512GB"],
  "OnePlus Nord CE 3": ["128GB"],
  "Redmi Note 13 Pro": ["128GB", "256GB"],
  "POCO X6": ["128GB"],
  'iPad Pro 12.9" (2024)': ["256GB", "512GB", "1TB", "2TB"],
  'iPad Pro 11" (2024)': ["128GB", "256GB", "512GB", "1TB"],
  "iPad Air (2024)": ["64GB", "256GB"],
  "Galaxy Tab S9 Ultra": ["256GB", "512GB"],
  "Galaxy Tab S9": ["128GB", "256GB"],
  "OnePlus Pad": ["128GB"],
  "Xiaomi Pad 6": ["128GB", "256GB"],
};

const PICKUP_TIME_SLOTS = [
  "10 AM - 12 PM",
  "12 PM - 2 PM",
  "2 PM - 4 PM",
  "4 PM - 6 PM",
  "6 PM - 8 PM",
];

const PRICE_CONFIG: Record<
  Brand,
  { base: number; models?: Record<string, { min: number; max: number }> }
> = {
  Apple: {
    base: 30000,
    models: {
      "iPhone 15 Pro Max": { min: 45000, max: 52000 },
      "iPhone 15 Pro": { min: 38000, max: 45000 },
      "iPhone 11": { min: 12000, max: 16000 },
    },
  },
  Samsung: {
    base: 20000,
    models: {
      "Galaxy S24 Ultra": { min: 35000, max: 42000 },
      "Galaxy A34": { min: 8000, max: 11000 },
    },
  },
  OnePlus: { base: 18000 },
  Xiaomi: { base: 15000 },
  Vivo: { base: 15000 },
  Oppo: { base: 15000 },
};

// ============================================================
// 2. TYPES
// ============================================================

type ConditionKey = "screen" | "working" | "body";
type ConditionVal = "yes" | "no" | null;

interface SellState {
  step: number;
  showAddressForm: boolean;
  showSuccess: boolean;
  deviceType: DeviceType | "";
  brand: Brand | "";
  model: string;
  storage: string;
  condition: Record<ConditionKey, ConditionVal>;
  phoneNumber: string;
  priceMin: number;
  priceMax: number;
  leadSaved: boolean;
  address: {
    fullName: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    pinCode: string;
    pickupTime: string;
  };
  categCd: string;
  brandCode: string;
  modelcd: string;
  basePrice: number;
  otpSent: boolean;
  otpVerified: boolean;
}

type Action =
  | { type: "SET_DEVICE_TYPE"; payload: DeviceType }
  | { type: "SET_BRAND"; payload: Brand }
  | { type: "SET_MODEL"; payload: string }
  | { type: "SET_STORAGE"; payload: string }
  | { type: "SET_CONDITION"; key: ConditionKey; value: "yes" | "no" }
  | { type: "SET_PHONE"; payload: string }
  | {
      type: "SET_ADDRESS_FIELD";
      key: keyof SellState["address"];
      value: string;
    }
  | { type: "SET_BASE_PRICE"; payload: number }
  | { type: "SET_CATEG_CD"; payload: string }
  | { type: "SET_BRAND_CODE"; payload: string }
  | { type: "SET_MODEL_CODE"; payload: string }
  | { type: "CALC_PRICE" }
  | { type: "GO_STEP"; payload: number }
  | { type: "SHOW_ADDRESS_FORM" }
  | { type: "SHOW_SUCCESS" }
  | { type: "MARK_LEAD_SAVED" }
  | { type: "RESET" }
  | { type: "SET_OTP_SENT" }
  | { type: "SET_OTP_VERIFIED" };

// ============================================================
// 3. INITIAL STATE
// ============================================================

const INITIAL_STATE: SellState = {
  step: 1,
  showAddressForm: false,
  showSuccess: false,
  deviceType: "",
  brand: "",
  model: "",
  storage: "",
  condition: { screen: null, working: null, body: null },
  phoneNumber: "",
  priceMin: 0,
  priceMax: 0,
  leadSaved: false,
  address: {
    fullName: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    pinCode: "",
    pickupTime: "",
  },
  categCd: "",
  brandCode: "",
  modelcd: "",
  basePrice: 0,
  otpSent: false,
  otpVerified: false,
};

// ============================================================
// 4. REDUCER — all business logic lives here
// ============================================================

function sellReducer(state: SellState, action: Action): SellState {
  switch (action.type) {
    case "SET_DEVICE_TYPE":
      return {
        ...state,
        deviceType: action.payload,
        categCd: "",
        brand: "",
        model: "",
        storage: "",
        step: 2,
        showAddressForm: false,
      };
    case "SET_BRAND":
      return {
        ...state,
        brand: action.payload,
        brandCode: "",
        model: "",
        storage: "",
        step: 3,
        showAddressForm: false,
      };
    case "SET_CATEG_CD":
      return { ...state, categCd: action.payload };
    case "SET_MODEL":
      return {
        ...state,
        model: action.payload,
        storage: "",
        step: 4,
        showAddressForm: false,
      };
    case "SET_OTP_SENT":
      return { ...state, otpSent: true };
    case "SET_OTP_VERIFIED":
      return { ...state, otpVerified: true };
    case "SET_MODEL_CODE":
      return { ...state, modelcd: action.payload };
    case "SET_BRAND_CODE":
      return { ...state, brandCode: action.payload };
    case "SET_STORAGE":
      return {
        ...state,
        storage: action.payload,
        step: 5,
        showAddressForm: false,
      };
    case "SET_CONDITION":
      return {
        ...state,
        condition: { ...state.condition, [action.key]: action.value },
      };
    case "SET_PHONE":
      return { ...state, phoneNumber: action.payload };
    case "SET_BASE_PRICE":
      return { ...state, basePrice: action.payload };
    case "SET_ADDRESS_FIELD":
      return {
        ...state,
        address: { ...state.address, [action.key]: action.value },
      };

    // case "CALC_PRICE": {
    //   const brand = state.brand as Brand;
    //   const brandData = PRICE_CONFIG[brand];
    //   let min: number, max: number;
    //   if (brandData?.models?.[state.model]) {
    //     min = brandData.models[state.model].min;
    //     max = brandData.models[state.model].max;
    //   } else {
    //     min = (brandData?.base ?? 15000) - 3000;
    //     max = (brandData?.base ?? 15000) + 3000;
    //   }
    //   if (state.storage === "256GB") {
    //     min += 2000;
    //     max += 2000;
    //   }
    //   if (state.storage === "512GB") {
    //     min += 4000;
    //     max += 4000;
    //   }
    //   if (state.storage === "1TB") {
    //     min += 7000;
    //     max += 7000;
    //   }
    //   if (state.condition.screen === "no") {
    //     min -= 2000;
    //     max -= 2000;
    //   }
    //   if (state.condition.working === "no") {
    //     min -= 3000;
    //     max -= 3000;
    //   }
    //   if (state.condition.body === "no") {
    //     min -= 1000;
    //     max -= 1000;
    //   }
    //   min = Math.max(min, 3000);
    //   max = Math.max(max, min + 2000);
    //   return {
    //     ...state,
    //     priceMin: min,
    //     priceMax: max,
    //     step: 6,
    //     showAddressForm: false,
    //   };
    // }
    // case "CALC_PRICE": {
    //   let price = state.basePrice;

    //   if (state.condition.screen === "no") price = price * 0.8;
    //   if (state.condition.working === "no") price = price * 0.75;
    //   if (state.condition.body === "no") price = price * 0.8;

    //   price = Math.max(price, 3000);

    //   const rawMin = Math.round(price * 0.95);
    //   const rawMax = Math.round(price * 1.05);

    //   const max = Math.min(rawMax, state.basePrice); // basePrice se upar nahi jayega
    //   const min = Math.min(rawMin, max); // min kabhi max se bada nahi hoga

    //   return {
    //     ...state,
    //     priceMin: min,
    //     priceMax: max,
    //     step: 6,
    //     showAddressForm: false,
    //   };
    // }
    case "CALC_PRICE": {
      let price = state.basePrice;

      const allConditionsGood =
        state.condition.screen === "yes" &&
        state.condition.working === "yes" &&
        state.condition.body === "yes";

      if (allConditionsGood) {
        // Sab theek hai — phir bhi 35-40% deduct (random between 35-40%)
        const deductPct = 0.35 + Math.random() * 0.05; // 0.35 to 0.40
        price = price * (1 - deductPct);
      } else {
        // Condition kharab hai — existing deductions
        if (state.condition.screen === "no") price = price * 0.8;
        if (state.condition.working === "no") price = price * 0.75;
        if (state.condition.body === "no") price = price * 0.8;
      }

      price = Math.max(price, 3000);

      const rawMin = Math.round(price * 0.95);
      const rawMax = Math.round(price * 1.05);

      const max = Math.min(rawMax, state.basePrice);
      const min = Math.min(rawMin, max);

      return {
        ...state,
        priceMin: min,
        priceMax: max,
        step: 6,
        showAddressForm: false,
      };
    }
    case "GO_STEP":
      return { ...state, step: action.payload, showAddressForm: false };
    case "SHOW_ADDRESS_FORM":
      return { ...state, showAddressForm: true };
    case "SHOW_SUCCESS":
      return { ...state, showSuccess: true };
    case "MARK_LEAD_SAVED":
      return { ...state, leadSaved: true };
    case "RESET":
      return INITIAL_STATE;
    default:
      return state;
  }
}

// ============================================================
// 5. CONTEXT
// ============================================================

const SellContext = createContext<{
  state: SellState;
  dispatch: React.Dispatch<Action>;
} | null>(null);

function useSell() {
  const ctx = useContext(SellContext);
  if (!ctx) throw new Error("useSell must be used inside SellFlow");
  return ctx;
}

// ============================================================
// 6. INLINE SVG ICONS (matching original FA icon style)
// ============================================================

const IcoMobile = ({ className = "text-5xl" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    className={`inline-block ${className === "text-5xl" ? "w-12 h-12" : className === "text-4xl" ? "w-10 h-10" : "w-6 h-6"}`}
  >
    <rect x="5" y="2" width="14" height="20" rx="2" />
    <circle cx="12" cy="18" r="1" fill="currentColor" stroke="none" />
  </svg>
);

const IcoTablet = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    className="w-12 h-12"
  >
    <rect x="3" y="2" width="18" height="20" rx="2" />
    <circle cx="12" cy="18" r="1" fill="currentColor" stroke="none" />
  </svg>
);

const IcoApple = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98l-.09.06c-.22.15-2.19 1.28-2.17 3.81.03 3.02 2.65 4.03 2.68 4.04l-.06.27zM13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
  </svg>
);

const IcoHdd = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    className="w-8 h-8"
  >
    <ellipse cx="12" cy="5" rx="9" ry="3" />
    <path d="M3 5v14c0 1.657 4.03 3 9 3s9-1.343 9-3V5" />
    <path d="M3 12c0 1.657 4.03 3 9 3s9-1.343 9-3" />
  </svg>
);

const IcoCheckCircle = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    className={className}
  >
    <circle cx="12" cy="12" r="10" />
    <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IcoTimesCircle = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    className={className}
  >
    <circle cx="12" cy="12" r="10" />
    <path d="M15 9l-6 6M9 9l6 6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IcoArrowLeft = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    className="inline w-4 h-4 mr-1"
  >
    <path
      d="M19 12H5M5 12l7-7M5 12l7 7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const IcoChevronRight = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    className="inline w-4 h-4"
  >
    <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IcoCheck = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.5}
    className="inline w-4 h-4 mr-1"
  >
    <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IcoShield = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    className="inline w-4 h-4 mr-1"
  >
    <path
      d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
      strokeLinejoin="round"
    />
  </svg>
);

const IcoInfo = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    className="inline w-4 h-4 mr-1"
  >
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4M12 8h.01" strokeLinecap="round" />
  </svg>
);

const IcoSpinner = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    className="inline w-4 h-4 mr-2 animate-spin"
  >
    <circle cx="12" cy="12" r="10" strokeOpacity={0.25} />
    <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
  </svg>
);

// ============================================================
// 7. SHARED UI PRIMITIVES (original styling)
// ============================================================

const StepCard = ({ children }: { children: React.ReactNode }) => (
  <div className="step-card bg-white rounded-2xl shadow-lg p-6 sm:p-8">
    {children}
  </div>
);

const BackBtn = ({ to }: { to: number }) => {
  const { dispatch } = useSell();
  return (
    <button
      onClick={() => dispatch({ type: "GO_STEP", payload: to })}
      className="text-gray-600 hover:text-gray-800 font-medium"
    >
      <IcoArrowLeft />
      Back
    </button>
  );
};

const inputCls =
  "w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none";

// ============================================================
// 8. PROGRESS BAR (original)
// ============================================================

function ProgressBar() {
  const { state } = useSell();
  const total = 7;
  const progress = (state.step / total) * 100;
  return (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-gray-600">
          Step {state.step} of {total}
        </span>
        <span className="text-sm font-medium text-emerald-600">
          {Math.round(progress)}% Complete
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-emerald-600 h-2 rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

// ============================================================
// 9. STEP SCREENS (original design)
// ============================================================

interface Category {
  _id: string;
  categCd: string;
  category: string;
}

interface BrandData {
  _id: string;
  code: string;
  brand: string;
}

// Step 1 — Device Type
function StepDeviceType() {
  const { dispatch } = useSell();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetchCategory();
  }, []);
  const fetchCategory = async () => {
    try {
      const response = await api.get(`${BaseUrl}/public/categories`);
      setCategories(response.data.data);
    } catch (error) {
      console.log(error);
    }
  };
  const handleSelect = (cat: Category) => {
    // ✅ Dispatch category name as deviceType, and also pass categCd for brand API
    dispatch({ type: "SET_DEVICE_TYPE", payload: cat.category as DeviceType });
    // categCd (e.g. "CAT001") is now stored in state for use in StepBrand
    dispatch({ type: "SET_CATEG_CD", payload: cat.categCd });
  };

  return (
    <StepCard>
      <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
        What would you like to sell?
      </h2>
      <p className="text-gray-600 mb-6">Choose the type of device</p>

      <div className="grid grid-cols-2 gap-4">
        {categories.map((cat) => (
          <div
            key={cat._id}
            onClick={() => {
              handleSelect(cat);
            }}
            className="brand-card bg-white border-2 border-gray-200 rounded-xl p-8 text-center cursor-pointer hover:border-emerald-500 hover:shadow-lg transition-all"
          >
            <div className="flex justify-center mb-4 text-gray-700">
              {/* ✅ Compare against category string, not the object */}
              {cat.category === "Phone" ? <IcoMobile /> : <IcoTablet />}
            </div>
            <p className="font-semibold text-gray-900 text-lg">
              {cat.category}
            </p>
          </div>
        ))}
      </div>
    </StepCard>
  );
}

// Step 2 — Brand
function StepBrand() {
  const { state, dispatch } = useSell();
  const [showBrand, setShowBrand] = useState([]);
  useEffect(() => {
    if (state.categCd) {
      getAllBrand(state.categCd); // 👈 categCd state se aayega
    }
  }, [state.categCd]);

  const getAllBrand = async (code: string) => {
    try {
      const response = await api.get(`${BaseUrl}/public/getBrands/${code}`);
      setShowBrand(response.data ?? []); // ✅ direct array aa raha hai, .data nahi
    } catch (error) {
      console.log(error);
      setShowBrand([]);
    }
  };

  return (
    <StepCard>
      <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
        Select Your {state.deviceType} Brand
      </h2>
      <p className="text-gray-600 mb-6">
        Choose the brand of your {state.deviceType.toLowerCase()}
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {showBrand.map((b: any) => (
          <div
            key={b._id} // ✅ b._id
            onClick={() => {
              dispatch({ type: "SET_BRAND", payload: b.brand as Brand });
              dispatch({ type: "SET_BRAND_CODE", payload: b.code }); // 👈 add
            }}
            className="brand-card bg-white border-2 border-gray-200 rounded-xl p-6 text-center cursor-pointer hover:border-emerald-500 hover:shadow-lg transition-all"
          >
            <div className="flex justify-center mb-3 text-gray-700">
              {b.brand === "Apple" ? ( // ✅ b.brand
                <IcoApple />
              ) : (
                <IcoMobile className="w-10 h-10" />
              )}
            </div>
            <p className="font-semibold text-gray-900">{b.brand}</p>{" "}
            {/* ✅ b.brand */}
          </div>
        ))}
      </div>
      <button
        onClick={() => dispatch({ type: "GO_STEP", payload: 1 })}
        className="mt-6 text-gray-600 hover:text-gray-800 font-medium"
      >
        <IcoArrowLeft />
        Back
      </button>
    </StepCard>
  );
}

interface ModelData {
  _id: string;
  model: string;
  code: string;
  modelcd: string;
  brandCd: string;
}

// Step 3 — Model
function StepModel() {
  const { state, dispatch } = useSell();
  const [models, setModels] = useState<ModelData[]>([]);

  useEffect(() => {
    if (state.brandCode) {
      getAllModels(state.brandCode);
    }
  }, [state.brandCode]);

  const getAllModels = async (code: string) => {
    try {
      const response = await api.get(`${BaseUrl}/public/getModels/${code}`);
      setModels(response.data ?? []); // adjust .data.data if needed
    } catch (error) {
      console.log(error);
      setModels([]);
    }
  };

  // const brand = state.brand as Brand;
  // const models =
  //   state.deviceType === "Tablet"
  //     ? (TABLET_MODELS[brand] ?? [])
  //     : (PHONE_MODELS[brand] ?? []);

  // return (
  //   <StepCard>
  //     <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
  //       Select Your Device Model
  //     </h2>
  //     <p className="text-gray-600 mb-6">
  //       Choose your{" "}
  //       <span className="font-semibold text-emerald-600">{state.brand}</span>{" "}
  //       model
  //     </p>
  //     <div className="space-y-3">
  //       {models.map((m) => (
  //         <div
  //           key={m}
  //           onClick={() => dispatch({ type: "SET_MODEL", payload: m })}
  //           className="brand-card bg-white border-2 border-gray-200 rounded-xl p-4 flex items-center justify-between cursor-pointer hover:border-emerald-500 transition-all"
  //         >
  //           <div className="flex items-center">
  //             <span className="text-gray-600 mr-4">
  //               <IcoMobile className="w-6 h-6" />
  //             </span>
  //             <span className="font-medium text-gray-900">{m}</span>
  //           </div>
  //           <span className="text-gray-400">
  //             <IcoChevronRight />
  //           </span>
  //         </div>
  //       ))}
  //     </div>
  //     <button
  //       onClick={() => dispatch({ type: "GO_STEP", payload: 2 })}
  //       className="mt-6 text-gray-600 hover:text-gray-800 font-medium"
  //     >
  //       <IcoArrowLeft />
  //       Back
  //     </button>
  //   </StepCard>
  // );

  return (
    <StepCard>
      <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
        Select Your Device Model
      </h2>
      <p className="text-gray-600 mb-6">
        Choose your{" "}
        <span className="font-semibold text-emerald-600">{state.brand}</span>{" "}
        model
      </p>
      <div className="space-y-3">
        {models.map((m) => (
          <div
            key={m._id}
            onClick={() => {
              dispatch({ type: "SET_MODEL", payload: m.model });
              dispatch({ type: "SET_MODEL_CODE", payload: m.modelcd });
            }}
            className="brand-card bg-white border-2 border-gray-200 rounded-xl p-4 flex items-center justify-between cursor-pointer hover:border-emerald-500 transition-all"
          >
            <div className="flex items-center">
              <span className="text-gray-600 mr-4">
                <IcoMobile className="w-6 h-6" />
              </span>
              <span className="font-medium text-gray-900">{m.model}</span>
            </div>
            <span className="text-gray-400">
              <IcoChevronRight />
            </span>
          </div>
        ))}
      </div>
      <button
        onClick={() => dispatch({ type: "GO_STEP", payload: 2 })}
        className="mt-6 text-gray-600 hover:text-gray-800 font-medium"
      >
        <IcoArrowLeft />
        Back
      </button>
    </StepCard>
  );
}

// Step 4 — Storage
function StepStorage() {
  const { state, dispatch } = useSell();
  const [storages, setStorages] = useState<
    { storage: string; price: string }[]
  >([]);
  // const storages = MODEL_STORAGE_MAP[state.model] ?? ["128GB"];

  useEffect(() => {
    if (state.modelcd) {
      fetchStorageData(state.modelcd);
    }
  }, [state.modelcd]); // ✅ runs when modelcd is set

  const fetchStorageData = async (code: string) => {
    try {
      const res = await api.get(`${BaseUrl}/public/getStorage/${code}`);
      const storageList = res?.data?.[0]?.storages || [];
      setStorages(storageList);
    } catch (error) {
      console.log(error);
      setStorages([]);
    }
  };

  return (
    <StepCard>
      <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
        Select Storage Capacity
      </h2>
      <p className="text-gray-600 mb-6">
        Choose your device&apos;s storage size
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {storages.map((s) => (
          <div
            key={s.storage}
            onClick={() => {
              dispatch({ type: "SET_STORAGE", payload: s.storage });
              dispatch({ type: "SET_BASE_PRICE", payload: Number(s.price) });
            }}
            className="brand-card bg-white border-2 border-gray-200 rounded-xl p-6 text-center cursor-pointer hover:border-emerald-500 hover:shadow-lg transition-all"
          >
            <div className="flex justify-center mb-2 text-gray-700">
              <IcoHdd />
            </div>
            <p className="font-semibold text-gray-900">{s.storage}</p>
            {/* <p className="text-emerald-600 text-sm font-medium">
              ₹{s.price}
            </p>{" "} */}
            {/* ✅ show price */}
          </div>
        ))}
      </div>
      <button
        onClick={() => dispatch({ type: "GO_STEP", payload: 3 })}
        className="mt-6 text-gray-600 hover:text-gray-800 font-medium"
      >
        <IcoArrowLeft />
        Back
      </button>
    </StepCard>
  );
}

// Step 5 — Condition
function StepCondition() {
  const { state, dispatch } = useSell();

  const questions: { key: ConditionKey; label: string }[] = [
    { key: "screen", label: "Is the screen in perfect condition (no cracks)?" },
    {
      key: "working",
      label: "Does everything work perfectly (camera, charging, buttons)?",
    },
    {
      key: "body",
      label: "Is the body in good condition (minimal scratches)?",
    },
  ];

  const allDone = Object.values(state.condition).every((v) => v !== null);

  const isSelected = (key: ConditionKey, val: "yes" | "no") =>
    state.condition[key] === val;

  return (
    <StepCard>
      <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
        Device Condition Check
      </h2>
      <p className="text-gray-600 mb-6">
        Answer a few questions about your device&apos;s condition
      </p>

      <div className="space-y-4">
        {questions.map(({ key, label }) => (
          <div key={key} className="bg-gray-50 rounded-xl p-4">
            <p className="font-semibold text-gray-900 mb-3">{label}</p>
            <div className="flex gap-3">
              {(["yes", "no"] as const).map((val) => (
                <div
                  key={val}
                  onClick={() =>
                    dispatch({ type: "SET_CONDITION", key, value: val })
                  }
                  className={`condition-card flex-1 bg-white border-2 rounded-lg p-4 text-center cursor-pointer transition-all ${
                    isSelected(key, val)
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-gray-200"
                  }`}
                >
                  <div className="flex justify-center mb-2">
                    {val === "yes" ? (
                      <span className="text-emerald-600">
                        <IcoCheckCircle className="w-7 h-7" />
                      </span>
                    ) : (
                      <span className="text-red-500">
                        <IcoTimesCircle className="w-7 h-7" />
                      </span>
                    )}
                  </div>
                  <p className="font-medium">{val === "yes" ? "Yes" : "No"}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between mt-6">
        <button
          onClick={() => dispatch({ type: "GO_STEP", payload: 4 })}
          className="text-gray-600 hover:text-gray-800 font-medium"
        >
          <IcoArrowLeft />
          Back
        </button>
        <button
          onClick={() => dispatch({ type: "CALC_PRICE" })}
          disabled={!allDone}
          className={`bg-emerald-600 text-white font-semibold px-6 py-3 rounded-lg transition-all ${
            allDone
              ? "hover:bg-emerald-700 transform hover:scale-105"
              : "opacity-50 cursor-not-allowed"
          }`}
        >
          Continue
        </button>
      </div>
    </StepCard>
  );
}

// Step 6 — Price
function StepPrice() {
  const { state, dispatch } = useSell();

  // const deductions = [];
  // if (state.condition.screen === "no")
  //   deductions.push({ label: "Screen damage", pct: "20%" });
  // if (state.condition.working === "no")
  //   deductions.push({ label: "Functional issues", pct: "25%" });
  // if (state.condition.body === "no")
  //   deductions.push({ label: "Body damage", pct: "20%" });

  const allGood =
    state.condition.screen === "yes" &&
    state.condition.working === "yes" &&
    state.condition.body === "yes";

  const deductions = [];

  if (allGood) {
    // Teeno theek hain — standard market deduction dikhao
    deductions.push({ label: "Standard market depreciation", pct: "35–40%" });
  } else {
    if (state.condition.screen === "no")
      deductions.push({ label: "Screen damage", pct: "20%" });
    if (state.condition.working === "no")
      deductions.push({ label: "Functional issues", pct: "25%" });
    if (state.condition.body === "no")
      deductions.push({ label: "Body damage", pct: "20%" });
  }

  // return (
  //   <StepCard>
  //     <div className="text-center mb-6">
  //       <div className="inline-block bg-emerald-100 text-emerald-600 px-4 py-2 rounded-full text-sm font-semibold mb-4">
  //         <IcoCheck />
  //         Price Calculated
  //       </div>
  //       <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
  //         Your Device&apos;s Estimated Value
  //       </h2>
  //       <p className="text-gray-600">Based on your device&apos;s condition</p>
  //     </div>

  //     <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl p-8 text-center mb-6">
  //       <p className="text-gray-600 mb-2">Expected Price Range</p>
  //       <p className="text-4xl sm:text-5xl font-bold text-emerald-600 mb-2">
  //         ₹{state.priceMin.toLocaleString()} - ₹
  //         {state.priceMax.toLocaleString()}
  //       </p>
  //       <p className="text-sm text-gray-600">
  //         *Final price subject to physical verification
  //       </p>
  //     </div>

  //     <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
  //       <p className="text-sm text-blue-800">
  //         <IcoInfo />
  //         Our executive will verify the device condition during pickup and
  //         provide the final quote
  //       </p>
  //     </div>

  //     <div className="flex justify-between">
  //       <button
  //         onClick={() => dispatch({ type: "GO_STEP", payload: 5 })}
  //         className="text-gray-600 hover:text-gray-800 font-medium"
  //       >
  //         <IcoArrowLeft />
  //         Back
  //       </button>
  //       <button
  //         onClick={() => dispatch({ type: "GO_STEP", payload: 7 })}
  //         className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-3 rounded-lg transition-all"
  //       >
  //         Proceed
  //       </button>
  //     </div>
  //   </StepCard>
  // );

  return (
    <StepCard>
      <div className="text-center mb-6">
        <div className="inline-block bg-emerald-100 text-emerald-600 px-4 py-2 rounded-full text-sm font-semibold mb-4">
          <IcoCheck />
          Price Calculated
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
          Your Device&apos;s Estimated Value
        </h2>
        <p className="text-gray-600">Based on your device&apos;s condition</p>
      </div>

      <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl p-8 text-center mb-4">
        <p className="text-gray-600 mb-2">Expected Price Range</p>
        <p className="text-4xl sm:text-5xl font-bold text-emerald-600 mb-2">
          ₹{state.priceMin.toLocaleString()} - ₹
          {state.priceMax.toLocaleString()}
        </p>
        <p className="text-sm text-gray-500">Base price: ₹{state.basePrice}</p>
        <p className="text-sm text-gray-600 mt-1">
          *Final price subject to physical verification
        </p>
      </div>

      {/* ✅ Show deductions if any */}
      {deductions.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
          <p className="text-sm font-semibold text-red-800 mb-2">
            Deductions Applied:
          </p>
          {deductions.map((d) => (
            <p key={d.label} className="text-sm text-red-700">
              • {d.label} : -{d.pct}
            </p>
          ))}
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
        <p className="text-sm text-blue-800">
          <IcoInfo />
          Our executive will verify the device condition during pickup and
          provide the final quote
        </p>
      </div>

      <div className="flex justify-between">
        <button
          onClick={() => dispatch({ type: "GO_STEP", payload: 5 })}
          className="text-gray-600 hover:text-gray-800 font-medium"
        >
          <IcoArrowLeft />
          Back
        </button>
        <button
          onClick={() => dispatch({ type: "GO_STEP", payload: 7 })}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-3 rounded-lg transition-all"
        >
          Proceed
        </button>
      </div>
    </StepCard>
  );
}

// Step 7 — Phone Number
// function StepPhone() {
//   const { state, dispatch } = useSell();

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const val = e.target.value.replace(/\D/g, "").slice(0, 10);
//     dispatch({ type: "SET_PHONE", payload: val });
//     if (val.length === 10 && !state.leadSaved) {
//       dispatch({ type: "MARK_LEAD_SAVED" });
//       console.log("Lead saved:", { ...state, phoneNumber: val }); // 🔌 replace with API call
//     }
//   };

//   const handleNext = () => {
//     if (state.phoneNumber.length !== 10) {
//       alert("Please enter a valid 10-digit mobile number");
//       return;
//     }
//     dispatch({ type: "SHOW_ADDRESS_FORM" });
//     setTimeout(
//       () =>
//         document
//           .getElementById("address-form")
//           ?.scrollIntoView({ behavior: "smooth" }),
//       100,
//     );
//   };

//   return (
//     <StepCard>
//       <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
//         Almost Done!
//       </h2>
//       <p className="text-gray-600 mb-6">
//         Enter your mobile number to schedule pickup
//       </p>

//       <div className="space-y-4">
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-2">
//             Mobile Number
//           </label>
//           <div className="flex">
//             <span className="inline-flex items-center px-4 bg-gray-100 border border-r-0 border-gray-300 rounded-l-lg text-gray-600">
//               +91
//             </span>
//             <input
//               type="tel"
//               value={state.phoneNumber}
//               onChange={handleChange}
//               placeholder="Enter 10-digit mobile number"
//               maxLength={10}
//               className="flex-1 px-4 py-3 border border-gray-300 rounded-r-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
//             />
//           </div>
//         </div>

//         <div className="bg-emerald-50 rounded-xl p-4">
//           <p className="text-sm text-emerald-800 font-medium mb-2">
//             <IcoShield />
//             Your Details Summary
//           </p>
//           <div className="text-sm text-gray-700 space-y-1">
//             <p>
//               <span className="font-semibold">Device:</span> {state.brand}{" "}
//               {state.model} ({state.storage})
//             </p>
//             <p>
//               <span className="font-semibold">Estimated:</span> ₹
//               {state.priceMin.toLocaleString()} - ₹
//               {state.priceMax.toLocaleString()}
//             </p>
//           </div>
//         </div>
//       </div>

//       <div className="flex justify-between mt-6">
//         <button
//           onClick={() => dispatch({ type: "GO_STEP", payload: 6 })}
//           className="text-gray-600 hover:text-gray-800 font-medium"
//         >
//           <IcoArrowLeft />
//           Back
//         </button>
//         <button
//           onClick={handleNext}
//           className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-3 rounded-lg transition-all"
//         >
//           Confirm Sell &amp; Schedule Pickup
//         </button>
//       </div>
//     </StepCard>
//   );
// }
function StepPhone() {
  const { state, dispatch } = useSell();
  const [otp, setOtp] = useState("");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [error, setError] = useState("");
  const [resendTimer, setResendTimer] = useState(0);

  // Countdown timer for resend
  useEffect(() => {
    if (resendTimer > 0) {
      const t = setTimeout(() => setResendTimer((s) => s - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [resendTimer]);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "").slice(0, 10);
    dispatch({ type: "SET_PHONE", payload: val });
    setError("");
  };

  const handleSendOtp = async () => {
    if (state.phoneNumber.length !== 10) {
      setError("Please enter a valid 10-digit mobile number");
      return;
    }
    setOtpLoading(true);
    setError("");
    try {
      const res = await api.post(`${BaseUrl}/public/send-otp`, {
        phone: state.phoneNumber,
      });
      dispatch({ type: "SET_OTP_SENT" });
      setResendTimer(30);
      // // // setResendTimer(30); // 30 second resend cooldown
      if (res.data.otp) {
        alert(`DEV MODE - Your OTP is: ${res.data.otp}`);
      }
    } catch (err) {
      setError("Failed to send OTP. Please try again.");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (enteredOtp.length !== 6) {
      setError("Please enter the 6-digit OTP");
      return;
    }
    setVerifyLoading(true);
    setError("");
    try {
      await api.post(`${BaseUrl}/public/verify-otp`, {
        phone: state.phoneNumber,
        otp: enteredOtp,
      });
      dispatch({ type: "SET_OTP_VERIFIED" });
      setError("");
    } catch (err) {
      setError("Invalid OTP. Please try again.");
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleNext = () => {
    if (!state.otpVerified) {
      setError("Please verify your phone number first");
      return;
    }
    dispatch({ type: "SHOW_ADDRESS_FORM" });
    setTimeout(
      () =>
        document
          .getElementById("address-form")
          ?.scrollIntoView({ behavior: "smooth" }),
      100,
    );
  };

  return (
    <StepCard>
      <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
        Almost Done!
      </h2>
      <p className="text-gray-600 mb-6">
        Enter your mobile number to schedule pickup
      </p>

      <div className="space-y-4">
        {/* Phone Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Mobile Number
          </label>
          <div className="flex gap-2">
            <div className="flex flex-1">
              <span className="inline-flex items-center px-4 bg-gray-100 border border-r-0 border-gray-300 rounded-l-lg text-gray-600">
                +91
              </span>
              <input
                type="tel"
                value={state.phoneNumber}
                onChange={handlePhoneChange}
                placeholder="Enter 10-digit mobile number"
                maxLength={10}
                disabled={state.otpSent} // lock after OTP sent
                className="flex-1 px-4 py-3 border border-gray-300 rounded-r-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>
            {/* Send OTP / Resend Button */}
            {!state.otpVerified && (
              <button
                onClick={handleSendOtp}
                disabled={otpLoading || resendTimer > 0}
                className="whitespace-nowrap bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-4 py-3 rounded-lg transition-all text-sm"
              >
                {otpLoading ? (
                  <>
                    <IcoSpinner />
                    Sending...
                  </>
                ) : resendTimer > 0 ? (
                  `Resend in ${resendTimer}s`
                ) : state.otpSent ? (
                  "Resend OTP"
                ) : (
                  "Send OTP"
                )}
              </button>
            )}
          </div>
        </div>

        {/* OTP Input — shown after OTP sent */}
        {state.otpSent && !state.otpVerified && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Enter OTP
            </label>
            <div className="flex gap-2">
              <input
                type="tel"
                value={enteredOtp}
                onChange={(e) => {
                  setEnteredOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                  setError("");
                }}
                placeholder="Enter 6-digit OTP"
                maxLength={6}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none tracking-widest text-center text-lg font-semibold"
              />
              <button
                onClick={handleVerifyOtp}
                disabled={verifyLoading || enteredOtp.length !== 6}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-5 py-3 rounded-lg transition-all text-sm"
              >
                {verifyLoading ? (
                  <>
                    <IcoSpinner />
                    Verifying...
                  </>
                ) : (
                  "Verify"
                )}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              OTP sent to +91 {state.phoneNumber}
            </p>
          </div>
        )}

        {/* ✅ Verified badge */}
        {state.otpVerified && (
          <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3">
            <span className="text-emerald-600">
              <IcoCheckCircle className="w-5 h-5" />
            </span>
            <p className="text-sm font-medium text-emerald-700">
              Phone number verified successfully!
            </p>
          </div>
        )}

        {/* Error message */}
        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">
            {error}
          </p>
        )}

        {/* Summary */}
        <div className="bg-emerald-50 rounded-xl p-4">
          <p className="text-sm text-emerald-800 font-medium mb-2">
            <IcoShield />
            Your Details Summary
          </p>
          <div className="text-sm text-gray-700 space-y-1">
            <p>
              <span className="font-semibold">Device:</span> {state.brand}{" "}
              {state.model} ({state.storage})
            </p>
            <p>
              <span className="font-semibold">Estimated:</span> ₹
              {(state.priceMin ?? 0).toLocaleString()} - ₹
              {(state.priceMax ?? 0).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-between mt-6">
        <button
          onClick={() => dispatch({ type: "GO_STEP", payload: 6 })}
          className="text-gray-600 hover:text-gray-800 font-medium"
        >
          <IcoArrowLeft />
          Back
        </button>
        <button
          onClick={handleNext}
          disabled={!state.otpVerified}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-6 py-3 rounded-lg transition-all"
        >
          Confirm Sell &amp; Schedule Pickup
        </button>
      </div>
    </StepCard>
  );
}

// Address Form
function AddressForm() {
  const { state, dispatch } = useSell();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const set =
    (key: keyof SellState["address"]) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const val =
        key === "pinCode"
          ? e.target.value.replace(/\D/g, "").slice(0, 6)
          : e.target.value;
      dispatch({ type: "SET_ADDRESS_FIELD", key, value: val });
    };

  // const handleSubmit = async () => {
  //   const { fullName, addressLine1, city, pinCode } = state.address;
  //   if (!fullName || !addressLine1 || !city || !pinCode) {
  //     alert("Please fill all required fields");
  //     return;
  //   }
  //   if (pinCode.length !== 6) {
  //     alert("Please enter a valid 6-digit PIN code");
  //     return;
  //   }
  //   setIsSubmitting(true);
  //   try {
  //     // 🔌 Replace with your API call — full order data is in `state`
  //     console.log("Order submitted:", {
  //       ...state,
  //       status: "completed",
  //       submittedAt: new Date().toISOString(),
  //     });
  //     dispatch({ type: "SHOW_SUCCESS" });
  //   } catch {
  //     setIsSubmitting(false);
  //   }
  // };

  const handleSubmit = async () => {
    const { fullName, addressLine1, city, pinCode, pickupTime } = state.address;

    if (!fullName || !addressLine1 || !city || !pinCode) {
      alert("Please fill all required fields");
      return;
    }
    if (pinCode.length !== 6) {
      alert("Please enter a valid 6-digit PIN code");
      return;
    }
    if (!pickupTime) {
      alert("Please select a pickup time slot");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        // Device Info
        deviceType: state.deviceType,
        brand: state.brand,
        model: state.model,
        storage: state.storage,

        // Condition
        condition: state.condition,

        // Pricing
        basePrice: state.basePrice,
        priceMin: state.priceMin,
        priceMax: state.priceMax,

        // Contact
        phoneNumber: state.phoneNumber,

        // Address
        fullName,
        addressLine1,
        addressLine2: state.address.addressLine2 ?? "",
        city,
        pincode: pinCode,
        timeSlot: pickupTime,
      };

      await api.post(`${BaseUrl}/public/submit-order`, payload);

      dispatch({ type: "SHOW_SUCCESS" });
    } catch (error) {
      console.log(error);
      alert("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      id="address-form"
      className="step-card bg-white rounded-2xl shadow-lg p-6 sm:p-8 mt-6"
    >
      <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
        Pickup Address
      </h2>
      <p className="text-gray-600 mb-6">Where should we pick up your device?</p>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Full Name
          </label>
          <input
            value={state.address.fullName}
            onChange={set("fullName")}
            placeholder="Enter your full name"
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Address Line 1
          </label>
          <input
            value={state.address.addressLine1}
            onChange={set("addressLine1")}
            placeholder="House/Flat No., Building Name"
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Address Line 2
          </label>
          <input
            value={state.address.addressLine2}
            onChange={set("addressLine2")}
            placeholder="Street, Area, Locality"
            className={inputCls}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              City
            </label>
            <input
              value={state.address.city}
              onChange={set("city")}
              placeholder="City"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              PIN Code
            </label>
            <input
              value={state.address.pinCode}
              onChange={set("pinCode")}
              placeholder="PIN Code"
              maxLength={6}
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Preferred Pickup Time
          </label>
          <select
            value={state.address.pickupTime}
            onChange={set("pickupTime")}
            className={inputCls}
          >
            <option value="">Select time slot</option>
            {PICKUP_TIME_SLOTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={isSubmitting}
        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-4 rounded-lg mt-6 text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? (
          <>
            <IcoSpinner />
            Processing...
          </>
        ) : (
          <>
            <IcoCheck />
            Confirm Pickup
          </>
        )}
      </button>
    </div>
  );
}

// Success Modal
function SuccessModal() {
  const { state, dispatch } = useSell();
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center transform transition-all scale-100">
        <div className="bg-emerald-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-emerald-600">
            <IcoCheckCircle className="w-10 h-10" />
          </span>
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-3">
          Pickup Scheduled!
        </h2>
        <p className="text-gray-600 mb-6">
          Our executive will contact you shortly to confirm the pickup details.
        </p>

        <div className="bg-emerald-50 rounded-xl p-4 mb-6 text-left">
          <p className="text-sm font-semibold text-emerald-900 mb-2">
            Order Summary:
          </p>
          <p className="text-sm text-gray-700">
            <strong>Device:</strong> {state.brand} {state.model}
          </p>
          <p className="text-sm text-gray-700">
            <strong>Storage:</strong> {state.storage}
          </p>
          <p className="text-sm text-gray-700">
            <strong>Estimated:</strong> ₹{state.priceMin.toLocaleString()} - ₹
            {state.priceMax.toLocaleString()}
          </p>
          <p className="text-sm text-gray-700">
            <strong>Contact:</strong> +91 {state.phoneNumber}
          </p>
        </div>

        <button
          onClick={() => dispatch({ type: "RESET" })}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-8 py-3 rounded-lg w-full transition-all"
        >
          Got It!
        </button>
      </div>
    </div>
  );
}

// ============================================================
// 10. ROOT COMPONENT
// ============================================================

export default function SellFlow() {
  const [state, dispatch] = useReducer(sellReducer, INITIAL_STATE);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (state.step > 1)
      sectionRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state.step]);

  const STEPS: Record<number, React.ReactNode> = {
    1: <StepDeviceType />,
    2: <StepBrand />,
    3: <StepModel />,
    4: <StepStorage />,
    5: <StepCondition />,
    6: <StepPrice />,
    7: <StepPhone />,
  };

  return (
    <SellContext.Provider value={{ state, dispatch }}>
      <section
        id="sell-flow"
        ref={sectionRef}
        className="py-12 sm:py-16 bg-white"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <ProgressBar />
          {STEPS[state.step]}
          {state.showAddressForm && <AddressForm />}
        </div>
      </section>

      {state.showSuccess && <SuccessModal />}
    </SellContext.Provider>
  );
}
