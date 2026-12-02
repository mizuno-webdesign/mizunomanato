import { defineField, defineType } from "sanity";

export const article = defineType({
  name: "article",
  title: "記事",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "タイトル",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "スラッグ",
      type: "slug",
      options: { source: "title" },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "excerpt",
      title: "抜粋 / SEO用の説明文",
      description: "一覧ページの抜粋表示と、meta description・OGP説明文に使用されます。",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.required().max(160),
    }),
    defineField({
      name: "mainImage",
      title: "メイン画像（OGP・サムネイル用）",
      type: "image",
      options: { hotspot: true },
      fields: [{ name: "alt", title: "代替テキスト", type: "string" }],
    }),
    defineField({
      name: "body",
      title: "本文",
      type: "array",
      of: [
        {
          type: "block",
          styles: [
            { title: "本文", value: "normal" },
            { title: "見出し2", value: "h2" },
            { title: "見出し3", value: "h3" },
            { title: "引用", value: "blockquote" },
          ],
          lists: [
            { title: "箇条書き", value: "bullet" },
            { title: "番号付き", value: "number" },
          ],
          marks: {
            decorators: [
              { title: "太字", value: "strong" },
              { title: "斜体", value: "em" },
              { title: "コード", value: "code" },
            ],
            annotations: [
              {
                name: "link",
                type: "object",
                title: "リンク",
                fields: [
                  {
                    name: "href",
                    type: "url",
                    title: "URL",
                    validation: (Rule) =>
                      Rule.uri({ scheme: ["http", "https", "mailto"] }),
                  },
                ],
              },
            ],
          },
        },
        {
          type: "image",
          options: { hotspot: true },
          fields: [
            { name: "alt", title: "代替テキスト", type: "string" },
            { name: "caption", title: "キャプション", type: "string" },
          ],
        },
        {
          type: "object",
          name: "callout",
          title: "注釈ボックス",
          fields: [
            {
              name: "kind",
              title: "種類",
              type: "string",
              options: {
                list: [
                  { title: "補足（Note）", value: "note" },
                  { title: "ポイント（Tip）", value: "tip" },
                  { title: "まとめ（チェックリスト）", value: "summary" },
                ],
                layout: "radio",
              },
              initialValue: "note",
              validation: (Rule) => Rule.required(),
            },
            {
              name: "title",
              title: "見出し（省略可）",
              type: "string",
            },
            {
              name: "body",
              title: "内容",
              type: "array",
              of: [
                {
                  type: "block",
                  styles: [{ title: "本文", value: "normal" }],
                  lists: [{ title: "箇条書き", value: "bullet" }],
                  marks: {
                    decorators: [
                      { title: "太字", value: "strong" },
                      { title: "コード", value: "code" },
                    ],
                  },
                },
              ],
            },
          ],
          preview: {
            select: { kind: "kind", title: "title" },
            prepare({ kind, title }) {
              const label =
                kind === "tip" ? "ポイント" : kind === "summary" ? "まとめ" : "補足";
              return { title: `【${label}】${title ?? ""}` };
            },
          },
        },
        {
          type: "object",
          name: "table",
          title: "表",
          fields: [
            {
              name: "rows",
              title: "行",
              type: "array",
              of: [
                {
                  type: "object",
                  name: "row",
                  title: "行",
                  fields: [
                    {
                      name: "cells",
                      title: "セル（左から順に）",
                      type: "array",
                      of: [{ type: "string" }],
                    },
                  ],
                  preview: {
                    select: { cells: "cells" },
                    prepare({ cells }) {
                      return { title: (cells ?? []).join(" / ") };
                    },
                  },
                },
              ],
            },
            {
              name: "hasHeaderRow",
              title: "1行目を見出し行にする",
              type: "boolean",
              initialValue: true,
            },
          ],
          preview: {
            select: { rows: "rows" },
            prepare({ rows }) {
              return { title: `表（${rows?.length ?? 0}行）` };
            },
          },
        },
        {
          type: "object",
          name: "faq",
          title: "FAQアコーディオン",
          fields: [
            {
              name: "items",
              title: "質問と回答",
              type: "array",
              of: [
                {
                  type: "object",
                  name: "faqItem",
                  title: "Q&A",
                  fields: [
                    {
                      name: "question",
                      title: "質問",
                      type: "string",
                      validation: (Rule) => Rule.required(),
                    },
                    {
                      name: "answer",
                      title: "回答",
                      type: "array",
                      of: [
                        {
                          type: "block",
                          styles: [{ title: "本文", value: "normal" }],
                          lists: [{ title: "箇条書き", value: "bullet" }],
                          marks: {
                            decorators: [
                              { title: "太字", value: "strong" },
                              { title: "コード", value: "code" },
                            ],
                          },
                        },
                      ],
                      validation: (Rule) => Rule.required(),
                    },
                  ],
                  preview: {
                    select: { question: "question" },
                    prepare({ question }) {
                      return { title: question };
                    },
                  },
                },
              ],
              validation: (Rule) => Rule.required().min(1),
            },
          ],
          preview: {
            select: { items: "items" },
            prepare({ items }) {
              return { title: `FAQ（${items?.length ?? 0}件）` };
            },
          },
        },
        {
          type: "object",
          name: "compareCards",
          title: "比較カード",
          fields: [
            {
              name: "cards",
              title: "カード",
              type: "array",
              of: [
                {
                  type: "object",
                  name: "compareCard",
                  title: "カード",
                  fields: [
                    {
                      name: "title",
                      title: "見出し",
                      type: "string",
                      validation: (Rule) => Rule.required(),
                    },
                    {
                      name: "icon",
                      title: "アイコン",
                      type: "string",
                      options: {
                        list: [
                          { title: "チェック", value: "check" },
                          { title: "バツ", value: "x" },
                          { title: "人", value: "user" },
                          { title: "複数人", value: "users" },
                          { title: "シールド", value: "shield" },
                          { title: "雷（スピード）", value: "zap" },
                          { title: "工具（カスタマイズ）", value: "tool" },
                          { title: "タグ（価格）", value: "tag" },
                          { title: "時計", value: "clock" },
                          { title: "矢印（成長）", value: "trendingUp" },
                        ],
                      },
                      initialValue: "check",
                      validation: (Rule) => Rule.required(),
                    },
                    {
                      name: "points",
                      title: "箇条書き",
                      type: "array",
                      of: [{ type: "string" }],
                      validation: (Rule) => Rule.required().min(1),
                    },
                  ],
                  preview: {
                    select: { title: "title", icon: "icon" },
                    prepare({ title, icon }) {
                      return { title, subtitle: icon };
                    },
                  },
                },
              ],
              validation: (Rule) => Rule.required().min(2).max(3),
            },
          ],
          preview: {
            select: { cards: "cards" },
            prepare({ cards }) {
              return { title: `比較カード（${cards?.length ?? 0}件）` };
            },
          },
        },
      ],
    }),
    defineField({
      name: "tags",
      title: "タグ",
      description: "自由入力。将来的な絞り込み表示に使用します。",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
    }),
    defineField({
      name: "publishedAt",
      title: "公開日",
      type: "datetime",
      options: { displayTimeZone: "Asia/Tokyo", allowTimeZoneSwitch: false },
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "noindex",
      title: "検索エンジンにインデックスさせない",
      description: "有効にすると、この記事は検索結果に表示されなくなります。",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "likeCount",
      title: "いいね数",
      description: "サイト上の「いいね」ボタンから自動で増える件数。ここで手入力はしない。",
      type: "number",
      initialValue: 0,
      readOnly: true,
    }),
  ],
  orderings: [
    {
      title: "公開日（新しい順）",
      name: "publishedAtDesc",
      by: [{ field: "publishedAt", direction: "desc" }],
    },
  ],
  preview: {
    select: {
      title: "title",
      excerpt: "excerpt",
      media: "mainImage",
      publishedAt: "publishedAt",
    },
    prepare({ title, excerpt, media, publishedAt }) {
      const date = publishedAt
        ? new Date(publishedAt).toLocaleDateString("ja-JP")
        : "未公開";
      return {
        title,
        subtitle: `${date} · ${excerpt ?? ""}`,
        media,
      };
    },
  },
});
