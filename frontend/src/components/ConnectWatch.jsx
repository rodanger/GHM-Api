import { API_ORIGIN } from "../config";
import React, { useState, useEffect, useRef } from "react"

const BASE = `${API_ORIGIN}/api`
const EXPIRY_SECONDS = 300

export default function ConnectWatch({ token }) {
  const [open, setOpen] = useState(false)
  const [pin, setPin] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [secondsLeft, setSecondsLeft] = useState(EXPIRY_SECONDS)
  const timerRef = useRef(null)

  const generatePin = async () => {
    setLoading(true)
    setError(null)
    setPin(null)
    clearInterval(timerRef.current)
    try {
      const res = await fetch(`${BASE}/watch-pin/generate/`, {
        method: "POST",
        headers: { Authorization: `Token ${token}`, "Content-Type": "application/json" }
      })
      if (!res.ok) throw new Error(`Server error (${res.status})`)
      const data = await res.json()
      setPin(data.pin)
      setSecondsLeft(EXPIRY_SECONDS)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (open) generatePin()
    else {
      clearInterval(timerRef.current)
      setPin(null)
      setError(null)
      setSecondsLeft(EXPIRY_SECONDS)
    }
  }, [open])

  useEffect(() => {
    if (!pin) return
    clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setSecondsLeft(s => {
        if (s <= 1) {
          clearInterval(timerRef.current)
          setPin(null)
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [pin])

  const mins = Math.floor(secondsLeft / 60)
  const secs = String(secondsLeft % 60).padStart(2, "0")
  const expired = !pin && !loading && !error && open && secondsLeft < EXPIRY_SECONDS

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        style={{
          display: "flex", alignItems: "center", gap: "7px",
          padding: "7px 16px",
          background: "rgba(46,117,182,0.12)",
          border: "1px solid rgba(46,117,182,0.35)",
          borderRadius: "8px",
          color: "#2E75B6",
          fontFamily: "'DM Sans', sans-serif",
          fontSize: "13px", fontWeight: "500",
          cursor: "pointer", transition: "background .2s",
          whiteSpace: "nowrap",
          flexShrink: 0,
        }}
        onMouseEnter={e => { e.currentTarget.style.background = "rgba(46,117,182,0.22)" }}
        onMouseLeave={e => { e.currentTarget.style.background = "rgba(46,117,182,0.12)" }}
      >
        <WatchIcon />
        Connect Watch
      </button>

      {open && (
        <div
          style={{
            position: "fixed", inset: 0,
            background: "rgba(0,0,0,0.78)",
            backdropFilter: "blur(5px)",
            zIndex: 300,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}
          onClick={e => e.target === e.currentTarget && setOpen(false)}
        >
          <div style={{
            background: "#0d0d0d",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "16px",
            padding: "32px",
            width: "340px",
            maxWidth: "95vw",
            textAlign: "center",
            fontFamily: "'DM Sans', sans-serif",
          }}>
            <div style={{ fontSize: "17px", fontWeight: "500", color: "#f0f0f0", marginBottom: "5px" }}>
              Connect Watch
            </div>

            {loading && (
              <div style={{ color: "rgba(255,255,255,0.35)", padding: "44px 0", fontSize: "13px" }}>
                Generating PIN...
              </div>
            )}

            {error && (
              <div style={{
                color: "#f87171", fontSize: "13px",
                background: "rgba(239,68,68,0.06)",
                border: "1px solid rgba(239,68,68,0.15)",
                borderRadius: "8px", padding: "10px",
                margin: "16px 0",
              }}>
                {error}
              </div>
            )}

            {pin && !loading && (
              <>
                <div style={{
                  fontSize: "48px",
                  fontWeight: "700",
                  color: "#2E75B6",
                  letterSpacing: "0.15em",
                  margin: "24px 0 14px",
                }}>
                  {pin}
                </div>

                <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.55)", marginBottom: "16px" }}>
                  Enter this PIN in your GHM Watch app
                </div>

                <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", marginBottom: "20px" }}>
                  Expires in{" "}
                  <span style={{
                    color: secondsLeft <= 30 ? "#f87171" : "#2E75B6",
                    fontWeight: "500",
                  }}>
                    {mins}:{secs}
                  </span>
                </div>
              </>
            )}

            {expired && (
              <>
                <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "13px", margin: "24px 0 14px" }}>
                  PIN expired
                </div>
                <button
                  onClick={generatePin}
                  style={{
                    display: "block", width: "100%",
                    padding: "9px",
                    background: "rgba(46,117,182,0.15)",
                    border: "1px solid rgba(46,117,182,0.35)",
                    borderRadius: "8px",
                    color: "#2E75B6",
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: "13px", fontWeight: "500",
                    cursor: "pointer", marginBottom: "10px",
                  }}
                >
                  Generate new PIN
                </button>
              </>
            )}

            {error && !loading && (
              <button
                onClick={generatePin}
                style={{
                  display: "block", width: "100%",
                  padding: "9px",
                  background: "rgba(46,117,182,0.15)",
                  border: "1px solid rgba(46,117,182,0.35)",
                  borderRadius: "8px",
                  color: "#2E75B6",
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: "13px", fontWeight: "500",
                  cursor: "pointer", marginBottom: "10px",
                }}
              >
                Retry
              </button>
            )}

            <button
              onClick={() => setOpen(false)}
              style={{
                display: "block", width: "100%",
                padding: "8px",
                background: "transparent",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "8px",
                color: "rgba(255,255,255,0.35)",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "13px",
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  )
}

function WatchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="2" width="6" height="4" rx="1" />
      <rect x="5" y="6" width="14" height="14" rx="3" />
      <rect x="9" y="18" width="6" height="4" rx="1" />
      <line x1="12" y1="10" x2="12" y2="13" />
      <line x1="12" y1="13" x2="14" y2="13" />
    </svg>
  )
}
