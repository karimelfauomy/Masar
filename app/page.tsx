"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  LESSON_1_SEED,
  LESSON_1_GROUPS,
  type SeedNode,
} from "@/lib/mastery-graph/seed/lesson-1";
import { MODES, type TeacherMode } from "@/lib/ai/teachers/modes";

type ChatMsg = { role: "user" | "assistant"; content: string };
type MasteryState = Record<string, number>;
type ConversationMap = Record<string, ChatMsg[]>;

const STORAGE_KEY = "masar.lesson1.v1";

export default function Page() {
  const [conversations, setConversations] = useState<ConversationMap>({});
  const [mastery, setMastery] = useState<MasteryState>({});
  const [selectedConcept, setSelectedConcept] = useState<string | null>(null);
  const [mode, setMode] = useState<TeacherMode>("coach");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const data = JSON.parse(raw);
      setConversations(data.conversations ?? {});
      setMastery(data.mastery ?? {});
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ conversations, mastery })
    );
  }, [conversations, mastery]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [conversations, selectedConcept]);

  const currentMessages: ChatMsg[] = selectedConcept
    ? conversations[selectedConcept] ?? []
    : [];

  async function send(text: string) {
    if (!selectedConcept || loading) return;
    const trimmed = text.trim();
    if (!trimmed) return;

    const conceptId = selectedConcept;
    const prev = conversations[conceptId] ?? [];
    const next: ChatMsg[] = [...prev, { role: "user", content: trimmed }];

    setConversations({ ...conversations, [conceptId]: next });
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          conceptId,
          messages: next,
        }),
      });
      const data = await res.json();
      const reply: string = data.reply ?? "حصل خطأ.";
      const assistantMsg: ChatMsg = { role: "assistant", content: reply };

      setConversations((c) => ({
        ...c,
        [conceptId]: [...next, assistantMsg],
      }));

      setMastery((m) => ({
        ...m,
        [conceptId]: Math.min(1, (m[conceptId] ?? 0) + 0.15),
      }));
    } catch {
      const errMsg: ChatMsg = {
        role: "assistant",
        content: "تعذّر الاتصال. جرّب تاني.",
      };
      setConversations((c) => ({
        ...c,
        [conceptId]: [...next, errMsg],
      }));
    } finally {
      setLoading(false);
    }
  }

  function resetAll() {
    if (!confirm("هيمسح كل تقدّمك. متأكد؟")) return;
    localStorage.removeItem(STORAGE_KEY);
    setConversations({});
    setMastery({});
    setSelectedConcept(null);
  }

  const grouped = useMemo(() => {
    const map: Record<string, SeedNode[]> = {};
    for (const g of LESSON_1_GROUPS) map[g] = [];
    for (const node of Object.values(LESSON_1_SEED)) map[node.group].push(node);
    return map;
  }, []);

  const conceptNode = selectedConcept ? LESSON_1_SEED[selectedConcept] : null;

  return (
    <div className="flex h-screen">
      <aside className="w-80 border-l bg-white overflow-y-auto">
        <div className="p-4 border-b">
          <div className="font-bold text-lg">مسار</div>
          <div className="text-xs text-stone-500 mt-1">
            الدرس الأول — العلم بين القانون والضمير
          </div>
        </div>

        <div className="p-3 space-y-4">
          {LESSON_1_GROUPS.map((group) => (
            <div key={group}>
              <div className="text-xs font-semibold text-stone-500 mb-2 px-1">
                {group}
              </div>
              <div className="space-y-1">
                {grouped[group].map((node) => {
                  const m = mastery[node.id] ?? 0;
                  const locked = node.prerequisites.some(
                    (p) => (mastery[p] ?? 0) < 0.75
                  );
                  const selected = selectedConcept === node.id;
                  return (
                    <button
                      key={node.id}
                      onClick={() => !locked && setSelectedConcept(node.id)}
                      disabled={locked}
                      className={`w-full text-right p-2 rounded border text-sm transition ${
                        selected
                          ? "border-amber-500 bg-amber-50"
                          : locked
                          ? "border-stone-200 bg-stone-50 text-stone-400 cursor-not-allowed"
                          : "border-stone-200 hover:border-stone-400 bg-white"
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex-1">
                          <div className="font-medium leading-tight text-xs">
                            {node.titleAr}
                          </div>
                          <div className="h-1 mt-1.5 bg-stone-200 rounded overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 transition-all"
                              style={{ width: `${m * 100}%` }}
                            />
                          </div>
                        </div>
                        <div className="text-xs text-stone-500 shrink-0">
                          {locked ? "🔒" : `${Math.round(m * 100)}%`}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="p-3 border-t">
          <button
            onClick={resetAll}
            className="w-full text-xs text-stone-500 hover:text-red-600 py-1"
          >
            إعادة تعيين التقدم
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col">
        <header className="border-b bg-white p-3 flex items-center gap-3">
          <div className="font-bold">المعلم</div>
          <div className="flex-1" />
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as TeacherMode)}
            className="border rounded px-2 py-1 text-sm bg-white"
          >
            {Object.entries(MODES).map(([k, v]) => (
              <option key={k} value={k}>
                {v.nameAr}
              </option>
            ))}
          </select>
        </header>

        {conceptNode && (
          <div className="px-4 py-2 bg-amber-50 border-b text-sm">
            <span className="text-stone-500">المفهوم:</span>{" "}
            <span className="font-medium">{conceptNode.titleAr}</span>
          </div>
        )}

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
          {!selectedConcept && (
            <div className="text-center text-stone-500 mt-20 text-sm">
              اختر مفهومًا من شجرة الإتقان على اليمين لتبدأ.
            </div>
          )}

          {selectedConcept && currentMessages.length === 0 && (
            <div className="text-center mt-20 space-y-3">
              <div className="text-stone-500 text-sm">
                اضغط لتبدأ الحوار مع {MODES[mode].nameAr}
              </div>
              <button
                onClick={() => send("ابدأ")}
                disabled={loading}
                className="bg-stone-900 text-white px-6 py-2 rounded-lg hover:bg-stone-700 disabled:opacity-40"
              >
                ابدأ
              </button>
            </div>
          )}

          {currentMessages.map((m, i) => (
            <div
              key={i}
              className={`flex ${
                m.role === "user" ? "justify-start" : "justify-end"
              }`}
            >
              <div
                className={`max-w-[75%] p-3 rounded-2xl text-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-stone-900 text-white rounded-tr-sm"
                    : "bg-white border rounded-tl-sm"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-end">
              <div className="bg-white border rounded-2xl rounded-tl-sm p-3 text-sm text-stone-400">
                يفكر...
              </div>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="border-t bg-white p-3 flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              selectedConcept ? "اكتب سؤالك..." : "اختر مفهومًا أولًا"
            }
            disabled={!selectedConcept || loading}
            className="flex-1 border rounded-lg px-3 py-2 text-sm disabled:bg-stone-50"
          />
          <button
            type="submit"
            disabled={!selectedConcept || loading || !input.trim()}
            className="bg-stone-900 text-white px-5 py-2 rounded-lg text-sm disabled:opacity-40"
          >
            أرسل
          </button>
        </form>
      </main>
    </div>
  );
}
