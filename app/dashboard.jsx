"use client";

import { useEffect, useMemo, useState } from "react";
import CurrentDate from "./current-date";
import { createSupabaseBrowserClient } from "../lib/supabase";

const orderColumns = "id, customer_name, customer_user_id, sewing_type, order_date, status, price, created_at";
const sewingTypeColumns = "id, name, category, description, created_at";
const authUsernameDomain = "akun.jahitku.invalid";

const sewingCatalog = [
  { name: "Kemeja Pria", category: "Atasan", description: "Kemeja formal dan kasual dengan ukuran sesuai badan." },
  { name: "Kemeja Wanita", category: "Atasan", description: "Kemeja wanita dengan pilihan model dan potongan." },
  { name: "Blouse", category: "Atasan", description: "Blouse harian atau formal dengan beragam bahan." },
  { name: "Kebaya", category: "Atasan", description: "Kebaya untuk acara resmi dan kebutuhan khusus." },
  { name: "Celana Panjang", category: "Bawahan", description: "Celana bahan, kerja, dan celana harian." },
  { name: "Rok", category: "Bawahan", description: "Rok pendek, panjang, atau model khusus." },
  { name: "Dress", category: "Busana", description: "Dress pesta, kasual, dan busana acara." },
  { name: "Gamis", category: "Busana", description: "Gamis dengan model dan ukuran sesuai pesanan." },
  { name: "Seragam", category: "Busana", description: "Seragam sekolah, kerja, komunitas, dan keluarga." },
  { name: "Baju Anak", category: "Busana", description: "Pakaian anak dengan ukuran yang nyaman." },
  { name: "Jas", category: "Busana", description: "Jas formal untuk acara, kerja, atau seragam." },
  { name: "Permak", category: "Perbaikan", description: "Perbaikan ukuran, kelim, resleting, dan detail pakaian." },
  { name: "Lainnya", category: "Lainnya", description: "Pesanan khusus sesuai permintaan pelanggan." },
];
const sewingCategories = ["Atasan", "Bawahan", "Busana", "Perbaikan", "Lainnya"];
const manualSewingTypeOption = "__manual_sewing_type__";

function createAuthUsername(username) {
  const normalizedUsername = username.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(normalizedUsername)) {
    throw new Error("Username harus 3–32 karakter: gunakan huruf, angka, titik, garis bawah, atau tanda hubung; karakter pertama harus huruf atau angka.");
  }
  return {
    normalizedUsername,
    authEmail: `${normalizedUsername}@${authUsernameDomain}`,
  };
}

const menuItems = [
  { label: "Beranda", icon: "home" },
  { label: "Data Pesanan", icon: "clipboard" },
  { label: "Pelanggan", icon: "users" },
  { label: "Jenis Jahitan", icon: "scissors" },
  { label: "Laporan", icon: "chart" },
];

const monthOptions = [
  ["01", "Januari"],
  ["02", "Februari"],
  ["03", "Maret"],
  ["04", "April"],
  ["05", "Mei"],
  ["06", "Juni"],
  ["07", "Juli"],
  ["08", "Agustus"],
  ["09", "September"],
  ["10", "Oktober"],
  ["11", "November"],
  ["12", "Desember"],
];

const iconShapes = {
  home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" /></>,
  clipboard: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4.5h6a1 1 0 0 0-1-1.5h-4a1 1 0 0 0-1 1.5ZM8 10h8M8 14h8M8 18h5" /></>,
  users: <><path d="M16 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 20v-1.5a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  scissors: <><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="m8.2 8.2 12.3 12.3M14.5 9.5l6-6M8.2 15.8 12 12" /></>,
  chart: <><path d="M4 20v-6h4v6M10 20V9h4v11M16 20V4h4v16" /><path d="M3 20h18" /></>,
  settings: <><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.7Z" transform="translate(-1 -2)" /></>,
  logout: <><path d="M10 17l5-5-5-5M15 12H3M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  check: <><path d="m5 12 4 4L19 6" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  money: <><path d="M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></>,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" /><circle cx="12" cy="12" r="2.5" /></>,
  bolt: <><path d="m13 2-3 8h7l-6 12 1-9H5l8-11Z" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  chevron: <><path d="m7 10 5 5 5-5" /></>,
  close: <><path d="m18 6-12 12M6 6l12 12" /></>,
  trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" /></>,
  hanger: <><path d="M12 5a2.5 2.5 0 1 1 2.5 2.5c-1.2 0-1.5 1-1.5 2v1M3 16l9-5 9 5-9 5-9-5Z" /><path d="m3 16 9 5 9-5" /></>,
  eyeOff: <><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a14 14 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7a10.7 10.7 0 0 0 4.1-.8" /></>,
};

function Icon({ name, size = 20, className = "" }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconShapes[name]}
    </svg>
  );
}

function SewingIllustration() {
  return (
    <svg className="sewing-illustration" viewBox="0 0 520 230" role="img" aria-label="Ilustrasi mesin jahit, benang, dan manekin">
      <defs>
        <linearGradient id="machine" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#d8c6f4" />
        </linearGradient>
        <linearGradient id="fabric" x1="0" x2="1">
          <stop stopColor="#8645c7" />
          <stop offset="1" stopColor="#ca77d0" />
        </linearGradient>
      </defs>
      <path d="M45 195h445" stroke="#a36bd3" strokeWidth="2" opacity=".45" />
      <path d="M75 143c0-23 16-39 39-39h77V78c0-16 13-29 29-29h63c16 0 29 13 29 29v74H75v-9Z" fill="url(#machine)" stroke="#b09acb" strokeWidth="3" />
      <path d="M218 49V33h57v17M230 32h32" fill="#cab2e7" stroke="#8058a9" strokeWidth="3" strokeLinejoin="round" />
      <path d="M207 58h13v42h-13z" fill="#d7c7eb" stroke="#9e85be" strokeWidth="2" />
      <path d="M220 100h-17l-12 24h29" fill="#f3eff9" stroke="#9e85be" strokeWidth="2" />
      <path d="M190 125v28M81 153h231" stroke="#9879b6" strokeWidth="3" />
      <circle cx="295" cy="91" r="14" fill="#7b42b5" stroke="#a98ac8" strokeWidth="4" />
      <circle cx="295" cy="128" r="8" fill="#d9cae9" stroke="#a98ac8" strokeWidth="3" />
      <rect x="339" y="134" width="21" height="58" rx="6" fill="#e9b88c" stroke="#b88968" strokeWidth="2" />
      <path d="M340 142h19M340 150h19M340 158h19" stroke="#d3976f" />
      <ellipse cx="349.5" cy="134" rx="11" ry="5" fill="#f7dcc1" stroke="#b88968" strokeWidth="2" />
      <rect x="380" y="119" width="25" height="74" rx="7" fill="#8145b4" stroke="#643393" strokeWidth="2" />
      <ellipse cx="392.5" cy="119" rx="12.5" ry="5" fill="#a96ac8" />
      <path d="M91 166h96l-8 17H99zM99 157h90l-4 8H95zM105 148h80l-4 8h-80z" fill="url(#fabric)" />
      <path d="M444 48c-12 0-20 8-20 20v17l-13 25 8 64c2 15 13 25 28 25h34c15 0 26-10 28-25l8-64-13-25V68c0-12-8-20-20-20z" fill="#f5d1b3" stroke="#bc8a77" strokeWidth="2.5" />
      <path d="M445 50c2-13 22-18 25-2M463 50c3-12 23-11 27 1" fill="none" stroke="#8e668d" strokeWidth="3" />
      <path d="M427 105c16 8 43 12 70 0l17 48c-26 20-66 24-98 5z" fill="#7540a5" stroke="#633186" strokeWidth="2" />
      <path d="M454 106c7 21 9 43 9 68M475 106c-7 20-10 43-10 68" fill="none" stroke="#c59be0" strokeWidth="2" />
      <path d="M85 65c31-28 55-24 80-1M82 75c31-25 55-22 78 0" fill="none" stroke="#d996cf" strokeWidth="3" strokeLinecap="round" />
      <path d="M350 71c15-12 31-13 45 0M350 80c15-12 31-13 45 0" fill="none" stroke="#ad63c3" strokeWidth="3" strokeLinecap="round" />
      <path d="M65 193c13-14 25-13 39 0M65 199c13-14 25-13 39 0" fill="none" stroke="#b991dc" strokeWidth="2" />
      <path d="M32 36c13-17 33-15 44-1-11 14-31 16-44 1Zm24-19v37" fill="none" stroke="#b87be0" strokeWidth="2" strokeDasharray="4 5" />
    </svg>
  );
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID").format(amount);
}

