"use client";

import { ArrowLeft, Baby, Check, Download, LoaderCircle, RefreshCw, Search, Trash2, Users, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { INVITATION_ORIGIN } from "@/lib/invitation";
import styles from "./admin.module.css";

type Rsvp = {
  id: string;
  guestName: string;
  attendance: "yes" | "no";
  adultCount: number;
  childCount: number;
  infantCount: number;
  note: string;
  createdAt: number;
};

type Filter = "all" | "yes" | "no";

const dateFormatter = new Intl.DateTimeFormat("mn-MN", {
  timeZone: "Asia/Ulaanbaatar",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function escapeCsv(value: string | number) {
  const text = String(value);
  const cell = typeof value === "string" && /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${cell.replaceAll('"', '""')}"`;
}

export default function AdminDashboard() {
  const [responses, setResponses] = useState<Rsvp[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [deleteTarget, setDeleteTarget] = useState<Rsvp | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const deleteTrigger = useRef<HTMLButtonElement>(null);
  const refreshButton = useRef<HTMLButtonElement>(null);

  const loadResponses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/rsvps", { cache: "no-store" });
      if (!response.ok) throw new Error("request_failed");
      const data = (await response.json()) as { responses: Rsvp[] };
      setResponses(data.responses);
    } catch {
      setError("Хариунуудыг ачаалж чадсангүй. Дахин оролдоно уу.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialLoad = window.setTimeout(() => void loadResponses(), 0);
    return () => window.clearTimeout(initialLoad);
  }, [loadResponses]);

  const stats = useMemo(() => {
    const attending = responses.filter((item) => item.attendance === "yes");
    const adults = attending.reduce((sum, item) => sum + item.adultCount, 0);
    const children = attending.reduce((sum, item) => sum + item.childCount, 0);
    const infants = attending.reduce((sum, item) => sum + item.infantCount, 0);
    return {
      total: responses.length,
      attending: attending.length,
      declined: responses.length - attending.length,
      adults,
      children,
      infants,
      people: adults + children + infants,
    };
  }, [responses]);

  const visibleResponses = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("mn-MN");
    return responses.filter((item) => {
      const matchesFilter = filter === "all" || item.attendance === filter;
      const matchesQuery = !normalized || item.guestName.toLocaleLowerCase("mn-MN").includes(normalized);
      return matchesFilter && matchesQuery;
    });
  }, [filter, query, responses]);

  async function deleteResponse() {
    if (!deleteTarget || deleting) return;

    setDeleting(true);
    setDeleteError(null);
    try {
      const response = await fetch(`/api/admin/rsvps?${new URLSearchParams({ id: deleteTarget.id })}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("request_failed");

      setResponses((current) => current.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch {
      setDeleteError("Хариуг устгаж чадсангүй. Дахин оролдоно уу.");
    } finally {
      setDeleting(false);
    }
  }

  function downloadCsv() {
    const rows = [
      ["Зочны нэр", "Хариу", "Том хүн", "Хүүхэд", "Нярай", "Нийт хүн", "Илгээсэн огноо"],
      ...responses.map((item) => [
        item.guestName,
        item.attendance === "yes" ? "Очно" : "Очихгүй",
        item.adultCount,
        item.childCount,
        item.infantCount,
        item.adultCount + item.childCount + item.infantCount,
        dateFormatter.format(new Date(item.createdAt)),
      ]),
    ];
    const csv = "\ufeff" + rows.map((row) => row.map(escapeCsv).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `uyaral-rsvp-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className={styles.page}>
      <div className={styles.pattern} aria-hidden="true" />
      <div className={styles.shell}>
        <header className={styles.header}>
          <div>
            <a href={INVITATION_ORIGIN} className={styles.back}><ArrowLeft size={16} /> Урилга руу буцах</a>
            <p className={styles.eyebrow}>Г.УЯРАЛЫН ТӨРСӨН ӨДӨР</p>
            <h1>Ирцийн хариу</h1>
            <p className={styles.welcome}>Хамгийн сүүлийн хариуг харахын тулд жагсаалтыг шинэчилнэ үү.</p>
          </div>
          <div className={styles.headerActions}>
            <button ref={refreshButton} onClick={() => void loadResponses()} disabled={loading} className={styles.secondaryButton}>
              <RefreshCw size={17} className={loading ? styles.spin : ""} /> Шинэчлэх
            </button>
            <button onClick={downloadCsv} disabled={!responses.length} className={styles.primaryButton}>
              <Download size={17} /> CSV татах
            </button>
          </div>
        </header>

        <section className={styles.stats} aria-label="Ирцийн тойм">
          <article><span><Users size={20} /></span><p>Нийт хариу</p><strong>{stats.total}</strong><small>гэр бүл / зочин</small></article>
          <article><span><Check size={20} /></span><p>Очно</p><strong>{stats.attending}</strong><small>{stats.people} хүн ирнэ</small></article>
          <article><span><Users size={20} /></span><p>Том хүн</p><strong>{stats.adults}</strong><small>нийт</small></article>
          <article><span><Baby size={20} /></span><p>Хүүхэд</p><strong>{stats.children}</strong><small>3–12 нас</small></article>
          <article><span><Baby size={20} /></span><p>Нярай</p><strong>{stats.infants}</strong><small>0–3 нас</small></article>
          <article><span><X size={20} /></span><p>Очихгүй</p><strong>{stats.declined}</strong><small>хариу</small></article>
        </section>

        <section className={styles.panel}>
          <div className={styles.toolbar}>
            <div className={styles.search}><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Нэрээр хайх…" aria-label="Нэрээр хайх" /></div>
            <div className={styles.filters}>
              {([['all', 'Бүгд'], ['yes', 'Очно'], ['no', 'Очихгүй']] as const).map(([value, label]) => (
                <button key={value} onClick={() => setFilter(value)} className={filter === value ? styles.activeFilter : ""}>{label}</button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className={styles.state}><LoaderCircle className={styles.spin} size={28} /><p>Хариунуудыг ачаалж байна…</p></div>
          ) : error ? (
            <div className={styles.state}><p>{error}</p><button onClick={() => void loadResponses()}>Дахин оролдох</button></div>
          ) : visibleResponses.length === 0 ? (
            <div className={styles.state}><Users size={30} /><p>{responses.length ? "Хайлтад тохирох хариу олдсонгүй." : "Одоогоор ирцийн хариу ирээгүй байна."}</p></div>
          ) : (
            <div className={styles.tableWrap}>
              <table>
                <thead><tr><th>Зочны нэр</th><th>Хариу</th><th>Том хүн</th><th>Хүүхэд</th><th>Нярай</th><th>Нийт</th><th>Илгээсэн</th><th>Үйлдэл</th></tr></thead>
                <tbody>
                  {visibleResponses.map((item) => (
                    <tr key={item.id}>
                      <td data-label="Зочны нэр"><strong>{item.guestName}</strong></td>
                      <td data-label="Хариу"><span className={item.attendance === "yes" ? styles.yesBadge : styles.noBadge}>{item.attendance === "yes" ? <><Check size={13} /> Очно</> : <><X size={13} /> Очихгүй</>}</span></td>
                      <td data-label="Том хүн">{item.adultCount}</td>
                      <td data-label="Хүүхэд">{item.childCount}</td>
                      <td data-label="Нярай">{item.infantCount}</td>
                      <td data-label="Нийт">{item.adultCount + item.childCount + item.infantCount}</td>
                      <td data-label="Илгээсэн"><time dateTime={new Date(item.createdAt).toISOString()}>{dateFormatter.format(new Date(item.createdAt))}</time></td>
                      <td data-label="Үйлдэл">
                        <button
                          type="button"
                          className={styles.deleteButton}
                          aria-label={`“${item.guestName}” нэрээр ирүүлсэн хариуг устгах`}
                          onClick={(event) => {
                            deleteTrigger.current = event.currentTarget;
                            setDeleteError(null);
                            setDeleteTarget(item);
                          }}
                        >
                          <Trash2 size={15} aria-hidden="true" /> Устгах
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}>
          <AlertDialogContent onCloseAutoFocus={(event) => {
            event.preventDefault();
            const trigger = deleteTrigger.current;
            (trigger?.isConnected ? trigger : refreshButton.current)?.focus();
          }}>
            <AlertDialogTitle>Ирцийн хариуг устгах уу?</AlertDialogTitle>
            <AlertDialogDescription>“{deleteTarget?.guestName}” нэрээр ирүүлсэн хариу бүрмөсөн устах болно.</AlertDialogDescription>
            {deleteError && <p className={styles.deleteError} role="alert">{deleteError}</p>}
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deleting}>Болих</AlertDialogCancel>
              <button type="button" className={styles.confirmDelete} disabled={deleting} onClick={() => void deleteResponse()}>
                {deleting ? "Устгаж байна…" : "Устгах"}
              </button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </main>
  );
}
