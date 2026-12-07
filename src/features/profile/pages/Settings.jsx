
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Settings as SettingsIcon,
  Sun,
  Moon,
  Monitor,
  Bell,
  CalendarDays,
  Globe,
  ShieldCheck,
  Lock,
  Check,
  Info,
  ClipboardList,
  MessageSquare,
  Sparkles,
  Laptop,
  GraduationCap,
} from "lucide-react";

import {
  getSettings,
  updateSettings,
} from "../../../services/mock/mockSettingsService";
import { useThemeContext } from "../../../context/ThemeContext";

const DEFAULT_SETTINGS = {
  theme: "light",
  notificationsEnabled: true,
  notificationPreferences: {
    tasks: true,
    feedback: true,
    deadlines: true,
    ai: false,
  },
  language: "en",
  dateFormat: "DD/MM/YYYY",
  selectedDate: "",
};

const translations = {
  en: {
    workspace: "STUDENT WORKSPACE",
    settings: "Settings",
    passwordHelp: "Looking for password settings?",
    changePassword: "Go to Change Password",
    appearance: "Appearance",
    appearanceDesc: "Select your preferred interface theme.",
    lightMode: "Light Mode",
    lightDesc: "A bright, comfortable interface.",
    darkMode: "Dark Mode",
    darkDesc: "Easy on the eyes during late-night work.",
    systemDefault: "System Default",
    systemDesc: "Follow your device appearance settings.",
    notifications: "Notifications",
    notificationsDesc:
      "Manage notifications for your graduation project.",
    desktopNotifications: "Enable Desktop Notifications",
    desktopDesc:
      "Receive browser notifications about important updates.",
    tasks: "Task Assignments & Mentions",
    tasksDesc:
      "Get notified when tasks are assigned or you are mentioned.",
    feedback: "Supervisor Feedback & Approvals",
    feedbackDesc:
      "Receive updates when your supervisor reviews your work.",
    deadlines: "Sprint Deadline Reminders",
    deadlinesDesc:
      "Receive reminders about upcoming deadlines.",
    ai: "AI Insights & Plagiarism Alerts",
    aiDesc:
      "Receive alerts about AI analysis and documentation.",
    languageRegion: "Language & Region",
    languageDesc:
      "Choose your preferred language and date.",
    systemLanguage: "System Language",
    selectDate: "Select Date",
    dateHint:
      "Enter a date or choose one from the calendar.",
    english: "English (US)",
    arabic: "Arabic",
    security: "Security & Access",
    credential: "Credential governance",
    authentication: "Password & Authentication",
    authenticationDesc:
      "Manage your password from the dedicated security page.",
    securityStatus:
      "Account security information will appear when connected.",
    distribution: "Notification Distribution",
    weekly: "Weekly",
    chartPreview: "Preview notification activity",
    illustrative: "Illustrative data",
    activeProject: "Active Academic Project",
    projectUnavailable: "Project information unavailable",
    projectDesc:
      "Your project details will appear when connected.",
    settingsScope:
      "These settings apply to your personal dashboard.",
    resetDesc:
      "Resetting will restore the default settings.",
    reset: "Reset Settings",
    save: "Save Settings",
    saving: "Saving...",
    saved: "Settings saved successfully.",
    saveError: "Failed to save settings. Please try again.",
    loadError: "Failed to load settings.",
    loading: "Loading settings...",
    mon: "Mon",
    tue: "Tue",
    wed: "Wed",
    thu: "Thu",
    fri: "Fri",
    sat: "Sat",
  },

  ar: {
    workspace: "مساحة عمل الطالب",
    settings: "الإعدادات",
    passwordHelp: "هل تبحث عن إعدادات كلمة المرور؟",
    changePassword: "الانتقال إلى تغيير كلمة المرور",
    appearance: "المظهر",
    appearanceDesc: "اختر المظهر المناسب لك.",
    lightMode: "الوضع الفاتح",
    lightDesc: "واجهة فاتحة ومريحة.",
    darkMode: "الوضع الداكن",
    darkDesc: "مظهر مريح للعين أثناء العمل ليلًا.",
    systemDefault: "إعدادات الجهاز",
    systemDesc: "استخدام المظهر المحدد على جهازك.",
    notifications: "الإشعارات",
    notificationsDesc:
      "تحكم في إشعارات مشروع التخرج.",
    desktopNotifications: "تفعيل إشعارات سطح المكتب",
    desktopDesc:
      "استقبل إشعارات المتصفح عن التحديثات المهمة.",
    tasks: "المهام والإشارات",
    tasksDesc:
      "استقبل إشعارات عند إسناد مهمة إليك أو الإشارة إليك.",
    feedback: "ملاحظات المشرف والموافقات",
    feedbackDesc:
      "استقبل إشعارات عند مراجعة المشرف لعملك.",
    deadlines: "تذكيرات مواعيد التسليم",
    deadlinesDesc:
      "استقبل تذكيرات بمواعيد التسليم القادمة.",
    ai: "تحليلات الذكاء الاصطناعي وتنبيهات الاقتباس",
    aiDesc:
      "استقبل تنبيهات التحليل والتوثيق.",
    languageRegion: "اللغة والمنطقة",
    languageDesc:
      "اختر اللغة والتاريخ المفضلين لديك.",
    systemLanguage: "لغة النظام",
    selectDate: "اختيار التاريخ",
    dateHint:
      "اكتب التاريخ أو اختره من التقويم.",
    english: "الإنجليزية",
    arabic: "العربية",
    security: "الأمان والوصول",
    credential: "إدارة بيانات تسجيل الدخول",
    authentication: "كلمة المرور والمصادقة",
    authenticationDesc:
      "يمكنك إدارة كلمة المرور من صفحة الأمان المخصصة.",
    securityStatus:
      "ستظهر معلومات أمان الحساب عند ربطها.",
    distribution: "توزيع الإشعارات",
    weekly: "أسبوعيًا",
    chartPreview: "معاينة نشاط الإشعارات",
    illustrative: "بيانات توضيحية",
    activeProject: "مشروع التخرج الحالي",
    projectUnavailable: "معلومات المشروع غير متاحة",
    projectDesc:
      "ستظهر تفاصيل المشروع عند ربطها.",
    settingsScope:
      "تنطبق الإعدادات على لوحة التحكم الشخصية.",
    resetDesc:
      "إعادة الضبط ستستعيد الإعدادات الافتراضية.",
    reset: "إعادة ضبط الإعدادات",
    save: "حفظ الإعدادات",
    saving: "جارٍ الحفظ...",
    saved: "تم حفظ الإعدادات بنجاح.",
    saveError: "تعذر حفظ الإعدادات. حاول مرة أخرى.",
    loadError: "تعذر تحميل الإعدادات.",
    loading: "جارٍ تحميل الإعدادات...",
    mon: "الإثنين",
    tue: "الثلاثاء",
    wed: "الأربعاء",
    thu: "الخميس",
    fri: "الجمعة",
    sat: "السبت",
  },
};