function getOrderCode(id) {
  return `PJ-${id.slice(0, 8).toUpperCase()}`;
}

function mapDatabaseOrder(row) {
  const [year, month, day] = row.order_date.split("-");
  return {
    id: row.id,
    code: getOrderCode(row.id),
    customer: row.customer_name,
    customerUserId: row.customer_user_id,
    type: row.sewing_type,
    rawDate: row.order_date,
    date: `${day}/${month}/${year}`,
    status: row.status,
    price: Number(row.price),
  };
}

function getOrderMonth(order) {
  const [, month, year] = order.date.split("/");
  return `${year}-${month}`;
}

function MonthlyReport({ orders, reportMonth, onMonthChange, onExport }) {
  const monthlyOrders = orders.filter((order) => getOrderMonth(order) === reportMonth);
  const completedOrders = monthlyOrders.filter((order) => order.status === "Selesai");
  const processingOrders = monthlyOrders.filter((order) => order.status === "Dalam Proses");
  const realizedRevenue = completedOrders.reduce((total, order) => total + order.price, 0);
  const [yearText, monthText] = reportMonth.split("-");
  const year = Number(yearText) || 2026;
  const monthNumber = Number(monthText) || 12;
  const monthTitle = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, monthNumber - 1, 1)));
  const yearOptions = Array.from({ length: 7 }, (_, index) => String(year - 3 + index));
  const monthlyCounts = Array.from({ length: 12 }, (_, index) => {
    const month = String(index + 1).padStart(2, "0");
    const count = orders.filter((order) => getOrderMonth(order) === `${year}-${month}`).length;
    const label = new Intl.DateTimeFormat("id-ID", {
      month: "short",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(year, index, 1))).replace(".", "");
    return { month, label, count };
  });
  const maxCount = Math.max(1, ...monthlyCounts.map((item) => item.count));
  const typeSummary = Object.values(monthlyOrders.reduce((summary, order) => {
    const entry = summary[order.type] || { type: order.type, count: 0, revenue: 0 };
    entry.count += 1;
    if (order.status === "Selesai") entry.revenue += order.price;
    summary[order.type] = entry;
    return summary;
  }, {})).sort((first, second) => second.count - first.count);

  return (
    <section className="report-view" aria-labelledby="report-title">
      <div className="report-heading">
        <div>
          <span className="eyebrow">RINGKASAN USAHA</span>
          <h2 id="report-title">Rekap Bulanan</h2>
          <p>Pantau pesanan dan pendapatan JahitKu setiap bulan.</p>
        </div>
        <div className="report-tools">
          <label htmlFor="report-month">Pilih periode laporan</label>
          <div className="report-period-selects">
            <select
              id="report-month"
              aria-label="Bulan laporan"
              value={reportMonth.slice(5, 7)}
              onChange={(event) => onMonthChange(`${yearText}-${event.target.value}`)}
            >
              {monthOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            <select
              aria-label="Tahun laporan"
              value={yearText}
              onChange={(event) => onMonthChange(`${event.target.value}-${reportMonth.slice(5, 7)}`)}
            >
              {yearOptions.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </div>
          <button className="button button-primary export-button" type="button" onClick={() => onExport(reportMonth, monthlyOrders)} disabled={monthlyOrders.length === 0}>
            <Icon name="chart" size={17} /> Unduh CSV
          </button>
        </div>
      </div>

      <div className="report-stats">
        <article className="report-stat report-stat-purple">
          <span><Icon name="clipboard" size={20} /></span>
          <div><p>Total Pesanan</p><strong>{monthlyOrders.length}</strong><small>pesanan pada {monthTitle}</small></div>
        </article>
        <article className="report-stat report-stat-green">
          <span><Icon name="check" size={20} /></span>
          <div><p>Pesanan Selesai</p><strong>{completedOrders.length}</strong><small>dari {monthlyOrders.length} pesanan</small></div>
        </article>
        <article className="report-stat report-stat-orange">
          <span><Icon name="clock" size={20} /></span>
          <div><p>Dalam Proses</p><strong>{processingOrders.length}</strong><small>belum diselesaikan</small></div>
        </article>
        <article className="report-stat report-stat-pink">
          <span><Icon name="money" size={20} /></span>
          <div><p>Pendapatan Terealisasi</p><strong>Rp {formatCurrency(realizedRevenue)}</strong><small>dari pesanan selesai</small></div>
        </article>
      </div>

      <article className="panel report-chart-panel">
        <div className="report-panel-heading">
          <div><span className="report-panel-icon"><Icon name="chart" size={19} /></span><div><h3>Jumlah Pesanan per Bulan</h3><p>Rekap tahun {year}</p></div></div>
          <span className="chart-total">{monthlyCounts.reduce((total, item) => total + item.count, 0)} pesanan</span>
        </div>
        <div className="monthly-chart" role="group" aria-label={`Jumlah pesanan setiap bulan pada tahun ${year}`}>
          {monthlyCounts.map((item) => {
            const isSelected = item.month === reportMonth.slice(5, 7);
            return (
              <button
                className={`month-column ${isSelected ? "selected" : ""}`}
                key={item.month}
                type="button"
                aria-label={`${item.label}: ${item.count} pesanan. Pilih bulan ini`}
                aria-pressed={isSelected}
                onClick={() => onMonthChange(`${year}-${item.month}`)}
              >
                <span className="month-count">{item.count || ""}</span>
                <span className="month-bar-track"><span className="month-bar" style={{ height: `${item.count ? Math.max(10, item.count / maxCount * 100) : 4}%` }} /></span>
                <span className="month-label">{item.label}</span>
              </button>
            );
          })}
        </div>
      </article>

      <div className="report-details-grid">
        <article className="panel report-orders-panel">
          <div className="panel-heading"><div><Icon name="clipboard" size={19} /><h2>Rincian Pesanan · {monthTitle}</h2></div></div>
          <div className="table-scroll">
            <table className="report-table">
              <thead><tr><th>No. Pesanan</th><th>Pelanggan</th><th>Jenis Jahitan</th><th>Tanggal</th><th>Status</th><th>Biaya</th></tr></thead>
              <tbody>
                {monthlyOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="order-id">#{order.code}</td>
                    <td className="customer-name">{order.customer}</td>
                    <td>{order.type}</td>
                    <td>{order.date}</td>
                    <td><span className={`status-badge ${order.status === "Selesai" ? "status-done" : order.status === "Dalam Proses" ? "status-progress" : "status-waiting"}`}>{order.status}</span></td>
                    <td>Rp {formatCurrency(order.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {monthlyOrders.length === 0 && <p className="empty-state">Tidak ada pesanan pada {monthTitle}.</p>}
          </div>
          {monthlyOrders.length > 0 && (
            <div className="report-table-total"><span>Pendapatan dari pesanan selesai</span><strong>Rp {formatCurrency(realizedRevenue)}</strong></div>
          )}
        </article>

        <article className="panel type-summary-panel">
          <div className="report-panel-heading compact"><div><span className="report-panel-icon"><Icon name="scissors" size={19} /></span><div><h3>Jenis Jahitan</h3><p>Rincian pada {monthTitle}</p></div></div></div>
          {typeSummary.length > 0 ? (
            <div className="type-summary-list">
              {typeSummary.map((item) => (
                <div className="type-summary-row" key={item.type}>
                  <span className="type-dot" aria-hidden="true" />
                  <div><strong>{item.type}</strong><small>{item.count} pesanan · selesai Rp {formatCurrency(item.revenue)}</small></div>
                  <span className="type-count">{item.count}</span>
                </div>
              ))}
            </div>
          ) : <p className="empty-state">Belum ada data untuk diringkas.</p>}
          <p className="report-note">Pendapatan terealisasi hanya menghitung pesanan berstatus selesai.</p>
        </article>
      </div>
      <p className="report-footnote">Rekap dihitung dari pesanan pada akun Supabase yang sedang masuk.</p>
    </section>
  );
}

function CustomerDirectory({ orders, onSelectOrder, onDeleteCustomer, deletingCustomerKey }) {
  const [search, setSearch] = useState("");
  const customers = Object.values(orders.reduce((groups, order) => {
    const normalizedName = order.customer.trim().toLocaleLowerCase("id-ID");
    const key = order.customerUserId ? `account:${order.customerUserId}` : `name:${normalizedName}`;
    const customer = groups[key] || {
      key,
      name: order.customer.trim(),
      customerUserId: order.customerUserId || null,
      orderCount: 0,
      completedCount: 0,
      completedRevenue: 0,
      latestOrder: order,
      orders: [],
    };
    customer.orderCount += 1;
    customer.orders.push(order);
    if (order.status === "Selesai") {
      customer.completedCount += 1;
      customer.completedRevenue += order.price;
    }
    if (order.rawDate > (customer.latestOrder.rawDate || "")) customer.latestOrder = order;
    groups[key] = customer;
    return groups;
  }, {})).sort((first, second) => first.name.localeCompare(second.name, "id"));
  const filteredCustomers = customers.filter((customer) => customer.name.toLocaleLowerCase("id-ID").includes(search.trim().toLocaleLowerCase("id-ID")));

  return (
    <section className="directory-view" aria-labelledby="customers-title">
      <div className="directory-heading">
        <div>
          <span className="eyebrow">DATA PELANGGAN</span>
          <h2 id="customers-title">Daftar Pelanggan</h2>
          <p>Nama pelanggan dirangkum dari pesanan pada akun Anda.</p>
        </div>
        <label className="directory-search">
          <span className="sr-only">Cari nama pelanggan</span>
          <Icon name="users" size={18} />
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama pelanggan..." />
        </label>
      </div>
      <div className="directory-summary">
        <span className="directory-summary-icon"><Icon name="users" size={21} /></span>
        <div><strong>{customers.length}</strong><span>pelanggan terdaftar</span></div>
        <span className="directory-summary-caption">{orders.length} pesanan tercatat</span>
      </div>
      <article className="panel directory-panel">
        <div className="panel-heading">
          <div><Icon name="users" size={20} /><h2>Pelanggan Anda</h2></div>
          <span className="directory-count">{filteredCustomers.length} nama</span>
        </div>
        {filteredCustomers.length > 0 ? (
          <div className="table-scroll">
            <table className="directory-table">
              <thead><tr><th>Nama Pelanggan</th><th>Total Pesanan</th><th>Selesai</th><th>Pendapatan Selesai</th><th>Pesanan Terakhir</th><th>Aksi</th></tr></thead>
              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.key}>
                    <td><span className="customer-avatar">{customer.name.trim().charAt(0).toLocaleUpperCase("id-ID")}</span><span className="customer-name">{customer.name}</span></td>
                    <td>{customer.orderCount}</td>
                    <td>{customer.completedCount}</td>
                    <td>Rp {formatCurrency(customer.completedRevenue)}</td>
                    <td>{customer.latestOrder.date}</td>
                    <td>
                      <div className="customer-row-actions">
                        <button className="view-button" type="button" aria-label={`Lihat pesanan terakhir ${customer.name}`} onClick={() => onSelectOrder(customer.latestOrder)}><Icon name="eye" size={16} /></button>
                        <button
                          className="customer-delete-button"
                          type="button"
                          aria-label={`Hapus data pelanggan ${customer.name}`}
                          title={`Hapus data ${customer.name}`}
                          disabled={deletingCustomerKey === customer.key}
                          onClick={() => onDeleteCustomer(customer)}
                        >
                          <Icon name="trash" size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty-state">{search ? `Pelanggan "${search}" tidak ditemukan.` : "Belum ada data pelanggan. Tambahkan pesanan untuk mulai mencatat pelanggan."}</p>
        )}
      </article>
    </section>
  );
}

function SewingTypeDirectory({ orders, sewingTypes, isLoading, loadError, onAdd, onRetry, onDelete, deletingSewingTypeId }) {
  const [category, setCategory] = useState("Semua");
  const savedTypes = sewingTypes.map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category,
    description: item.description || "Jenis jahitan tambahan untuk pesanan pelanggan.",
  }));
  const availableTypes = [...sewingCatalog, ...savedTypes];
  const categories = ["Semua", ...new Set(availableTypes.map((item) => item.category))];
  const visibleTypes = category === "Semua"
    ? availableTypes
    : availableTypes.filter((item) => item.category === category);

  return (
    <section className="directory-view" aria-labelledby="sewing-types-title">
      <div className="directory-heading">
        <div>
          <span className="eyebrow">KATALOG LAYANAN</span>
          <h2 id="sewing-types-title">Jenis Jahitan</h2>
          <p>Pilih kategori untuk melihat layanan jahit yang tersedia.</p>
        </div>
        <div className="sewing-type-actions">
          <div className="directory-summary sewing-summary">
            <span className="directory-summary-icon"><Icon name="scissors" size={21} /></span>
            <div><strong>{availableTypes.length}</strong><span>jenis layanan</span></div>
          </div>
          <button className="button button-primary add-sewing-type-button" type="button" onClick={onAdd}>
            <Icon name="plus" size={18} /> Tambah Jenis Jahitan
          </button>
        </div>
      </div>
      {loadError && (
        <div className="database-error sewing-type-error" role="alert">
          <p>Jenis jahitan tersimpan tidak dapat dimuat. Pastikan tabel <code>sewing_types</code> sudah dibuat dengan menjalankan SQL terbaru dari <code>supabase/schema.sql</code>. {loadError}</p>
          <button type="button" onClick={onRetry}>Coba Lagi</button>
        </div>
      )}
      {isLoading && <p className="database-status" role="status">Memuat jenis jahitan dari Supabase...</p>}
      <div className="category-filters" aria-label="Filter kategori jahitan">
        {categories.map((item) => (
          <button
            className={`category-filter ${category === item ? "selected" : ""}`}
            key={item}
            type="button"
            aria-pressed={category === item}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="sewing-type-grid">
        {visibleTypes.map((item) => {
          const typeOrders = orders.filter((order) => order.type.toLocaleLowerCase("id-ID") === item.name.toLocaleLowerCase("id-ID"));
          const completedRevenue = typeOrders
            .filter((order) => order.status === "Selesai")
            .reduce((total, order) => total + order.price, 0);
          return (
            <article className={`sewing-type-card ${item.id ? "custom-sewing-type-card" : ""}`} key={item.name}>
              <div className="sewing-type-card-top">
                <span className="sewing-type-icon"><Icon name="scissors" size={21} /></span>
                <div className="sewing-type-card-actions">
                  <span className="sewing-type-category">{item.category}</span>
                  {item.id && (
                    <button
                      className="sewing-type-delete"
                      type="button"
                      aria-label={`Hapus jenis jahitan ${item.name}`}
                      title={`Hapus ${item.name} dari katalog`}
                      disabled={deletingSewingTypeId === item.id}
                      onClick={() => onDelete(item)}
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  )}
                </div>
              </div>
              <h3>{item.name}</h3>
              <p>{item.description}</p>
              <div className="sewing-type-stats">
                <span>{typeOrders.length} pesanan</span>
                <span>Rp {formatCurrency(completedRevenue)} selesai</span>
              </div>
            </article>
          );
        })}
      </div>
      <p className="report-footnote">Pilih salah satu jenis jahitan saat menambahkan pesanan baru.</p>
    </section>
  );
}

function SewingTypeModal({ onClose, onSave }) {
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setSaveError("");
    setIsSaving(true);
    onSave({
      name: String(formData.get("name") || "").trim(),
      category: formData.get("category"),
      description: String(formData.get("description") || "").trim(),
    }).catch((error) => {
      setSaveError(error instanceof Error ? error.message : "Jenis jahitan tidak berhasil disimpan.");
    }).finally(() => setIsSaving(false));
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="sewing-type-modal-title">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">KATALOG LAYANAN</span>
            <h2 id="sewing-type-modal-title">Tambah Jenis Jahitan</h2>
            <p>Jenis ini akan tersimpan di Supabase dan tersedia di formulir pesanan.</p>
          </div>
          <button className="icon-button close-button" type="button" onClick={onClose} aria-label="Tutup">
            <Icon name="close" />
          </button>
        </div>
        <form className="order-form" onSubmit={handleSubmit}>
          <label>
            Nama jenis jahitan
            <input name="name" maxLength={80} placeholder="Contoh: Kebaya kutubaru" required autoFocus />
          </label>
          <label>
            Kategori
            <select name="category" defaultValue="Lainnya" required>
              {sewingCategories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label>
            Deskripsi (opsional)
            <textarea name="description" rows={3} maxLength={240} placeholder="Jelaskan layanan atau model jahitan." />
          </label>
          {saveError && <p className="form-error" role="alert">{saveError}</p>}
          <div className="modal-actions">
            <button type="button" className="button button-quiet" onClick={onClose} disabled={isSaving}>Batal</button>
            <button type="submit" className="button button-primary" disabled={isSaving}>
              <Icon name="plus" size={18} /> {isSaving ? "Menyimpan..." : "Simpan Jenis Jahitan"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function OrderModal({ onClose, onSave, sewingTypes }) {
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [selectedSewingType, setSelectedSewingType] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const manualType = formData.get("manualType");
    const sewingType = selectedSewingType === manualSewingTypeOption
      ? String(manualType || "").trim()
      : selectedSewingType;
    setSaveError("");
    setIsSaving(true);
    onSave({
      customer: formData.get("customer").trim(),
      customerUsername: String(formData.get("customerUsername") || "").trim(),
      type: sewingType,
      rawDate: formData.get("date"),
      status: formData.get("status"),
      price: Number(formData.get("price")),
    }).catch((error) => {
      setSaveError(error instanceof Error ? error.message : "Pesanan tidak berhasil disimpan.");
    }).finally(() => setIsSaving(false));
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">PESANAN BARU</span>
            <h2 id="modal-title">Tambah Pesanan</h2>
            <p>Lengkapi detail jahitan pelanggan.</p>
          </div>
          <button className="icon-button close-button" type="button" onClick={onClose} aria-label="Tutup">
            <Icon name="close" />
          </button>
        </div>
        <form className="order-form" onSubmit={handleSubmit}>
          <label>
            Nama pelanggan
            <input name="customer" placeholder="Contoh: Siti Nurhaliza" required autoFocus />
          </label>
          <label>
            Username akun pelanggan (opsional)
            <input name="customerUsername" minLength={3} maxLength={32} placeholder="Masukkan username akun pelanggan" />
            <small>Isi agar pelanggan dapat melihat status pesanan ini setelah masuk.</small>
          </label>
          <label>
            Jenis jahitan
            <select
              name="type"
              value={selectedSewingType}
              onChange={(event) => setSelectedSewingType(event.target.value)}
              required
            >
              <option value="" disabled>Pilih jenis jahitan</option>
              {sewingTypes.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}
              <option value={manualSewingTypeOption}>+ Isi jenis jahitan secara manual</option>
            </select>
          </label>
          {selectedSewingType === manualSewingTypeOption && (
            <label>
              Nama jenis jahitan
              <input name="manualType" maxLength={80} placeholder="Contoh: Kebaya kutubaru" required autoFocus />
            </label>
          )}
          <div className="form-row">
            <label>
              Tanggal pesanan
              <input name="date" type="date" required />
            </label>
            <label>
              Biaya jahit (Rp)
              <input name="price" type="number" min="0" step="1000" placeholder="250000" required />
            </label>
          </div>
          <label>
            Status pesanan
            <select name="status" defaultValue="Menunggu">
              <option>Menunggu</option>
              <option>Dalam Proses</option>
              <option>Selesai</option>
            </select>
          </label>
          {saveError && <p className="form-error" role="alert">{saveError}</p>}
          <div className="modal-actions">
            <button type="button" className="button button-quiet" onClick={onClose} disabled={isSaving}>Batal</button>
            <button type="submit" className="button button-primary" disabled={isSaving}>
              <Icon name="plus" size={18} /> {isSaving ? "Menyimpan..." : "Simpan Pesanan"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function OrderStatusForm({ order, onSave }) {
  const [status, setStatus] = useState(order.status);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (status === order.status) return;
    if (status === "Selesai" && !window.confirm("Pastikan jahitan sudah selesai dan diperiksa sebelum mengonfirmasi status ini.")) return;

    setSaveError("");
    setIsSaving(true);
    try {
      await onSave(order.id, status);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Status pesanan gagal diperbarui.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="status-update-form" onSubmit={handleSubmit}>
      <label htmlFor="order-status">Verifikasi status pesanan</label>
      <select id="order-status" value={status} onChange={(event) => setStatus(event.target.value)} disabled={isSaving}>
        <option>Menunggu</option>
        <option>Dalam Proses</option>
        <option>Selesai</option>
      </select>
      <p>{status === "Selesai" ? "Pastikan hasil jahitan telah diperiksa sebelum menandai selesai." : "Perbarui status sesuai proses pengerjaan saat ini."}</p>
      {saveError && <p className="form-error" role="alert">{saveError}</p>}
      <button className="button button-primary" type="submit" disabled={isSaving || status === order.status}>
        {isSaving ? "Menyimpan..." : status === "Selesai" ? "Verifikasi & Tandai Selesai" : "Simpan Perubahan Status"}
      </button>
    </form>
  );
}

function OrderCustomerLinkForm({ order, onSave }) {
  const [username, setUsername] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setSaveError("");
    setIsSaving(true);
    try {
      await onSave(order.id, username.trim());
      setUsername("");
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Akun pelanggan gagal ditautkan.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className="status-update-form customer-link-form" onSubmit={handleSubmit}>
      <label htmlFor="order-customer-username">Akun pelanggan</label>
      <p>{order.customerUserId ? "Pesanan ini sudah tertaut. Masukkan username lain untuk mengganti tautan." : "Belum tertaut. Pelanggan hanya dapat melihat pesanan yang terhubung ke akunnya."}</p>
      <input
        id="order-customer-username"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
        autoComplete="off"
        minLength={3}
        maxLength={32}
        placeholder="Username akun pelanggan"
        required
      />
      {saveError && <p className="form-error" role="alert">{saveError}</p>}
      <button className="button button-primary" type="submit" disabled={isSaving || !username.trim()}>
        {isSaving ? "Menghubungkan..." : order.customerUserId ? "Perbarui Tautan Akun" : "Tautkan Akun Pelanggan"}
      </button>
    </form>
  );
}

function CustomerStatusPortal({ username, orders, isLoading, loadError, onRetry, onSignOut, toast }) {
  return (
    <main className="customer-portal-screen">
      <header className="customer-portal-header">
        <div className="auth-brand" aria-label="JahitKu">
          <Icon name="hanger" size={43} />
          <span>JahitKu</span>
        </div>
        <div className="customer-portal-account">
          <span>{username}</span>
          <button type="button" className="button button-quiet" onClick={onSignOut}>Keluar</button>
        </div>
      </header>
      <section className="customer-portal-content">
        <span className="eyebrow">PORTAL PELANGGAN</span>
        <h1>Status Pesanan Saya</h1>
        <p>Pantau perkembangan pesanan jahitan Anda.</p>
        {loadError && (
          <div className="database-error" role="alert">
            <p>Pesanan tidak dapat dimuat: {loadError}</p>
            <button type="button" onClick={onRetry}>Coba Lagi</button>
          </div>
        )}
        {isLoading && <p className="database-status" role="status">Memuat status pesanan...</p>}
        {!isLoading && !loadError && orders.length === 0 && (
          <p className="empty-state customer-portal-empty">Belum ada pesanan yang ditautkan ke akun ini. Berikan username Anda kepada admin agar pesanan dapat dihubungkan.</p>
        )}
        <div className="customer-order-list">
          {orders.map((order) => (
            <article className="customer-order-card" key={order.id}>
              <div className="customer-order-heading">
                <span className="eyebrow">KODE PESANAN</span>
                <strong>#{order.code}</strong>
              </div>
              <dl>
                <div><dt>Jenis jahitan</dt><dd>{order.type}</dd></div>
                <div><dt>Tanggal pesanan</dt><dd>{order.date}</dd></div>
              </dl>
              <div className={`customer-order-status ${order.status === "Selesai" ? "status-done" : order.status === "Dalam Proses" ? "status-progress" : "status-waiting"}`}>
                <span>Status pesanan</span><strong>{order.status}</strong>
              </div>
            </article>
          ))}
        </div>
      </section>
      {toast && <div className="toast-message" role="status">{toast}</div>}
    </main>
  );
}

function SupabaseSetupScreen() {
  return (
    <main className="connection-screen">
      <section className="connection-card">
        <div className="connection-icon"><Icon name="settings" size={27} /></div>
        <span className="eyebrow">KONFIGURASI DATABASE</span>
        <h1>Hubungkan JahitKu ke Supabase</h1>
        <p>Tambahkan URL project dan publishable key Supabase di file <code>.env.local</code>, lalu mulai ulang server.</p>
        <div className="setup-checklist">
          <strong>Langkah berikutnya</strong>
          <ol>
            <li>Buat project di Supabase.</li>
            <li>Jalankan SQL dari <code>supabase/schema.sql</code> di SQL Editor.</li>
            <li>Salin URL project dan publishable key ke <code>.env.local</code>.</li>
          </ol>
        </div>
        <p className="setup-warning">Gunakan publishable key saja. Jangan masukkan secret key atau service role key ke aplikasi browser.</p>
      </section>
    </main>
  );
}

function SupabaseAuthPanel({ supabase, authError, setAuthError }) {
  const [mode, setMode] = useState("signin");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setAuthError("");
    setAuthMessage("");
    setIsSubmitting(true);

    try {
      const { normalizedUsername, authEmail } = createAuthUsername(username);
      const result = mode === "signup"
        ? await supabase.auth.signUp({
          email: authEmail,
          password,
          options: { data: { username: normalizedUsername } },
        })
        : await supabase.auth.signInWithPassword({ email: authEmail, password });

      if (result.error) {
        const errorMessage = result.error.message.toLowerCase();
        if (mode === "signup" && (
          ["email_exists", "user_already_exists"].includes(result.error.code) ||
          errorMessage.includes("already registered") ||
          errorMessage.includes("already been registered")
        )) {
          setAuthError("Username tersebut sudah digunakan. Pilih username lain.");
        } else if (mode === "signin" && (
          result.error.code === "invalid_credentials" ||
          errorMessage.includes("invalid login credentials")
        )) {
          setAuthError("Username atau kata sandi salah.");
        } else {
          setAuthError(result.error.message
            .replaceAll(authEmail, normalizedUsername)
            .replaceAll(authUsernameDomain, "akun"));
        }
      } else if (mode === "signup") {
        setAuthMessage(result.data.session
          ? "Akun berhasil dibuat. Anda sudah masuk."
          : "Akun dibuat, tetapi Supabase masih meminta konfirmasi email. Nonaktifkan Confirm email di pengaturan autentikasi Supabase agar pendaftaran username dapat digunakan.");
      }
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Tidak dapat menghubungi Supabase.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    setShowPassword(false);
    setAuthError("");
    setAuthMessage("");
  }

  return (
    <main className="connection-screen auth-screen">
      <section className="connection-card auth-card">
        <div className="auth-brand" aria-label="JahitKu">
          <Icon name="hanger" size={52} />
          <span>JahitKu</span>
        </div>
        <h1>{mode === "signin" ? "Selamat Datang Kembali!" : "Daftar akun pelanggan"}</h1>
        <p>{mode === "signin" ? "Masuk ke akun Anda untuk melanjutkan" : "Buat akun untuk memantau status pesanan."}</p>
        <div className="auth-tabs" aria-label="Pilih tindakan akun">
          <button className={mode === "signin" ? "selected" : ""} type="button" aria-pressed={mode === "signin"} onClick={() => changeMode("signin")}>Masuk</button>
          <button className={mode === "signup" ? "selected" : ""} type="button" aria-pressed={mode === "signup"} onClick={() => changeMode("signup")}>Daftar pelanggan</button>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Username
            <span className="auth-input-wrap">
              <Icon name="user" size={18} className="auth-field-icon" />
              <input
                type="text"
                name="username"
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Masukkan username"
                minLength={3}
                maxLength={32}
                title="3–32 karakter: huruf, angka, titik, garis bawah, atau tanda hubung."
                required
              />
            </span>
          </label>
          <label>
            Kata sandi
            <span className="password-input-wrap auth-input-wrap">
              <Icon name="lock" size={18} className="auth-field-icon" />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={6}
                placeholder="Masukkan kata sandi"
                required
              />
              <button
                className="password-visibility-button"
                type="button"
                aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                <Icon name={showPassword ? "eyeOff" : "eye"} size={19} />
              </button>
            </span>
          </label>
          {authError && <p className="form-error" role="alert">{authError}</p>}
          {authMessage && <p className="form-success" role="status">{authMessage}</p>}
          <button className="button button-primary auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Memproses..." : mode === "signin" ? "Masuk" : "Daftar"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default function Dashboard() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [orders, setOrders] = useState([]);
  const [ordersOwnerId, setOrdersOwnerId] = useState(null);
  const [ordersLoadError, setOrdersLoadError] = useState(null);
  const [ordersRefreshKey, setOrdersRefreshKey] = useState(0);
  const [sewingTypes, setSewingTypes] = useState([]);
  const [sewingTypesOwnerId, setSewingTypesOwnerId] = useState(null);
  const [sewingTypesLoadError, setSewingTypesLoadError] = useState(null);
  const [sewingTypesRefreshKey, setSewingTypesRefreshKey] = useState(0);
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState("");
  const [accountProfile, setAccountProfile] = useState(null);
  const [profileOwnerId, setProfileOwnerId] = useState(null);
  const [profileLoadError, setProfileLoadError] = useState(null);
  const [profileRefreshKey, setProfileRefreshKey] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isSewingTypeModalOpen, setIsSewingTypeModalOpen] = useState(false);
  const [deletingSewingTypeId, setDeletingSewingTypeId] = useState(null);
  const [deletingCustomerKey, setDeletingCustomerKey] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [activeMenu, setActiveMenu] = useState("Beranda");
  const [activeView, setActiveView] = useState("dashboard");
  const [reportMonth, setReportMonth] = useState("2026-12");
  const [toast, setToast] = useState("");
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const userId = session?.user?.id;

  useEffect(() => {
    if (!supabase) return undefined;
    let isMounted = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return;
      setSession(nextSession);
      setAuthReady(true);
      setAuthError("");
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!isMounted) return;
      if (error) setAuthError(error.message);
      setSession(data.session);
      setAuthReady(true);
    }).catch((error) => {
      if (!isMounted) return;
      setAuthError(error instanceof Error ? error.message : "Tidak dapat memeriksa sesi Supabase.");
      setAuthReady(true);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  useEffect(() => {
    if (!supabase || !userId) return undefined;
    let isCurrentRequest = true;

    async function loadAccountProfile() {
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("user_id, username, account_role")
          .eq("user_id", userId)
          .maybeSingle();

        if (!isCurrentRequest) return;
        if (error) throw new Error(error.message);
        if (!data) throw new Error("Profil akun tidak ditemukan. Pastikan SQL terbaru sudah dijalankan di Supabase.");

        setAccountProfile(data);
        setProfileOwnerId(userId);
        setProfileLoadError(null);
      } catch (error) {
        if (!isCurrentRequest) return;
        setProfileLoadError({
          userId,
          message: error instanceof Error ? error.message : "Tidak dapat memuat profil akun dari Supabase.",
        });
      }
    }

    loadAccountProfile();
    return () => {
      isCurrentRequest = false;
    };
  }, [supabase, userId, profileRefreshKey]);

  useEffect(() => {
    if (!supabase || !userId || profileOwnerId !== userId || !accountProfile) return undefined;
    let isCurrentRequest = true;

    async function loadOrders() {
      try {
        let query = supabase
          .from("orders")
          .select(orderColumns)
          .order("order_date", { ascending: false })
          .order("created_at", { ascending: false });

        if (accountProfile.account_role === "customer") {
          query = query.eq("customer_user_id", userId);
        }

        const { data, error } = await query;
        if (!isCurrentRequest) return;
        if (error) {
          setOrdersLoadError({ userId, message: error.message });
          return;
        }

        setOrders((data || []).map(mapDatabaseOrder));
        setOrdersOwnerId(userId);
        setOrdersLoadError(null);
      } catch (error) {
        if (!isCurrentRequest) return;
        setOrdersLoadError({
          userId,
          message: error instanceof Error ? error.message : "Tidak dapat memuat pesanan dari Supabase.",
        });
      }
    }

    loadOrders();
    return () => {
      isCurrentRequest = false;
    };
  }, [supabase, userId, ordersRefreshKey, profileOwnerId, accountProfile]);

  useEffect(() => {
    if (!supabase || !userId || profileOwnerId !== userId || accountProfile?.account_role !== "admin") return undefined;
    let isCurrentRequest = true;

    async function loadSewingTypes() {
      try {
        const { data, error } = await supabase
          .from("sewing_types")
          .select(sewingTypeColumns)
          .order("name", { ascending: true });

        if (!isCurrentRequest) return;
        if (error) {
          setSewingTypesLoadError({ userId, message: error.message });
          return;
        }
        if (!data) throw new Error("Supabase tidak mengembalikan data jenis jahitan.");

        setSewingTypes(data);
        setSewingTypesOwnerId(userId);
        setSewingTypesLoadError(null);
      } catch (error) {
        if (!isCurrentRequest) return;
        setSewingTypesLoadError({
          userId,
          message: error instanceof Error ? error.message : "Tidak dapat memuat jenis jahitan dari Supabase.",
        });
      }
    }

    loadSewingTypes();
    return () => {
      isCurrentRequest = false;
    };
  }, [supabase, userId, sewingTypesRefreshKey, profileOwnerId, accountProfile]);

  const currentUserOrders = ordersOwnerId === userId ? orders : [];
  const currentLoadError = ordersLoadError && ordersLoadError.userId === userId ? ordersLoadError.message : "";
  const isLoadingOrders = Boolean(userId && ordersOwnerId !== userId && !currentLoadError);
  const currentAccountProfile = profileOwnerId === userId ? accountProfile : null;
  const currentProfileLoadError = profileLoadError && profileLoadError.userId === userId ? profileLoadError.message : "";
  const isLoadingProfile = Boolean(userId && profileOwnerId !== userId && !currentProfileLoadError);
  const currentUserSewingTypes = sewingTypesOwnerId === userId ? sewingTypes : [];
  const currentSewingTypesLoadError = sewingTypesLoadError && sewingTypesLoadError.userId === userId ? sewingTypesLoadError.message : "";
  const isLoadingSewingTypes = Boolean(userId && sewingTypesOwnerId !== userId && !currentSewingTypesLoadError);
  const availableSewingTypes = [
    ...sewingCatalog,
    ...currentUserSewingTypes,
  ].filter((item, index, items) => items.findIndex((candidate) => candidate.name.toLocaleLowerCase("id-ID") === item.name.toLocaleLowerCase("id-ID")) === index);
  const totalOrders = currentUserOrders.length;
  const completedOrders = currentUserOrders.filter((order) => order.status === "Selesai").length;
  const processingOrders = currentUserOrders.filter((order) => order.status === "Dalam Proses").length;
  const totalRevenue = currentUserOrders
    .filter((order) => order.status === "Selesai")
    .reduce((sum, order) => sum + order.price, 0);
  const activeViewTitle = {
    dashboard: "Admin Jasa Jahit",
    customers: "Daftar Pelanggan",
    "sewing-types": "Jenis Jahitan",
    report: "Laporan Bulanan",
  }[activeView];

  if (!supabase) return <SupabaseSetupScreen />;
  if (!authReady) {
    return <main className="connection-screen"><section className="connection-card"><p>Memeriksa sesi Supabase...</p></section></main>;
  }
  if (!session) return <SupabaseAuthPanel supabase={supabase} authError={authError} setAuthError={setAuthError} />;

  function showMessage(message) {
    setToast(message);
    window.setTimeout(() => setToast(""), 3000);
  }

  async function handleSignOut() {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) showMessage(`Gagal keluar: ${error.message}`);
    } catch (error) {
      showMessage(`Gagal keluar: ${error instanceof Error ? error.message : "Tidak dapat menghubungi Supabase."}`);
    }
  }

  if (isLoadingProfile) {
    return <main className="connection-screen"><section className="connection-card"><p>Memeriksa jenis akun...</p></section></main>;
  }
  if (currentProfileLoadError) {
    return (
      <main className="connection-screen">
        <section className="connection-card">
          <span className="eyebrow">KONFIGURASI AKUN</span>
          <h1>Profil akun tidak dapat dimuat</h1>
          <p>Jalankan SQL terbaru dari <code>supabase/schema.sql</code> di Supabase, lalu coba lagi.</p>
          <p className="form-error" role="alert">{currentProfileLoadError}</p>
          <button className="button button-primary auth-submit" type="button" onClick={() => {
            setProfileLoadError(null);
            setProfileRefreshKey((key) => key + 1);
          }}>Coba Lagi</button>
        </section>
      </main>
    );
  }
  if (currentAccountProfile?.account_role === "customer") {
    return (
      <CustomerStatusPortal
        username={currentAccountProfile.username}
        orders={currentUserOrders}
        isLoading={isLoadingOrders}
        loadError={currentLoadError}
        onRetry={() => {
          setOrdersLoadError(null);
          setOrdersRefreshKey((key) => key + 1);
        }}
        onSignOut={handleSignOut}
        toast={toast}
      />
    );
  }
  if (currentAccountProfile?.account_role !== "admin") {
    return <main className="connection-screen"><section className="connection-card"><p>Jenis akun belum dikenali. Hubungi admin JahitKu.</p></section></main>;
  }

  function handleMenuClick(label) {
    setActiveMenu(label);
    setIsProfileOpen(false);
    if (label === "Beranda") {
      setActiveView("dashboard");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (label === "Data Pesanan") {
      setActiveView("dashboard");
      setShowAll(true);
      window.setTimeout(() => document.getElementById("pesanan")?.scrollIntoView({ behavior: "smooth" }), 0);
      return;
    }
    if (label === "Pelanggan") {
      setActiveView("customers");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (label === "Jenis Jahitan") {
      setActiveView("sewing-types");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (label === "Laporan") {
      setActiveView("report");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
  }

  async function findCustomerAccount(username) {
    const { normalizedUsername } = createAuthUsername(username);
    const { data, error } = await supabase
      .from("profiles")
      .select("user_id, username")
      .eq("username", normalizedUsername)
      .eq("account_role", "customer")
      .maybeSingle();

    if (error) throw new Error(`Akun pelanggan gagal dicari: ${error.message}`);
    if (!data) throw new Error(`Akun pelanggan "${normalizedUsername}" tidak ditemukan. Minta pelanggan mendaftar terlebih dahulu.`);
    return data;
  }

  async function saveOrder(order) {
    if (!userId) throw new Error("Sesi Anda berakhir. Silakan masuk kembali.");
    if (!order.type || !order.type.trim()) throw new Error("Masukkan nama jenis jahitan.");
    if (order.type.trim().length > 80) throw new Error("Nama jenis jahitan maksimal 80 karakter.");
    const linkedCustomer = order.customerUsername ? await findCustomerAccount(order.customerUsername) : null;
    const { data, error } = await supabase
      .from("orders")
      .insert({
        customer_name: order.customer,
        customer_user_id: linkedCustomer?.user_id || null,
        sewing_type: order.type,
        order_date: order.rawDate,
        status: order.status,
        price: order.price,
      })
      .select(orderColumns)
      .single();

    if (error) throw new Error(`Pesanan gagal disimpan: ${error.message}`);
    if (!data) throw new Error("Supabase tidak mengembalikan data pesanan yang disimpan.");

    const savedOrder = mapDatabaseOrder(data);
    setOrdersOwnerId(userId);
    setOrders((currentOrders) => [savedOrder, ...currentOrders]);
    setIsOrderModalOpen(false);
    showMessage("Pesanan baru berhasil ditambahkan.");
  }

  async function saveCustomerLink(orderId, username) {
    if (!userId) throw new Error("Sesi Anda berakhir. Silakan masuk kembali.");
    const linkedCustomer = await findCustomerAccount(username);
    const { data, error } = await supabase
      .from("orders")
      .update({ customer_user_id: linkedCustomer.user_id })
      .eq("id", orderId)
      .eq("user_id", userId)
      .select(orderColumns)
      .single();

    if (error) throw new Error(`Pesanan gagal ditautkan ke akun pelanggan: ${error.message}`);
    if (!data) throw new Error("Supabase tidak mengembalikan pesanan yang telah ditautkan.");

    const linkedOrder = mapDatabaseOrder(data);
    setOrders((currentOrders) => currentOrders.map((order) => order.id === linkedOrder.id ? linkedOrder : order));
    setSelectedOrder(linkedOrder);
    showMessage(`Pesanan berhasil ditautkan ke akun ${linkedCustomer.username}.`);
  }

  async function saveOrderStatus(orderId, status) {
    if (!userId) throw new Error("Sesi Anda berakhir. Silakan masuk kembali.");
    if (!["Menunggu", "Dalam Proses", "Selesai"].includes(status)) {
      throw new Error("Pilih status pesanan yang tersedia.");
    }

    const { data, error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", orderId)
      .eq("user_id", userId)
      .select(orderColumns)
      .single();

    if (error) throw new Error(`Status pesanan gagal diperbarui: ${error.message}`);
    if (!data) throw new Error("Supabase tidak mengembalikan pesanan yang diperbarui.");

    const updatedOrder = mapDatabaseOrder(data);
    setOrders((currentOrders) => currentOrders.map((order) => order.id === updatedOrder.id ? updatedOrder : order));
    setSelectedOrder(updatedOrder);
    showMessage(`Status pesanan diperbarui menjadi ${updatedOrder.status}.`);
  }

  async function saveSewingType(type) {
    if (!userId) throw new Error("Sesi Anda berakhir. Silakan masuk kembali.");
    if (!type.name || !type.name.trim()) throw new Error("Nama jenis jahitan wajib diisi.");
    if (type.name.length > 80) throw new Error("Nama jenis jahitan maksimal 80 karakter.");
    if (type.description.length > 240) throw new Error("Deskripsi maksimal 240 karakter.");
    if (!sewingCategories.includes(type.category)) throw new Error("Pilih kategori jenis jahitan yang tersedia.");

    const normalizedName = type.name.toLocaleLowerCase("id-ID");
    const isDuplicate = sewingCatalog.some((item) => item.name.toLocaleLowerCase("id-ID") === normalizedName)
      || currentUserSewingTypes.some((item) => item.name.toLocaleLowerCase("id-ID") === normalizedName);
    if (isDuplicate) throw new Error("Jenis jahitan dengan nama tersebut sudah tersedia.");

    const { data, error } = await supabase
      .from("sewing_types")
      .insert({
        name: type.name.trim(),
        category: type.category,
        description: type.description || null,
      })
      .select(sewingTypeColumns)
      .single();

    if (error) {
      if (error.code === "23505") throw new Error("Jenis jahitan dengan nama tersebut sudah tersedia.");
      throw new Error(`Jenis jahitan gagal disimpan: ${error.message}`);
    }
    if (!data) throw new Error("Supabase tidak mengembalikan data jenis jahitan yang disimpan.");

    setSewingTypesOwnerId(userId);
    setSewingTypes((currentTypes) => [...currentTypes, data].sort((first, second) => first.name.localeCompare(second.name, "id")));
    setIsSewingTypeModalOpen(false);
    showMessage("Jenis jahitan baru berhasil ditambahkan.");
  }

  async function deleteSewingType(type) {
    if (!userId || !type.id) {
      showMessage("Jenis jahitan tidak dapat dihapus karena sesi atau data tidak tersedia.");
      return;
    }

    const confirmed = window.confirm(`Hapus "${type.name}" dari katalog? Riwayat pesanan yang sudah menggunakan jenis ini tetap tersimpan.`);
    if (!confirmed) return;

    setDeletingSewingTypeId(type.id);
    try {
      const { data, error } = await supabase
        .from("sewing_types")
        .delete()
        .eq("id", type.id)
        .eq("user_id", userId)
        .select("id")
        .maybeSingle();

      if (error) throw new Error(`Jenis jahitan gagal dihapus: ${error.message}`);
      if (!data) throw new Error("Jenis jahitan tidak ditemukan atau Anda tidak memiliki akses untuk menghapusnya.");

      setSewingTypes((currentTypes) => currentTypes.filter((item) => item.id !== type.id));
      showMessage("Jenis jahitan berhasil dihapus dari katalog.");
    } catch (error) {
      showMessage(error instanceof Error ? error.message : "Jenis jahitan gagal dihapus.");
    } finally {
      setDeletingSewingTypeId(null);
    }
  }

  async function deleteCustomer(customer) {
    if (!userId) {
      showMessage("Sesi Anda berakhir. Silakan masuk kembali.");
      return;
    }

    if (customer.orders.length === 0) {
      showMessage("Tidak ditemukan pesanan terkait untuk menghapus data pelanggan.");
      return;
    }

    const confirmed = window.confirm(
      `Hapus pelanggan "${customer.name}" beserta semua pesanan dan riwayatnya secara permanen? Data ini akan hilang dari status, laporan, dan CSV. Tindakan ini tidak dapat dibatalkan.`
    );
    if (!confirmed) return;

    const customerKey = customer.key;
    setDeletingCustomerKey(customerKey);
    try {
      const { data, error } = await supabase.rpc("delete_customer_orders", {
        customer_user_id_to_delete: customer.customerUserId,
        customer_name_to_delete: customer.name,
      });

      if (error) throw new Error(`Pesanan pelanggan gagal dihapus: ${error.message}`);
      if (data === null) throw new Error("Supabase tidak mengembalikan jumlah pesanan yang dihapus.");
      if (data === 0) throw new Error("Pesanan pelanggan tidak ditemukan atau Anda tidak memiliki akses.");

      const customerNameKey = customer.name.trim().toLocaleLowerCase("id-ID");
      const isCustomerOrder = (order) => customer.customerUserId
        ? order.customerUserId === customer.customerUserId
        : !order.customerUserId && order.customer.trim().toLocaleLowerCase("id-ID") === customerNameKey;
      setOrders((currentOrders) => currentOrders.filter((order) => !isCustomerOrder(order)));
      setSelectedOrder((currentOrder) => currentOrder && isCustomerOrder(currentOrder) ? null : currentOrder);
      showMessage(`${data} pesanan dan data pelanggan berhasil dihapus.`);
    } catch (error) {
      showMessage(error instanceof Error ? error.message : "Pesanan pelanggan gagal dihapus.");
    } finally {
      setDeletingCustomerKey(null);
    }
  }

  function exportMonthlyCsv(month, monthlyOrders) {
    const csvValue = (value) => {
      const text = String(value ?? "");
      const safeText = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
      return `"${safeText.replaceAll('"', '""')}"`;
    };
    const rows = [
      ["No. Pesanan", "Nama Pelanggan", "Jenis Jahitan", "Tanggal", "Status", "Biaya (Rp)"],
      ...monthlyOrders.map((order) => [order.code, order.customer, order.type, order.date, order.status, order.price]),
    ];
    const csv = `\uFEFF${rows.map((row) => row.map(csvValue).join(",")).join("\r\n")}`;
    const downloadUrl = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const downloadLink = document.createElement("a");
    downloadLink.href = downloadUrl;
    downloadLink.download = `JahitKu-rekap-${month}.csv`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
  }

  const visibleOrders = showAll ? currentUserOrders : currentUserOrders.slice(0, 5);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#beranda" onClick={() => handleMenuClick("Beranda")}>
          <span className="brand-mark"><Icon name="hanger" size={54} /></span>
          <span className="brand-name">JahitKu</span>
          <span className="brand-tagline">Rapi · Cepat · Berkualitas</span>
        </a>
        <nav className="side-nav" aria-label="Navigasi utama">
          {menuItems.map((item) => (
            <button
              className={`nav-item ${activeMenu === item.label ? "active" : ""}`}
              key={item.label}
              onClick={() => handleMenuClick(item.label)}
              aria-current={activeMenu === item.label ? "page" : undefined}
              type="button"
            >
              <Icon name={item.icon} size={21} />
              <span>{item.label}</span>
            </button>
          ))}
          <div className="nav-divider" />
          <button className="nav-item logout-item" onClick={handleSignOut} type="button">
            <Icon name="logout" size={21} />
            <span>Keluar</span>
          </button>
        </nav>
        <div className="sidebar-decoration" aria-hidden="true">
          <svg viewBox="0 0 220 165">
            <path d="M-10 22c40 0 43 35 81 35 23 0 30-10 43-26 15-19 35-20 47-5 11 14 2 34-15 35-14 1-22-11-18-22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 5" />
            <path d="M75 114c-19-24 9-42 19-17 11-25 37-6 19 17l-19 18-19-18Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M44 145c15-11 26-11 39 0M40 151c15-11 26-11 39 0" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M133 118c9-11 20-11 29 0l-5 26h-19z" fill="#c19ae7" stroke="#dfc9fa" strokeWidth="1.5" />
            <ellipse cx="147" cy="118" rx="15" ry="5" fill="#e3d0f7" />
          </svg>
        </div>
        <div className="sidebar-note">Dijahit dengan sepenuh hati <span>♡</span></div>
      </aside>

      <main className="main-content" id="beranda">
        <header className="topbar">
          <div className="welcome">
            <p><span className="sparkle">✦</span> Selamat datang,</p>
            <h1>{activeViewTitle}</h1>
          </div>
          <div className="topbar-actions">
            <div className="date-pill"><Icon name="calendar" size={16} /><span><CurrentDate /></span></div>
            <div className="profile-wrap">
              <button
                className={`profile-button ${isProfileOpen ? "is-open" : ""}`}
                type="button"
                aria-label="Menu profil"
                aria-expanded={isProfileOpen}
                onClick={() => setIsProfileOpen((open) => !open)}
              >
                <Icon name="user" size={22} />
                <Icon name="chevron" size={15} />
              </button>
              {isProfileOpen && (
                <div className="profile-menu">
                  <strong>{session.user.user_metadata?.username || "Admin Jasa Jahit"}</strong>
                  <span>Administrator</span>
                  <button type="button" onClick={handleSignOut}>Keluar</button>
                </div>
              )}
            </div>
          </div>
        </header>

        {isLoadingOrders && <p className="database-status" role="status">Memuat pesanan dari Supabase...</p>}
        {currentLoadError && (
          <div className="database-error" role="alert">
            <p>Pesanan tidak dapat dimuat: {currentLoadError}</p>
            <button type="button" onClick={() => {
              setOrdersLoadError(null);
              setOrdersRefreshKey((key) => key + 1);
            }}>Coba Lagi</button>
          </div>
        )}

        {activeView === "report" ? (
          <MonthlyReport
            orders={currentUserOrders}
            reportMonth={reportMonth}
            onMonthChange={setReportMonth}
            onExport={exportMonthlyCsv}
          />
        ) : activeView === "customers" ? (
          <CustomerDirectory
            orders={currentUserOrders}
            onSelectOrder={setSelectedOrder}
            onDeleteCustomer={deleteCustomer}
            deletingCustomerKey={deletingCustomerKey}
          />
        ) : activeView === "sewing-types" ? (
          <SewingTypeDirectory
            orders={currentUserOrders}
            sewingTypes={currentUserSewingTypes}
            isLoading={isLoadingSewingTypes}
            loadError={currentSewingTypesLoadError}
            onAdd={() => setIsSewingTypeModalOpen(true)}
            onDelete={deleteSewingType}
            deletingSewingTypeId={deletingSewingTypeId}
            onRetry={() => {
              setSewingTypesLoadError(null);
              setSewingTypesRefreshKey((key) => key + 1);
            }}
          />
        ) : (
          <>
        <section className="hero-card">
          <div className="hero-copy">
            <span className="hero-kicker">RUANG KREATIF ANDA</span>
            <h2>Pendataan Jasa Jahit</h2>
            <p>Kelola pesanan jahitan dengan mudah,<br className="desktop-break" /> cepat dan terorganisir!</p>
            <button className="button button-primary hero-button" onClick={() => setIsOrderModalOpen(true)} type="button" disabled={isLoadingOrders || Boolean(currentLoadError)}>
              <Icon name="plus" size={19} /> Tambah Pesanan <span className="button-arrow">›</span>
            </button>
          </div>
          <div className="hero-doodle" aria-hidden="true">♡</div>
          <SewingIllustration />
        </section>

        <section className="stats-grid" aria-label="Ringkasan usaha">
          <article className="stat-card stat-purple">
            <span className="stat-icon"><Icon name="clipboard" size={24} /></span>
            <div><p>Total Pesanan</p><strong>{totalOrders}</strong><span className="stat-trend">↗ +12%</span></div>
            <span className="stat-swoosh" aria-hidden="true">〰</span>
          </article>
          <article className="stat-card stat-green">
            <span className="stat-icon"><Icon name="check" size={27} /></span>
            <div><p>Pesanan Selesai</p><strong>{completedOrders}</strong><span className="stat-trend">↗ +8%</span></div>
            <span className="stat-swoosh" aria-hidden="true">〰</span>
          </article>
          <article className="stat-card stat-orange">
            <span className="stat-icon"><Icon name="clock" size={27} /></span>
            <div><p>Dalam Proses</p><strong>{processingOrders}</strong><span className="stat-trend neutral">↗ +0%</span></div>
            <span className="stat-swoosh" aria-hidden="true">〰</span>
          </article>
          <article className="stat-card stat-pink">
            <span className="stat-icon"><Icon name="money" size={25} /></span>
            <div><p>Total Pendapatan</p><strong className="revenue">Rp {formatCurrency(totalRevenue)}</strong><span className="stat-trend">↗ +15%</span></div>
            <span className="stat-swoosh" aria-hidden="true">〰</span>
          </article>
        </section>

        <section className="dashboard-grid">
          <article className="panel orders-panel" id="pesanan">
            <div className="panel-heading">
              <div><Icon name="clipboard" size={20} /><h2>Pesanan Terbaru</h2></div>
              <button type="button" className="see-all" onClick={() => setShowAll((current) => !current)}>
                {showAll ? "Tampilkan Ringkas" : "Lihat Semua"} <span>›</span>
              </button>
            </div>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr><th>No</th><th>Nama Pelanggan</th><th>Jenis Jahitan</th><th>Tanggal</th><th>Status</th><th>Aksi</th></tr>
                </thead>
                <tbody>
                  {visibleOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="order-id">#{order.code}</td>
                      <td className="customer-name">{order.customer}</td>
                      <td>{order.type}</td>
                      <td>{order.date}</td>
                      <td><span className={`status-badge ${order.status === "Selesai" ? "status-done" : order.status === "Dalam Proses" ? "status-progress" : "status-waiting"}`}>{order.status}</span></td>
                      <td><button className="view-button" type="button" aria-label={`Lihat pesanan ${order.code}`} onClick={() => setSelectedOrder(order)}><Icon name="eye" size={16} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {currentUserOrders.length === 0 && !isLoadingOrders && !currentLoadError && <p className="empty-state">Belum ada pesanan. Tambahkan pesanan pertama Anda.</p>}
            </div>
          </article>

          <article className="panel quick-panel">
            <div className="panel-heading"><div><Icon name="bolt" size={20} /><h2>Menu Cepat</h2></div></div>
            <div className="quick-grid">
              <button className="quick-action" type="button" onClick={() => setIsOrderModalOpen(true)} disabled={isLoadingOrders || Boolean(currentLoadError)}>
                <span><Icon name="plus" size={23} /></span><strong>Tambah<br />Pesanan</strong>
              </button>
              <button className="quick-action" type="button" onClick={() => handleMenuClick("Pelanggan")}>
                <span><Icon name="users" size={23} /></span><strong>Data<br />Pelanggan</strong>
              </button>
              <button className="quick-action" type="button" onClick={() => handleMenuClick("Laporan")}>
                <span><Icon name="chart" size={23} /></span><strong>Lihat<br />Laporan</strong>
              </button>
              <button className="quick-action" type="button" onClick={() => handleMenuClick("Jenis Jahitan")}>
                <span><Icon name="scissors" size={23} /></span><strong>Jenis<br />Jahitan</strong>
              </button>
            </div>
          </article>
        </section>

        <footer className="closing-banner">
          <div className="mini-machine" aria-hidden="true"><Icon name="hanger" size={41} /></div>
          <p>Jahit dengan hati, hasil yang memuaskan</p>
          <span className="closing-heart" aria-hidden="true">♡</span>
          <span className="closing-line" aria-hidden="true" />
          <div className="buttons-decoration" aria-hidden="true"><i /><i /></div>
        </footer>
        <p className="copyright">© 2026 JahitKu · Menghadirkan jahitan terbaik untuk Anda</p>
          </>
        )}
      </main>

      {toast && <div className="toast-message" role="status">{toast}</div>}
      {isOrderModalOpen && <OrderModal onClose={() => setIsOrderModalOpen(false)} onSave={saveOrder} sewingTypes={availableSewingTypes} />}
      {isSewingTypeModalOpen && <SewingTypeModal onClose={() => setIsSewingTypeModalOpen(false)} onSave={saveSewingType} />}
      {selectedOrder && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setSelectedOrder(null)}>
          <section className="modal-card detail-card" role="dialog" aria-modal="true" aria-labelledby="detail-title">
            <div className="modal-heading">
              <div><span className="eyebrow">RINCIAN PESANAN · #{selectedOrder.code}</span><h2 id="detail-title">{selectedOrder.customer}</h2></div>
              <button className="icon-button close-button" type="button" onClick={() => setSelectedOrder(null)} aria-label="Tutup"><Icon name="close" /></button>
            </div>
            <dl className="detail-list">
              <div><dt>Jenis jahitan</dt><dd>{selectedOrder.type}</dd></div>
              <div><dt>Tanggal</dt><dd>{selectedOrder.date}</dd></div>
              <div><dt>Status</dt><dd>{selectedOrder.status}</dd></div>
              <div><dt>Biaya jahit</dt><dd>Rp {formatCurrency(selectedOrder.price)}</dd></div>
            </dl>
            <OrderStatusForm order={selectedOrder} onSave={saveOrderStatus} />
            <OrderCustomerLinkForm order={selectedOrder} onSave={saveCustomerLink} />
            <button className="button button-primary detail-done" type="button" onClick={() => setSelectedOrder(null)}>Tutup Rincian</button>
          </section>
        </div>
      )}
    </div>
  );
}
