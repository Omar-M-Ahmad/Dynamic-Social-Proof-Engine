"use client";

// Last-resort boundary for failures in the root layout itself (where no
// providers or translations exist). Deliberately dependency-free and bilingual.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "system-ui, -apple-system, 'Segoe UI', Tahoma, sans-serif",
          background: "#f9fafb",
          color: "#111827",
          textAlign: "center",
          padding: "1rem",
        }}
      >
        <div>
          <h1 style={{ fontSize: "1.125rem", margin: 0 }}>Something went wrong · حدث خطأ ما</h1>
          <p style={{ color: "#6b7280", fontSize: "0.875rem" }}>
            Please try again. · الرجاء المحاولة مرة أخرى.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "1rem",
              padding: "0.5rem 1rem",
              border: 0,
              borderRadius: "0.5rem",
              background: "#4f46e5",
              color: "#fff",
              cursor: "pointer",
            }}
          >
            Retry · إعادة المحاولة
          </button>
        </div>
      </body>
    </html>
  );
}
