"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";

import {
  ageOptions,
  genderOptions,
  interestOptions,
  ngTagOptions,
  occasionOptions,
  recipientTypeOptions,
} from "@/lib/constants/options";

type FormState = {
  budgetMin: string;
  budgetMax: string;
  recipientType: string;
  gender: string;
  age: string;
  occasion: string;
  interests: string[];
  ngTags: string[];
  trendMode: boolean;
};

const initialState: FormState = {
  budgetMin: "",
  budgetMax: "",
  recipientType: "",
  gender: "any",
  age: "any",
  occasion: "",
  interests: [],
  ngTags: [],
  trendMode: true,
};

export function GiftForm() {
  const router = useRouter();
  const [state, setState] = useState<FormState>(initialState);
  const [isPending, startTransition] = useTransition();

  const toggleSelection = (key: "interests" | "ngTags", value: string) => {
    setState((current) => {
      const selected = current[key].includes(value)
        ? current[key].filter((item) => item !== value)
        : [...current[key], value];

      return {
        ...current,
        [key]: selected,
      };
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const params = new URLSearchParams();
    if (state.budgetMin) {
      params.set("budgetMin", state.budgetMin);
    }
    if (state.budgetMax) {
      params.set("budgetMax", state.budgetMax);
    }
    if (state.recipientType) {
      params.set("recipientType", state.recipientType);
    }
    if (state.gender) {
      params.set("gender", state.gender);
    }
    if (state.age) {
      params.set("age", state.age);
    }
    if (state.occasion) {
      params.set("occasion", state.occasion);
    }
    state.interests.forEach((interest) => params.append("interests", interest));
    state.ngTags.forEach((ngTag) => params.append("ngTags", ngTag));
    params.set("trendMode", String(state.trendMode));

    startTransition(() => {
      router.push(`/results?${params.toString()}`);
    });
  };

  return (
    <form className="space-y-8" onSubmit={handleSubmit}>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-medium">予算下限</span>
          <input
            className="field"
            inputMode="numeric"
            onChange={(event) => setState((current) => ({ ...current, budgetMin: event.target.value }))}
            placeholder="3000"
            value={state.budgetMin}
          />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-medium">予算上限</span>
          <input
            className="field"
            inputMode="numeric"
            onChange={(event) => setState((current) => ({ ...current, budgetMax: event.target.value }))}
            placeholder="5000"
            value={state.budgetMax}
          />
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <label className="space-y-2">
          <span className="text-sm font-medium">相手との関係</span>
          <select
            className="field"
            onChange={(event) => setState((current) => ({ ...current, recipientType: event.target.value }))}
            value={state.recipientType}
          >
            <option value="">指定なし</option>
            {recipientTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium">性別</span>
          <select
            className="field"
            onChange={(event) => setState((current) => ({ ...current, gender: event.target.value }))}
            value={state.gender}
          >
            {genderOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium">年代</span>
          <select
            className="field"
            onChange={(event) => setState((current) => ({ ...current, age: event.target.value }))}
            value={state.age}
          >
            {ageOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium">用途</span>
          <select
            className="field"
            onChange={(event) => setState((current) => ({ ...current, occasion: event.target.value }))}
            value={state.occasion}
          >
            <option value="">指定なし</option>
            {occasionOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">趣味・好み</legend>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {interestOptions.map((option) => {
            const checked = state.interests.includes(option.value);
            return (
              <label
                className={`rounded-2xl border px-4 py-3 transition ${
                  checked
                    ? "border-[color:var(--accent)] bg-[color:var(--accent-soft)] text-[color:var(--accent-deep)]"
                    : "border-[color:var(--line)] bg-white/70"
                }`}
                key={option.value}
              >
                <input
                  checked={checked}
                  className="sr-only"
                  onChange={() => toggleSelection("interests", option.value)}
                  type="checkbox"
                />
                {option.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">NG条件</legend>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ngTagOptions.map((option) => {
            const checked = state.ngTags.includes(option.value);
            return (
              <label
                className={`rounded-2xl border px-4 py-3 transition ${
                  checked ? "border-red-300 bg-red-50 text-red-700" : "border-[color:var(--line)] bg-white/70"
                }`}
                key={option.value}
              >
                <input
                  checked={checked}
                  className="sr-only"
                  onChange={() => toggleSelection("ngTags", option.value)}
                  type="checkbox"
                />
                {option.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <label className="flex items-center justify-between gap-4 rounded-[24px] border border-[color:var(--line)] bg-white/65 px-5 py-4">
        <div>
          <p className="font-medium">トレンド加点を使う</p>
          <p className="text-sm text-[color:var(--muted)]">人気・急上昇などの補助スコアを上乗せします。</p>
        </div>
        <input
          checked={state.trendMode}
          onChange={(event) => setState((current) => ({ ...current, trendMode: event.target.checked }))}
          type="checkbox"
        />
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <button className="button-primary min-w-[220px]" disabled={isPending} type="submit">
          {isPending ? "集計中..." : "おすすめを表示"}
        </button>
        <p className="text-sm text-[color:var(--muted)]">結果は最大10件まで、スコア順で表示されます。</p>
      </div>
    </form>
  );
}
