"use client";

import { useState } from "react";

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
  const storageKey = `liked:${slug}`;

  if (!checkedStorage && typeof window !== "undefined") {
    setCheckedStorage(true);
    setLiked(readLiked(storageKey));
  }

  async function handleClick() {
    if (liked || sending) return;
    setSending(true);
    setLiked(true);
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
      } else {
        // 失敗時は押せる状態に戻す（連打防止のため少し待ってから）
        setLiked(false);
        setCount((c) => Math.max(c - 1, 0));
        try {
          localStorage.removeItem(storageKey);
        } catch {
          // 削除できなくても致命的ではない
        }
      }
    } catch {
      setLiked(false);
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
      <svg
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill={liked ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        className={liked ? "text-accent" : "text-ink-sub"}
        aria-hidden="true"
      >
        <path d="M12 21s-7.5-4.6-10-9.1C.3 8.6 1.8 5 5.2 5c1.9 0 3.4 1 4.8 2.7C11.4 6 12.9 5 14.8 5c3.4 0 4.9 3.6 3.2 6.9C19.5 16.4 12 21 12 21z" strokeLinejoin="round" />
      </svg>
      <span>{liked ? "いいねしました" : "いいね"}</span>
      <span aria-hidden="true">・{count}</span>
    </button>
  );
}
