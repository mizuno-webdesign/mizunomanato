"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";

function readLiked(storageKey: string): boolean {
  try {
    return localStorage.getItem(storageKey) === "1";
  } catch {
    // localStorageが使えない環境ではボタンを押せる状態のままにする
    return false;
  }
}

// 記事の「いいね」ボタン。コメント欄は作らず、反応の有無だけ見えるようにする（社長決定 2026-11-30）。
// 押したかどうかは localStorage にだけ記録し、サーバー側ではIPやCookieなど個人を特定する情報は扱わない。
// サーバー側は押していない前提で描画するため、初回描画後にクライアントだけで押下済み状態へ切り替わる
// （SSRとクライアントの不一致を防ぐため、初期値は常にfalseにしている）
export default function LikeButton({ slug, initialCount }: { slug: string; initialCount: number }) {
  const [count, setCount] = useState(initialCount);
  const [liked, setLiked] = useState(false);
  const [checkedStorage, setCheckedStorage] = useState(false);
  const [sending, setSending] = useState(false);
  const [justLiked, setJustLiked] = useState(false);
  const storageKey = `liked:${slug}`;

  if (!checkedStorage && typeof window !== "undefined") {
    setCheckedStorage(true);
    setLiked(readLiked(storageKey));
  }

  async function handleClick() {
    if (liked || sending) return;
    setSending(true);
    setLiked(true);
    setJustLiked(true);
    setCount((c) => c + 1);
    try {
      localStorage.setItem(storageKey, "1");
    } catch {
      // 保存できなくても送信自体は続ける
    }

    try {
      const res = await fetch(`/api/articles/${slug}/like`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        if (typeof data.likeCount === "number") setCount(data.likeCount);
        track("article_like", { location: slug });
      } else {
        // 失敗時は押せる状態に戻す
        setLiked(false);
        setJustLiked(false);
        setCount((c) => Math.max(c - 1, 0));
        try {
          localStorage.removeItem(storageKey);
        } catch {
          // 削除できなくても致命的ではない
        }
      }
    } catch {
      setLiked(false);
      setJustLiked(false);
      setCount((c) => Math.max(c - 1, 0));
      try {
        localStorage.removeItem(storageKey);
      } catch {
        // 削除できなくても致命的ではない
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={liked || sending}
      aria-pressed={liked}
      className="flex items-center gap-2 rounded-full border border-ink-sub/35 px-4 py-2 type-caption text-ink-sub transition-colors duration-150 hover:bg-hover disabled:cursor-default disabled:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {/* アイコン: Tabler Icons「thumb-up」（outline、MIT License）。押した瞬間だけ揺れる */}
      <svg
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill={liked ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`${liked ? "text-accent" : "text-ink-sub"} ${justLiked ? "animate-like-wiggle" : ""}`}
        aria-hidden="true"
        onAnimationEnd={() => setJustLiked(false)}
      >
        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
        <path d="M7 11v8a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1v-7a1 1 0 0 1 1 -1h3a4 4 0 0 0 4 -4v-1a2 2 0 0 1 4 0v5h3a2 2 0 0 1 2 2l-1 5a2 3 0 0 1 -2 2h-7a3 3 0 0 1 -3 -3" />
      </svg>
      <span>{liked ? "いいねしました" : "いいね"}</span>
      <span aria-hidden="true">・{count}</span>
    </button>
  );
}
