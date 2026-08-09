module.exports = [
"[project]/sentry.server.config.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$sentry$2f$nextjs$2f$build$2f$cjs$2f$index$2e$server$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@sentry/nextjs/build/cjs/index.server.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$sentry$2e$shared$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/sentry.shared.ts [instrumentation] (ecmascript)");
;
;
__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$sentry$2f$nextjs$2f$build$2f$cjs$2f$index$2e$server$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["init"](__TURBOPACK__imported__module__$5b$project$5d2f$sentry$2e$shared$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["sentryOptions"]);
}),
"[project]/sentry.shared.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "sanitizeSentryEvent",
    ()=>sanitizeSentryEvent,
    "sentryOptions",
    ()=>sentryOptions
]);
const environment = process.env.NEXT_PUBLIC_APP_ENV ?? process.env.VERCEL_ENV ?? "development";
function sanitizeSentryEvent(event, _hint) {
    const sanitized = {
        ...event
    };
    delete sanitized.request;
    delete sanitized.user;
    delete sanitized.extra;
    delete sanitized.contexts;
    if (sanitized.breadcrumbs) {
        sanitized.breadcrumbs = sanitized.breadcrumbs.map(({ data: _data, ...breadcrumb })=>breadcrumb);
    }
    return sanitized;
}
const sentryOptions = {
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    enabled: Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN),
    environment,
    release: process.env.SENTRY_RELEASE ?? process.env.VERCEL_GIT_COMMIT_SHA,
    sendDefaultPii: false,
    tracesSampleRate: 0,
    beforeBreadcrumb (breadcrumb) {
        const { data: _data, ...safeBreadcrumb } = breadcrumb;
        return safeBreadcrumb;
    },
    beforeSend: sanitizeSentryEvent
};
}),
];

//# sourceMappingURL=_0o6ccus._.js.map