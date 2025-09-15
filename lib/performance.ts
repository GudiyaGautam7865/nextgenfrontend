// Performance monitoring and optimization utilities

export const performanceConfig = {
  // Core Web Vitals thresholds
  thresholds: {
    LCP: 2500, // Largest Contentful Paint
    FID: 100, // First Input Delay
    CLS: 0.1, // Cumulative Layout Shift
  },

  // Performance monitoring
  enableMonitoring: process.env.NODE_ENV === "production",

  // Bundle analysis
  enableBundleAnalysis: process.env.ANALYZE === "true",
}

// Web Vitals reporting
export function reportWebVitals(metric: any) {
  if (performanceConfig.enableMonitoring) {
    console.log("[Performance]", metric)

    // Send to analytics service
    if (typeof window !== "undefined" && window.gtag) {
      window.gtag("event", metric.name, {
        event_category: "Web Vitals",
        event_label: metric.id,
        value: Math.round(metric.name === "CLS" ? metric.value * 1000 : metric.value),
        non_interaction: true,
      })
    }
  }
}

// Lazy loading utilities
export const lazyLoadConfig = {
  rootMargin: "50px",
  threshold: 0.1,
}

// Code splitting helpers
export const dynamicImports = {
  // Lazy load heavy components
  EmailComposer: () => import("@/components/email/email-composer"),
  AIAssistantPanel: () => import("@/components/ai/ai-assistant-panel"),
  AdvancedSearch: () => import("@/components/search/advanced-search"),
  SmartFolders: () => import("@/components/organization/smart-folders"),
  CallModal: () => import("@/components/communication/call-modal"),
  SecuritySettings: () => import("@/components/security/encryption-controls"),
}

// Resource hints
export const resourceHints = {
  preconnect: ["https://fonts.googleapis.com", "https://api.openai.com"],
  prefetch: ["/api/emails", "/api/user/profile"],
}

// Service Worker registration
export function registerServiceWorker() {
  if (typeof window !== "undefined" && "serviceWorker" in navigator) {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        console.log("[SW] Registration successful:", registration)
      })
      .catch((error) => {
        console.log("[SW] Registration failed:", error)
      })
  }
}
