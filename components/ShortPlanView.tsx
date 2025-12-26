'use client';

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import type { ShortPlan } from "@/lib/generator";

type Status = "idle" | "loading" | "ready" | "error";

const SECTION_CLASS =
  "background: rgba(17, 21, 31, 0.8); border-radius: 18px; padding: 20px; border: 1px solid rgba(82, 98, 128, 0.25); box-shadow: 0 18px 45px rgba(5, 8, 18, 0.55);";

export default function ShortPlanView() {
  const [status, setStatus] = useState<Status>("idle");
  const [plan, setPlan] = useState<ShortPlan | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(async () => {
    try {
      setStatus("loading");
      setError(null);
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        }
      });
      if (!response.ok) {
        throw new Error(`Failed with status ${response.status}`);
      }
      const data: ShortPlan = await response.json();
      setPlan(data);
      setStatus("ready");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Unknown error");
    }
  }, []);

  useEffect(() => {
    generate();
  }, [generate]);

  return (
    <div style={{ width: "100%", maxWidth: 960, padding: "72px 28px 120px" }}>
      <header style={{ marginBottom: 36, textAlign: "center" }}>
        <h1
          style={{
            fontSize: 44,
            fontWeight: 700,
            margin: 0,
            letterSpacing: "-0.02em"
          }}
        >
          Autonomous Shorts Launchpad
        </h1>
        <p
          style={{
            fontSize: 18,
            margin: "12px auto 0",
            maxWidth: 640,
            color: "rgba(226, 232, 240, 0.75)"
          }}
        >
          Instant plan for a 20–45 second Hindi + English YouTube Short. Strong hook,
          scene-by-scene direction, AI visuals, voiceover cues, captions, and upload status
          included.
        </p>
        <div style={{ marginTop: 28 }}>
          <button
            type="button"
            onClick={generate}
            disabled={status === "loading"}
            style={{
              padding: "14px 28px",
              borderRadius: 999,
              border: "1px solid rgba(82, 98, 128, 0.55)",
              background:
                status === "loading"
                  ? "linear-gradient(135deg, rgba(45,45,68,0.85), rgba(18,21,38,0.9))"
                  : "linear-gradient(135deg, #00eaff, #0066ff)",
              color: status === "loading" ? "rgba(196, 203, 216, 0.8)" : "#01030a",
              fontSize: 16,
              fontWeight: 600,
              cursor: status === "loading" ? "progress" : "pointer",
              transition: "transform 0.15s ease, box-shadow 0.2s ease",
              boxShadow:
                status === "loading"
                  ? "none"
                  : "0 12px 30px rgba(0, 128, 255, 0.35)",
              textTransform: "uppercase",
              letterSpacing: "0.08em"
            }}
          >
            {status === "loading" ? "Generating…" : "Generate Another Plan"}
          </button>
        </div>
      </header>

      {status === "error" && (
        <div
          style={{
            padding: 20,
            borderRadius: 16,
            border: "1px solid rgba(250, 100, 120, 0.5)",
            color: "rgba(255, 199, 209, 0.9)",
            background: "rgba(65, 16, 28, 0.6)",
            marginBottom: 32
          }}
        >
          Agent pipeline failed: {error}
        </div>
      )}

      {plan && (
        <div style={{ display: "grid", gap: 24 }}>
          <section style={{ ...styleFromString(SECTION_CLASS) }}>
            <h2 style={sectionHeadingStyle}>Topic</h2>
            <p style={primaryTextStyle}>{plan.topic}</p>
          </section>

          <section style={{ ...styleFromString(SECTION_CLASS) }}>
            <h2 style={sectionHeadingStyle}>Script</h2>
            <p style={{ ...primaryTextStyle, whiteSpace: "pre-line" }}>{plan.script}</p>
          </section>

          <section style={{ ...styleFromString(SECTION_CLASS) }}>
            <h2 style={sectionHeadingStyle}>Scene Prompts</h2>
            <div style={{ display: "grid", gap: 18 }}>
              {plan.scenes.map((scene) => (
                <div
                  key={scene.id}
                  style={{
                    borderRadius: 14,
                    padding: "14px 18px",
                    border: "1px solid rgba(82, 98, 128, 0.35)",
                    background: "rgba(9, 12, 22, 0.75)"
                  }}
                >
                  <div style={sceneHeaderStyle}>
                    <span style={sceneIdStyle}>Scene {scene.id}</span>
                    <span style={sceneBadgeStyle}>{scene.label}</span>
                    <span style={sceneDurationStyle}>{scene.durationSeconds}s</span>
                  </div>
                  <div style={sceneContentStyle}>
                    <strong>Voice:</strong> {scene.voiceover}
                  </div>
                  <div style={sceneContentStyle}>
                    <strong>On-screen:</strong> {scene.onScreenText}
                  </div>
                  <div style={sceneContentStyle}>
                    <strong>Visual prompt:</strong> {scene.visualPrompt}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section style={{ ...styleFromString(SECTION_CLASS) }}>
            <h2 style={sectionHeadingStyle}>AI Voiceover + Captions</h2>
            <div style={{ display: "grid", gap: 16 }}>
              <div style={{ ...panelStyle, borderColor: "rgba(0, 234, 255, 0.45)" }}>
                <h3 style={subHeadingStyle}>Voice Directive</h3>
                <p style={primaryTextStyle}>{plan.voiceover.narration}</p>
                <p style={{ color: "rgba(148, 163, 184, 0.85)", fontSize: 14 }}>
                  Style: {plan.voiceover.synthesisStyle}
                </p>
                <p style={{ color: "rgba(148, 163, 184, 0.85)", fontSize: 14 }}>
                  Pacing: {plan.voiceover.pacingGuidance}
                </p>
              </div>
              <div style={{ ...panelStyle, borderColor: "rgba(120, 255, 140, 0.45)" }}>
                <h3 style={subHeadingStyle}>Captions Timeline</h3>
                <ul style={{ margin: 0, paddingLeft: 18 }}>
                  {plan.captions.map((caption) => (
                    <li key={caption.index} style={{ marginBottom: 6 }}>
                      <span style={{ color: "rgba(94, 234, 212, 0.85)", fontSize: 13 }}>
                        [{caption.timecode}]
                      </span>{" "}
                      {caption.text}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section style={{ ...styleFromString(SECTION_CLASS) }}>
            <h2 style={sectionHeadingStyle}>Title + Description + Hashtags</h2>
            <div style={{ display: "grid", gap: 12 }}>
              <p style={{ ...primaryTextStyle }}>
                <strong>Title:</strong> {plan.title}
              </p>
              <div>
                <strong>Description:</strong>
                <pre style={descriptionStyle}>{plan.description}</pre>
              </div>
              <p style={{ ...primaryTextStyle }}>
                <strong>Hashtags:</strong> {plan.hashtags.join(" ")}
              </p>
            </div>
          </section>

          <section style={{ ...styleFromString(SECTION_CLASS) }}>
            <h2 style={sectionHeadingStyle}>Upload Status</h2>
            <p style={{ ...primaryTextStyle }}>{plan.uploadStatus}</p>
          </section>
        </div>
      )}
    </div>
  );
}

const sectionHeadingStyle: CSSProperties = {
  fontSize: 24,
  fontWeight: 700,
  margin: "0 0 12px",
  letterSpacing: "-0.01em"
};

const subHeadingStyle: CSSProperties = {
  fontSize: 18,
  fontWeight: 600,
  margin: "0 0 10px",
  textTransform: "uppercase",
  letterSpacing: "0.06em",
  color: "rgba(125, 210, 255, 0.9)"
};

const primaryTextStyle: CSSProperties = {
  fontSize: 16,
  margin: 0,
  color: "rgba(226, 232, 240, 0.9)"
};

const panelStyle: CSSProperties = {
  border: "1px solid rgba(82, 98, 128, 0.4)",
  borderRadius: 14,
  padding: "16px 20px",
  background: "rgba(7, 10, 18, 0.82)"
};

const descriptionStyle: CSSProperties = {
  margin: "8px 0 0",
  padding: "12px 16px",
  borderRadius: 12,
  background: "rgba(3, 8, 18, 0.9)",
  border: "1px solid rgba(82, 98, 128, 0.35)",
  whiteSpace: "pre-wrap",
  fontSize: 15,
  lineHeight: 1.6,
  color: "rgba(210, 220, 235, 0.9)"
};

const sceneHeaderStyle: CSSProperties = {
  display: "flex",
  gap: 12,
  alignItems: "center",
  marginBottom: 10,
  fontSize: 14
};

const sceneIdStyle: CSSProperties = {
  fontWeight: 600,
  letterSpacing: "0.04em",
  textTransform: "uppercase",
  color: "rgba(94, 234, 212, 0.85)"
};

const sceneBadgeStyle: CSSProperties = {
  fontWeight: 600,
  color: "rgba(248, 250, 252, 0.78)",
  background: "rgba(14, 165, 233, 0.15)",
  border: "1px solid rgba(14, 165, 233, 0.35)",
  padding: "4px 10px",
  borderRadius: 999
};

const sceneDurationStyle: CSSProperties = {
  marginLeft: "auto",
  color: "rgba(190, 200, 220, 0.65)",
  fontVariantNumeric: "tabular-nums"
};

const sceneContentStyle: CSSProperties = {
  fontSize: 15,
  marginBottom: 6,
  color: "rgba(210, 220, 235, 0.9)",
  lineHeight: 1.6
};

function styleFromString(styleString: string): CSSProperties {
  return styleString.split(";").reduce<CSSProperties>((style, rule) => {
    const [rawKey, rawValue] = rule.split(":");
    if (!rawKey || !rawValue) {
      return style;
    }
    const key = rawKey.trim().replace(/-([a-z])/g, (_, char) => char.toUpperCase());
    const value = rawValue.trim();
    return { ...style, [key]: value };
  }, {});
}