function Toggle({ checked, onChange, disabled = false, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-8 w-14 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? "bg-[#4657C5]" : "bg-[#B8C0E8]"
      }`}
    >
      <span
        className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${
          checked ? "left-7" : "left-1"
        }`}
      />
    </button>
  );
}

function SectionHeading({
  icon: Icon,
  title,
  description,
  dark,
}) {
  return (
    <div className="flex min-w-0 items-start gap-3 sm:gap-4">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
          dark
            ? "bg-[#383B65] text-[#CACBFF]"
            : "bg-[#ECECF7] text-[#4657C5]"
        }`}
      >
        <Icon size={23} />
      </div>

      <div className="min-w-0">
        <h2 className="text-xl font-extrabold sm:text-2xl">
          {title}
        </h2>
        <p
          className={`mt-2 text-sm leading-7 sm:text-base ${
            dark ? "text-[#D4D5E3]" : "text-[#555762]"
          }`}
        >
          {description}
        </p>
      </div>
    </div>
  );
}

export default function Settings() {
  const {
    theme: activeTheme,
    setTheme,
    resolvedTheme,
  } = useThemeContext();
  const [settings, setSettings] = useState(null);
  const [savedSettings, setSavedSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      try {
        const data = await getSettings();

        if (!active) return;

        const normalized = {
          ...DEFAULT_SETTINGS,
          ...(data || {}),
          notificationPreferences: {
            ...DEFAULT_SETTINGS.notificationPreferences,
            ...(data?.notificationPreferences || {}),
          },
        };

        setSettings(normalized);
        setSavedSettings(
          JSON.parse(JSON.stringify(normalized))
        );
      } catch {
        if (active) {
          setMessage({
            type: "error",
            key: "loadError",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSettings();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!window.matchMedia) return;

    const media = window.matchMedia(
      "(prefers-color-scheme: dark)"
    );

    const update = () => setSystemDark(media.matches);

    update();
    media.addEventListener?.("change", update);

    return () => {
      media.removeEventListener?.("change", update);
    };
  }, []);

  const language =
    settings?.language === "ar" ? "ar" : "en";

  const t = translations[language];
  const isArabic = language === "ar";

  const isDark = resolvedTheme === "dark";

  const hasChanges =
    Boolean(settings && savedSettings) &&
    JSON.stringify(settings) !==
      JSON.stringify(savedSettings);

  const card = `min-w-0 rounded-2xl border shadow-sm ${
    isDark
      ? "border-[#393C60] bg-[#242844] text-white"
      : "border-[#ECEBF0] bg-white text-[#17264C]"
  }`;

  const muted = isDark
    ? "text-[#D4D5E3]"
    : "text-[#555762]";

  const soft = isDark
    ? "bg-[#313553]"
    : "bg-[#F5F4F1]";

  function changeField(key, value) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setMessage(null);
  }

  function changeNotification(key, value) {
    setSettings((previous) => ({
      ...previous,
      notificationPreferences: {
        ...previous.notificationPreferences,
        [key]: value,
      },
    }));

    setMessage(null);
  }

  function handleReset() {
    setSettings(
      JSON.parse(JSON.stringify(DEFAULT_SETTINGS))
    );
    setMessage(null);
  }

  async function handleSave() {
    if (!settings || saving || !hasChanges) return;

    setSaving(true);
    setMessage(null);

    try {
      await updateSettings(settings);

      setSavedSettings(
        JSON.parse(JSON.stringify(settings))
      );

      setMessage({
        type: "success",
        key: "saved",
      });
    } catch {
      setMessage({
        type: "error",
        key: "saveError",
      });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="p-8 text-lg">
        {t.loading}
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="p-8 text-lg text-red-600">
        {t.loadError}
      </div>
    );
  }

  const themes = [
    {
      id: "light",
      icon: Sun,
      title: t.lightMode,
      description: t.lightDesc,
    },
    {
      id: "dark",
      icon: Moon,
      title: t.darkMode,
      description: t.darkDesc,
    },
    {
      id: "system",
      icon: Monitor,
      title: t.systemDefault,
      description: t.systemDesc,
    },
  ];

  const notifications = [
    {
      id: "tasks",
      icon: ClipboardList,
      title: t.tasks,
      description: t.tasksDesc,
    },
    {
      id: "feedback",
      icon: MessageSquare,
      title: t.feedback,
      description: t.feedbackDesc,
    },
    {
      id: "deadlines",
      icon: CalendarDays,
      title: t.deadlines,
      description: t.deadlinesDesc,
    },
    {
      id: "ai",
      icon: Sparkles,
      title: t.ai,
      description: t.aiDesc,
    },
  ];

  const chartValues = [45, 75, 100, 58, 33, 18];

  const chartDays = [
    t.mon,
    t.tue,
    t.wed,
    t.thu,
    t.fri,
    t.sat,
  ];

  const personalize = isArabic
    ? "خصّص تجربتك في Gradify."
    : "Personalize your Gradify experience.";
  const themeLabel = isArabic ? "المظهر" : "Theme";
  const languageLabel = isArabic ? "اللغة" : "Language";
  const enableNotifications = isArabic
    ? "تفعيل الإشعارات"
    : "Enable notifications";
  const notificationsHint = isArabic
    ? "استقبل إشعارات المشاريع والمهام."
    : "Receive project and in-app notifications.";

  const fieldClass = `mt-1 w-full rounded-lg border px-3 py-2.5 text-sm outline-none ${
    isDark
      ? "border-[#3a3f5e] bg-[#232741] text-white"
      : "border-[#DDE3EF] bg-white text-[#17264C]"
  }`;

  const sectionTitle = "text-base font-extrabold";

  return (
    <div
      dir={isArabic ? "rtl" : "ltr"}
      lang={language}
      className={`min-h-screen min-w-0 px-3 py-5 font-sans sm:px-6 sm:py-7 lg:px-8 ${
        isDark ? "bg-[#191D36] text-white" : "bg-[#FAF9F7] text-[#17264C]"
      }`}
    >
      <div className="mx-auto max-w-[900px]">
        <header className="mb-4">
          <h1 className="text-2xl font-extrabold sm:text-3xl">
            {t.settings}
          </h1>

          <p className={`mt-1 text-sm ${muted}`}>{personalize}</p>
        </header>

        <section className={`${card} p-5 sm:p-7`}>
          {/* Appearance */}
          <div>
            <h2 className={sectionTitle}>{t.appearance}</h2>

            <label
              htmlFor="settings-theme"
              className={`mt-3 block text-xs font-bold ${muted}`}
            >
              {themeLabel}
            </label>

            <select
              id="settings-theme"
              value={activeTheme}
              onChange={(event) => setTheme(event.target.value)}
              className={fieldClass}
            >
              <option value="light">{t.lightMode}</option>
              <option value="dark">{t.darkMode}</option>
              <option value="system">{t.systemDefault}</option>
            </select>
          </div>

          <hr
            className={`my-6 border-t ${
              isDark ? "border-[#313553]" : "border-[#EDF0F5]"
            }`}
          />

          {/* Notifications */}
          <div>
            <h2 className={sectionTitle}>{t.notifications}</h2>

            <div className="mt-3 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-bold">{enableNotifications}</p>

                <p className={`mt-0.5 text-xs ${muted}`}>
                  {notificationsHint}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={Boolean(settings.notificationsEnabled)}
                aria-label={enableNotifications}
                onClick={() =>
                  changeField(
                    "notificationsEnabled",
                    !settings.notificationsEnabled
                  )
                }
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                  settings.notificationsEnabled
                    ? "bg-[#4657C5]"
                    : isDark
                    ? "bg-[#3a3f5e]"
                    : "bg-[#D6DCE8]"
                }`}
              >
                <span
                  className={`absolute top-0.5 size-5 rounded-full bg-white transition-all ${
                    settings.notificationsEnabled ? "start-5" : "start-0.5"
                  }`}
                />
              </button>
            </div>
          </div>

          <hr
            className={`my-6 border-t ${
              isDark ? "border-[#313553]" : "border-[#EDF0F5]"
            }`}
          />

          {/* Language */}
          <div>
            <h2 className={sectionTitle}>
              {isArabic ? "اللغة" : "Language"}
            </h2>

            <label
              htmlFor="settings-language"
              className={`mt-3 block text-xs font-bold ${muted}`}
            >
              {languageLabel}
            </label>

            <select
              id="settings-language"
              value={settings.language}
              onChange={(event) => changeField("language", event.target.value)}
              className={fieldClass}
            >
              <option value="en">English</option>
              <option value="ar">العربية</option>
            </select>
          </div>

          {/* Actions */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              disabled={saving}
              className={`rounded-lg border px-5 py-2.5 text-sm font-bold disabled:opacity-50 ${
                isDark
                  ? "border-[#3a3f5e] text-white"
                  : "border-[#DDE3EF] text-[#17264C]"
              }`}
            >
              {t.reset}
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !hasChanges}
              className="rounded-lg bg-[#17264C] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#22345f] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? t.saving : t.save}
            </button>
          </div>
        </section>

        {message && (
          <p
            role="status"
            className={`mt-4 rounded-lg px-5 py-4 text-sm font-semibold ${
              message.type === "error"
                ? "bg-[#FCE8E8] text-[#A12E2E]"
                : "bg-[#ECECFB] text-[#3546AC]"
            }`}
          >
            {t[message.key]}
          </p>
        )}
      </div>
    </div>
  );
}
