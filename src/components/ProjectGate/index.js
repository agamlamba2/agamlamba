import React, { useState } from "react";
import {
  GateWrap,
  GateCard,
  GateTitle,
  GateText,
  GateForm,
  GateField,
  GateInput,
  GateToggle,
  GateButton,
  GateError,
} from "./styles";

const Eye = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOff = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-2.6 3.5" />
    <path d="M6.6 6.6C3.6 8.5 2 12 2 12s3.6 7 10 7a10 10 0 0 0 5.4-1.6" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    <path d="M2 2l20 20" />
  </svg>
);

const PASSWORD = "AgamPortfolio@2026";
const STORAGE_KEY = "portfolio-unlocked";

// Soft, session-based gate: once the correct password is entered, every
// protected project stays unlocked for the rest of the browser session.
export default function ProjectGate({ children }) {
  const [unlocked, setUnlocked] = useState(
    () =>
      typeof window !== "undefined" &&
      window.sessionStorage.getItem(STORAGE_KEY) === "true",
  );
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);
  const [show, setShow] = useState(false);

  if (unlocked) return children;

  const onSubmit = (e) => {
    e.preventDefault();
    if (value === PASSWORD) {
      window.sessionStorage.setItem(STORAGE_KEY, "true");
      setUnlocked(true);
    } else {
      setError(true);
    }
  };

  return (
    <GateWrap>
      <GateCard>
        <GateTitle>This case study is locked</GateTitle>
        <GateText>
          Please contact me directly to get the password. If you have the
          password, please enter it below to view this case study. Once
          unlocked, you can browse all case studies for this session.
        </GateText>
        <GateForm onSubmit={onSubmit}>
          <GateField>
            <GateInput
              type={show ? "text" : "password"}
              aria-label="Password"
              autoComplete="current-password"
              placeholder="Password"
              value={value}
              $error={error}
              autoFocus
              onChange={(e) => {
                setValue(e.target.value);
                if (error) setError(false);
              }}
            />
            <GateToggle
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? "Hide password" : "Show password"}
              aria-pressed={show}
            >
              {show ? <EyeOff /> : <Eye />}
            </GateToggle>
          </GateField>
          <GateButton type="submit">Unlock</GateButton>
          <GateError>
            {error ? "Incorrect password — please try again." : ""}
          </GateError>
        </GateForm>
      </GateCard>
    </GateWrap>
  );
}
