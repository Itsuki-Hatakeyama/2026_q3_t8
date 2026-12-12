"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  findSessionForStart,
  judgeMeasurement,
  timeToMinute,
  validateTargetWindow,
  type ScheduledSession,
} from "@/lib/game/measurement";
import { toGameWeek } from "@/lib/game/gameTime";

const PROFILE_SETTINGS_KEY = "dopagaki:profile-settings";
const PROFILE_SETTINGS_UPDATE_EVENT = "dopagaki:profile-settings-update";
const STORAGE_READ_ERROR = "!storage-read-error!";
const TEST_MODE =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_MEASURE_TEST_MODE === "true";

type ProfileSettings = {
  startTime: string;
  endTime: string;
  effectiveFrom: string;
};

function subscribeToProfileSettings(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(PROFILE_SETTINGS_UPDATE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(PROFILE_SETTINGS_UPDATE_EVENT, onChange);
  };
}

function getProfileSettingsSnapshot(): string {
  try {
    return window.localStorage.getItem(PROFILE_SETTINGS_KEY) ?? "";
  } catch {
    return STORAGE_READ_ERROR;
  }
}

function getServerProfileSettingsSnapshot(): string {
  return "";
}

function parseProfileSettings(snapshot: string): {
  settings: ProfileSettings | null;
  error: string;
} {
  if (snapshot === STORAGE_READ_ERROR) {
    return {
      settings: null,
      error: "ブラウザーのプロフィール設定を読み込めません。",
    };
  }
  if (!snapshot) return { settings: null, error: "" };

  try {
    const value: unknown = JSON.parse(snapshot);
    if (typeof value !== "object" || value === null) throw new Error();
    const settings = value as Record<string, unknown>;
    if (
      typeof settings.startTime !== "string" ||
      typeof settings.endTime !== "string" ||
      typeof settings.effectiveFrom !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(settings.effectiveFrom) ||
      !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(settings.startTime) ||
      !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(settings.endTime)
    ) {
      throw new Error();
    }

    const effectiveDate = new Date(`${settings.effectiveFrom}T00:00:00Z`);
    if (
      !Number.isFinite(effectiveDate.getTime()) ||
      effectiveDate.toISOString().slice(0, 10) !== settings.effectiveFrom
    ) {
      throw new Error();
    }

    const profileSettings = {
      startTime: settings.startTime,
      endTime: settings.endTime,
      effectiveFrom: settings.effectiveFrom,
    };
    const validation = validateTargetWindow({
      startMinute: timeToMinute(profileSettings.startTime),
      endMinute: timeToMinute(profileSettings.endTime),
    });
    if (!validation.ok) throw new Error();

    return { settings: profileSettings, error: "" };
  } catch {
    return {
      settings: null,
      error: "プロフィールの目標時間帯を読み取れません。設定を保存し直してください。",
    };
  }
}

// 計測ページ専用の表示と開始時刻判定を担当する。計測記録のAPI連携は別責務。
export function MeasureSleepToggle() {
  const [now, setNow] = useState<Date | null>(null);
  const [sleepStartedAt, setSleepStartedAt] = useState<Date | null>(null);
  const [sleepSession, setSleepSession] = useState<ScheduledSession | null>(
    null,
  );
  const [result, setResult] = useState<"ACHIEVED" | "FAILED" | null>(null);
  const settingsSnapshot = useSyncExternalStore(
    subscribeToProfileSettings,
    getProfileSettingsSnapshot,
    getServerProfileSettingsSnapshot,
  );
  const { settings, error } = parseProfileSettings(settingsSnapshot);

  useEffect(() => {
    const initialUpdate = window.setTimeout(() => setNow(new Date()), 0);
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => {
      window.clearTimeout(initialUpdate);
      window.clearInterval(timer);
    };
  }, []);

  const effectiveNow = now ?? new Date(0);
  const settingsAreEffective =
    settings !== null && settings.effectiveFrom <= toGameWeek(effectiveNow);
  const targetWindow =
    settings && settingsAreEffective
      ? {
          startMinute: timeToMinute(settings.startTime),
          endMinute: timeToMinute(settings.endTime),
        }
      : null;
  const session =
    targetWindow && now ? findSessionForStart(targetWindow, now) : null;

  function handleSleepStart() {
    const clickedAt = new Date();
    const latest = parseProfileSettings(getProfileSettingsSnapshot());
    const currentSettings = latest.settings;
    const currentSession =
      currentSettings &&
      currentSettings.effectiveFrom <= toGameWeek(clickedAt)
        ? findSessionForStart(
            {
              startMinute: timeToMinute(currentSettings.startTime),
              endMinute: timeToMinute(currentSettings.endTime),
            },
            clickedAt,
          )
        : null;
    if (!TEST_MODE && !currentSession) return;

    setSleepStartedAt(clickedAt);
    setSleepSession(currentSession);
    setResult(null);
  }

  function handleWake() {
  if (!sleepStartedAt) return;

  const testResult =
    process.env.NEXT_PUBLIC_MEASURE_TEST_RESULT;

  if (
    TEST_MODE &&
    (testResult === "ACHIEVED" || testResult === "FAILED")
  ) {
    setResult(testResult);
  } else {
    setResult(
      sleepSession &&
        judgeMeasurement(sleepSession, new Date()) === "ACHIEVED"
        ? "ACHIEVED"
        : "FAILED",
    );
  }

  setSleepStartedAt(null);
  setSleepSession(null);
}

  if (sleepStartedAt) {
    const elapsedSeconds = Math.max(
      0,
      Math.floor(
        ((now?.getTime() ?? sleepStartedAt.getTime()) -
          sleepStartedAt.getTime()) /
          1000,
      ),
    );
    const hours = Math.floor(elapsedSeconds / 3600);
    const minutes = Math.floor((elapsedSeconds % 3600) / 60);
    const seconds = elapsedSeconds % 60;

    return (
      <section aria-live="polite">
        <h1>おやすみ中</h1>
        <Image
          src="/characters/亥_モウシンボア.png"
          alt="眠っているモウシンボア"
          width={320}
          height={320}
        />
        <p>
          継続時間: {String(hours).padStart(2, "0")}:
          {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
        </p>
        <button type="button" onClick={handleWake}>
          起きる
        </button>
      </section>
    );
  }

  if (result) {
    if (result === "ACHIEVED") {
      return (
        <section
          aria-live="polite"
          className="mx-auto w-full max-w-md rounded-2xl border border-amber-300 bg-amber-50 p-8 text-center shadow-lg"
        >
          <p className="text-sm font-bold tracking-widest text-amber-700">
            睡眠目標クリア
          </p>
          <h1 className="mt-2 animate-bounce text-4xl font-black text-amber-950 motion-reduce:animate-none">
            達成！
          </h1>
          <p className="mt-3 text-lg font-semibold text-amber-900">
            目標時間を守れたね！この調子！
          </p>
          <button
            type="button"
            onClick={() => setResult(null)}
            className="mt-4 rounded-lg bg-amber-700 px-5 py-2 font-semibold text-white hover:bg-amber-800"
          >
            計測画面へ戻る
          </button>
        </section>
      );
    }

    return (
      <section
        aria-live="polite"
        className="mx-auto w-full max-w-md rounded-2xl bg-[radial-gradient(circle,_#60a5fa_0%,_#1e3a8a_48%,_#0b1120_100%)] p-8 text-center text-white shadow-xl"
      >
        <p className="mb-3 text-xl font-bold">ざんねん、、、</p>
        <h1 className="text-4xl font-black">未達成</h1>
        <p className="mt-4 animate-pulse text-2xl font-bold motion-reduce:animate-none">
          次、頑張ろう！
        </p>
        <button
          type="button"
          onClick={() => setResult(null)}
          className="mt-6 rounded-lg border border-white/70 px-5 py-2 font-semibold hover:bg-white/10"
        >
          計測画面へ戻る
        </button>
      </section>
    );
  }

  return (
    <section>
      <h1>計測</h1>
      <p style={{ color: "red", fontWeight: "bold" }}>
        TEST_MODE: {String(TEST_MODE)}
      </p>
      {error ? (
        <p role="alert">{error}</p>
      ) : !settings ? (
        <p>プロフィールで目標時間帯を設定してください。</p>
      ) : !settingsAreEffective ? (
        <p>
          目標時刻 {settings.startTime} は {settings.effectiveFrom} から有効です。
        </p>
      ) : (
        <p>目標時刻: {settings.startTime}</p>
      )}
      <button
        type="button"
        onClick={handleSleepStart}
        disabled={!TEST_MODE && !session}
      >
        眠る
      </button>
    </section>
  );
}
