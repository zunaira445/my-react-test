import { useState, useMemo, useEffect, useCallback } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  AreaChart, Area
} from "recharts";

// ─── CSS ─────────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&family=Instrument+Serif:ital@0;1&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg:       #080a10;
    --surface:  #0e1018;
    --s2:       #141720;
    --s3:       #1c2030;
    --s4:       #242840;
    --border:   #ffffff08;
    --border2:  #ffffff12;
    --border3:  #ffffff20;
    --green:    #22d3a5;
    --green2:   #16a87f;
    --red:      #ff6b6b;
    --yellow:   #f5c542;
    --blue:     #5b9cf6;
    --purple:   #9b7ff4;
    --orange:   #ff8c42;
    --pink:     #f472b6;
    --teal:     #2dd4bf;
    --text:     #edf0f8;
    --text2:    #a0a8c0;
    --muted:    #525870;
    --font:     'DM Sans', sans-serif;
    --mono:     'DM Mono', monospace;
    --serif:    'Instrument Serif', serif;
    --radius:   14px;
    --shadow:   0 4px 24px #00000060;
  }
  html, body { background: var(--bg); margin: 0; height: 100%; }

  .app {
    font-family: var(--font);
    background: var(--bg);
    min-height: 100vh;
    color: var(--text);
    display: flex;
    flex-direction: column;
    position: relative;
  }
  .app::before {
    content: '';
    position: fixed; top: 0; left: 0; right: 0; height: 340px;
    background: radial-gradient(ellipse 80% 60% at 20% -10%, #22d3a515 0%, transparent 70%),
                radial-gradient(ellipse 60% 50% at 80% -5%, #9b7ff408 0%, transparent 70%);
    pointer-events: none; z-index: 0;
  }

  /* ── TOPBAR ── */
  .topbar {
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    padding: 0 28px;
    display: flex; align-items: center; gap: 14px;
    height: 58px; flex-shrink: 0;
    position: relative; z-index: 100;
    backdrop-filter: blur(20px);
  }
  .brand { display: flex; align-items: center; gap: 11px; margin-right: auto; }
  .brand-icon {
    width: 34px; height: 34px; border-radius: 10px;
    background: linear-gradient(135deg, var(--green), var(--green2));
    display: flex; align-items: center; justify-content: center;
    font-size: 16px; box-shadow: 0 0 20px #22d3a530;
  }
  .brand-name {
    font-family: var(--serif); font-size: 20px; font-weight: 400;
    letter-spacing: -0.3px; color: var(--text);
    font-style: italic;
  }
  .brand-name span { color: var(--green); font-style: normal; font-family: var(--font); font-weight: 700; font-size: 18px; }
  .topbar-actions { display: flex; align-items: center; gap: 8px; }
  .top-btn {
    display: flex; align-items: center; gap: 6px;
    padding: 6px 13px; border-radius: 8px; border: 1px solid var(--border2);
    background: var(--s2); font-family: var(--font); font-size: 11px; font-weight: 600;
    color: var(--text2); cursor: pointer; transition: all .2s; letter-spacing: .3px;
  }
  .top-btn:hover { border-color: var(--green); color: var(--green); background: #22d3a510; }

  /* ── NAV TABS ── */
  .nav-tabs {
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    padding: 0 28px;
    display: flex; gap: 2px;
    flex-shrink: 0; position: relative; z-index: 10;
  }
  .nav-tab {
    padding: 13px 18px; border: none; background: none;
    font-family: var(--font); font-size: 12px; font-weight: 600;
    color: var(--muted); cursor: pointer; border-bottom: 2px solid transparent;
    transition: all .2s; display: flex; align-items: center; gap: 7px;
    margin-bottom: -1px; letter-spacing: .3px;
  }
  .nav-tab:hover { color: var(--text2); }
  .nav-tab.active { color: var(--text); border-bottom-color: var(--green); }
  .tab-dot {
    width: 5px; height: 5px; border-radius: 50%;
    background: var(--green); opacity: 0;
    transition: opacity .2s;
  }
  .nav-tab.active .tab-dot { opacity: 1; }

  /* ── MAIN ── */
  .main { flex: 1; display: flex; overflow: hidden; position: relative; z-index: 1; }

  /* ── FORM PANEL ── */
  .form-panel {
    width: 300px; flex-shrink: 0;
    background: var(--surface);
    border-right: 1px solid var(--border);
    padding: 20px 18px;
    display: flex; flex-direction: column; gap: 14px; overflow-y: auto;
  }
  .form-panel::-webkit-scrollbar { width: 3px; }
  .form-panel::-webkit-scrollbar-thumb { background: var(--s3); border-radius: 2px; }
  .panel-heading {
    font-size: 9px; font-weight: 700; letter-spacing: 2px;
    text-transform: uppercase; color: var(--muted);
  }

  /* Amount Box */
  .amount-box {
    background: var(--s2); border: 1px solid var(--border2);
    border-radius: var(--radius); padding: 16px; text-align: center;
    transition: border-color .2s, box-shadow .2s;
  }
  .amount-box.err { border-color: var(--red); box-shadow: 0 0 0 3px #ff6b6b12; }
  .amount-box:focus-within:not(.err) { border-color: var(--green); box-shadow: 0 0 0 3px #22d3a510; }
  .amount-lbl { font-size: 9px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: var(--muted); margin-bottom: 8px; }
  .amount-row { display: flex; align-items: center; justify-content: center; gap: 4px; }
  .amt-sym { font-size: 20px; font-weight: 600; color: var(--muted); margin-top: 4px; }
  .amt-input {
    font-family: var(--mono); font-size: 38px; font-weight: 500;
    color: var(--text); background: none; border: none; outline: none;
    width: 140px; text-align: center; letter-spacing: -2px;
  }
  .amt-input::placeholder { color: #ffffff0e; }
  .ferr { font-size: 10px; font-weight: 600; color: var(--red); display: flex; align-items: center; gap: 4px; margin-top: 2px; }

  /* Type Tabs */
  .type-tabs {
    display: grid; grid-template-columns: 1fr 1fr;
    background: var(--s2); border-radius: 10px; padding: 3px; gap: 3px; border: 1px solid var(--border);
  }
  .ttab {
    padding: 8px; border-radius: 7px; border: none; background: none;
    font-family: var(--font); font-size: 11px; font-weight: 700; cursor: pointer;
    color: var(--muted); transition: all .2s; display: flex; align-items: center; justify-content: center; gap: 5px;
    letter-spacing: .3px;
  }
  .ttab.exp { background: #ff6b6b18; color: var(--red); border: 1px solid #ff6b6b30; }
  .ttab.inc { background: #22d3a518; color: var(--green); border: 1px solid #22d3a530; }

  /* Fields */
  .fields { display: flex; flex-direction: column; gap: 10px; }
  .field { display: flex; flex-direction: column; gap: 4px; }
  .field label {
    font-size: 9px; font-weight: 700; letter-spacing: 1.5px;
    text-transform: uppercase; color: var(--muted); padding-left: 2px;
  }
  .iw { position: relative; }
  .iico { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); font-size: 12px; pointer-events: none; }
  .field input, .field select {
    width: 100%; padding: 9px 11px 9px 33px;
    background: var(--s2); border: 1px solid var(--border2);
    border-radius: 9px; font-family: var(--font); font-size: 12px; font-weight: 500;
    color: var(--text); outline: none; transition: border-color .2s, box-shadow .2s; appearance: none;
  }
  .field input.err, .field select.err { border-color: var(--red); box-shadow: 0 0 0 3px #ff6b6b10; }
  .field input:focus:not(.err), .field select:focus:not(.err) { border-color: var(--green); box-shadow: 0 0 0 3px #22d3a510; }
  .char-hint { font-size: 9px; color: var(--muted); text-align: right; }
  .char-hint.over { color: var(--red); }

  /* Dup Warning */
  .dup-warn {
    background: #f5c54210; border: 1px solid #f5c54230; border-radius: 9px;
    padding: 9px 11px; font-size: 11px; font-weight: 500; color: var(--yellow);
    display: flex; align-items: flex-start; gap: 7px; line-height: 1.5;
  }

  /* Submit Button */
  .sbtn {
    width: 100%; padding: 11px; border-radius: 10px; border: none; font-family: var(--font);
    font-size: 12px; font-weight: 700; cursor: pointer;
    display: flex; align-items: center; justify-content: center; gap: 7px; transition: all .25s;
    letter-spacing: .4px;
  }
  .sbtn.exp-btn { background: linear-gradient(135deg, #ff6b6b, #e84545); color: white; box-shadow: 0 4px 16px #ff6b6b25; }
  .sbtn.inc-btn { background: linear-gradient(135deg, var(--green), var(--green2)); color: #080a10; box-shadow: 0 4px 16px #22d3a525; }
  .sbtn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 8px 24px #00000050; }
  .sbtn:disabled { opacity: .4; cursor: not-allowed; }

  /* Mini Stats */
  .mini-stats { display: flex; flex-direction: column; gap: 0; }
  .mini-stat-row {
    display: flex; justify-content: space-between; align-items: center;
    padding: 8px 0; border-bottom: 1px solid var(--border);
  }
  .mini-stat-lbl { font-size: 11px; color: var(--muted); font-weight: 500; }
  .mini-stat-val { font-family: var(--mono); font-size: 11px; font-weight: 500; }

  /* ── RIGHT PANEL ── */
  .right-panel { flex: 1; overflow-y: auto; display: flex; flex-direction: column; }
  .right-panel::-webkit-scrollbar { width: 4px; }
  .right-panel::-webkit-scrollbar-thumb { background: var(--s3); border-radius: 2px; }

  /* ── SUMMARY STRIP ── */
  .summary-strip {
    display: grid; grid-template-columns: repeat(4, 1fr);
    gap: 12px; padding: 16px 22px; border-bottom: 1px solid var(--border); background: var(--surface);
  }
  .scard {
    background: var(--s2); border: 1px solid var(--border2);
    border-radius: var(--radius); padding: 14px 15px;
    position: relative; overflow: hidden;
    transition: transform .2s, border-color .2s;
  }
  .scard:hover { transform: translateY(-2px); border-color: var(--border3); }
  .scard::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px; }
  .scard.sg::before { background: var(--green); }
  .scard.sr::before { background: var(--red); }
  .scard.sb::before { background: var(--blue); }
  .scard.sp::before { background: var(--purple); }
  .scard-lbl { font-size: 9px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: var(--muted); margin-bottom: 6px; }
  .scard-val { font-family: var(--mono); font-size: 17px; font-weight: 500; letter-spacing: -.5px; }
  .g { color: var(--green); } .r { color: var(--red); }
  .b { color: var(--blue); }  .p { color: var(--purple); }
  .t { color: var(--teal); }

  /* ── LIST VIEW ── */
  .list-view { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
  .filter-bar {
    padding: 12px 22px; border-bottom: 1px solid var(--border);
    display: flex; align-items: center; gap: 8px; background: var(--surface); flex-wrap: wrap;
  }
  .search-box {
    flex: 1; min-width: 160px; display: flex; align-items: center; gap: 8px;
    background: var(--s2); border: 1px solid var(--border2); border-radius: 9px; padding: 7px 11px;
    transition: border-color .2s;
  }
  .search-box:focus-within { border-color: var(--green); }
  .search-box input { background: none; border: none; outline: none; font-family: var(--font); font-size: 12px; color: var(--text); width: 100%; }
  .search-box input::placeholder { color: var(--muted); }
  .fselect {
    padding: 7px 10px; background: var(--s2); border: 1px solid var(--border2);
    border-radius: 9px; font-family: var(--font); font-size: 11px; font-weight: 600;
    color: var(--text); outline: none; cursor: pointer; appearance: none; min-width: 100px;
    transition: border-color .2s;
  }
  .fselect:focus { border-color: var(--green); }
  .csv-btn {
    display: flex; align-items: center; gap: 5px;
    padding: 7px 12px; border-radius: 9px; border: 1px solid var(--border2);
    background: var(--s2); font-family: var(--font); font-size: 11px; font-weight: 700;
    color: var(--muted); cursor: pointer; transition: all .2s;
  }
  .csv-btn:hover { border-color: var(--teal); color: var(--teal); background: #2dd4bf10; }
  .count-badge {
    font-size: 10px; color: var(--muted); font-weight: 600;
    background: var(--s2); border: 1px solid var(--border); border-radius: 99px;
    padding: 3px 9px;
  }
  .list-area { flex: 1; overflow-y: auto; padding: 12px 22px; display: flex; flex-direction: column; gap: 6px; }
  .list-area::-webkit-scrollbar { width: 3px; }
  .list-area::-webkit-scrollbar-thumb { background: var(--s3); border-radius: 2px; }
  .empty {
    flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
    text-align: center; padding: 60px 20px; color: var(--muted);
    border: 1px dashed var(--border2); border-radius: 18px; margin: 12px;
  }
  .empty-ico { font-size: 36px; margin-bottom: 12px; opacity: .6; }
  .empty-title { font-size: 14px; font-weight: 700; color: var(--text2); margin-bottom: 5px; }
  .empty-sub { font-size: 12px; }

  /* Transaction Card */
  .tx-card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: var(--radius); padding: 12px 14px;
    display: flex; align-items: center; gap: 12px;
    animation: slideIn .22s ease both; transition: border-color .2s, transform .15s;
  }
  .tx-card:hover { border-color: var(--border2); transform: translateX(3px); }
  @keyframes slideIn { from { opacity: 0; transform: translateX(-6px); } to { opacity: 1; transform: translateX(0); } }
  .tx-ico {
    width: 38px; height: 38px; border-radius: 10px; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center; font-size: 17px;
  }
  .tx-body { flex: 1; min-width: 0; }
  .tx-name { font-size: 13px; font-weight: 600; margin-bottom: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tx-meta { display: flex; align-items: center; gap: 7px; font-size: 11px; color: var(--muted); flex-wrap: wrap; }
  .tx-tag {
    background: var(--s2); border: 1px solid var(--border2); border-radius: 99px;
    padding: 1px 7px; font-size: 10px; font-weight: 600;
  }
  .tx-right { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
  .tx-amount { font-family: var(--mono); font-size: 13px; font-weight: 500; }
  .tx-amount.inc { color: var(--green); } .tx-amount.exp { color: var(--red); }
  .act-btn {
    width: 28px; height: 28px; border-radius: 7px; background: none; border: 1px solid transparent;
    font-size: 12px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all .15s;
  }
  .act-btn.del:hover  { background: #ff6b6b18; border-color: #ff6b6b30; }
  .act-btn.edit:hover { background: #5b9cf618; border-color: #5b9cf630; }

  /* ── CHARTS VIEW ── */
  .charts-view { flex: 1; padding: 18px 22px; display: flex; flex-direction: column; gap: 16px; overflow-y: auto; }
  .charts-row { display: grid; gap: 14px; }
  .charts-row.two { grid-template-columns: 1fr 1fr; }
  .chart-card { background: var(--surface); border: 1px solid var(--border2); border-radius: 18px; padding: 20px 22px; overflow: hidden; }
  .chart-title { font-size: 11px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: var(--muted); margin-bottom: 3px; }
  .chart-subtitle { font-size: 11px; color: var(--muted); margin-bottom: 16px; }
  .chart-empty { display: flex; align-items: center; justify-content: center; height: 160px; color: var(--muted); font-size: 12px; border: 1px dashed var(--border2); border-radius: 12px; flex-direction: column; gap: 8px; }
  .custom-tt { background: var(--s3); border: 1px solid var(--border3); border-radius: 10px; padding: 10px 14px; font-family: var(--font); box-shadow: var(--shadow); }
  .tt-label { font-size: 10px; font-weight: 700; color: var(--muted); letter-spacing: .5px; text-transform: uppercase; margin-bottom: 4px; }
  .tt-value { font-family: var(--mono); font-size: 15px; font-weight: 500; }
  .legend-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
  .legend-item { display: flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 600; color: var(--muted); }
  .legend-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }

  /* ── ANALYTICS VIEW ── */
  .analytics-view { flex: 1; overflow-y: auto; padding: 20px 22px; display: flex; flex-direction: column; gap: 18px; }
  .analytics-view::-webkit-scrollbar { width: 3px; }
  .analytics-view::-webkit-scrollbar-thumb { background: var(--s3); border-radius: 2px; }

  /* Month Nav */
  .month-row { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; }
  .month-title { font-size: 18px; font-weight: 700; letter-spacing: -.5px; display: flex; align-items: center; gap: 10px; }
  .month-nav { display: flex; align-items: center; gap: 7px; background: var(--surface); border: 1px solid var(--border2); border-radius: 10px; padding: 5px 9px; }
  .mnav-btn {
    width: 28px; height: 28px; border-radius: 7px; border: 1px solid var(--border2);
    background: var(--s2); color: var(--muted); font-size: 14px; cursor: pointer;
    display: flex; align-items: center; justify-content: center; transition: all .2s;
  }
  .mnav-btn:hover { border-color: var(--green); color: var(--green); background: #22d3a510; }
  .mnav-label { font-family: var(--mono); font-size: 12px; font-weight: 500; color: var(--text); min-width: 100px; text-align: center; }
  .mnav-today {
    padding: 4px 11px; border-radius: 7px; border: 1px solid var(--border2);
    background: var(--s2); font-size: 11px; font-weight: 700; color: var(--muted);
    cursor: pointer; transition: all .2s; font-family: var(--font);
  }
  .mnav-today:hover { border-color: var(--teal); color: var(--teal); }

  /* KPI Row */
  .kpi-row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; }
  .kpi-card {
    background: var(--surface); border: 1px solid var(--border2);
    border-radius: var(--radius); padding: 15px 16px;
    position: relative; overflow: hidden; transition: transform .2s;
  }
  .kpi-card:hover { transform: translateY(-2px); }
  .kpi-card::after { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px; }
  .kpi-card.k-income::after  { background: var(--green); }
  .kpi-card.k-expense::after { background: var(--red); }
  .kpi-card.k-balance::after { background: var(--blue); }
  .kpi-card.k-savings::after { background: var(--purple); }
  .kpi-card.k-txns::after    { background: var(--teal); }
  .kpi-bg { position: absolute; bottom: -16px; right: -16px; width: 60px; height: 60px; border-radius: 50%; opacity: .06; pointer-events: none; }
  .kpi-icon { font-size: 18px; margin-bottom: 8px; }
  .kpi-label { font-size: 8px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: var(--muted); margin-bottom: 5px; }
  .kpi-value { font-family: var(--mono); font-size: 17px; font-weight: 500; letter-spacing: -.5px; }
  .kpi-change { font-size: 9px; font-weight: 700; margin-top: 4px; display: flex; align-items: center; gap: 3px; }
  .kpi-change.up { color: var(--green); } .kpi-change.down { color: var(--red); } .kpi-change.neutral { color: var(--muted); }

  /* Analytics Grid */
  .analytics-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  .a-card { background: var(--surface); border: 1px solid var(--border2); border-radius: 18px; padding: 20px 22px; overflow: hidden; }
  .a-card.span2 { grid-column: 1 / -1; }
  .a-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 16px; }
  .a-title { font-size: 12px; font-weight: 700; letter-spacing: .5px; text-transform: uppercase; color: var(--text2); display: flex; align-items: center; gap: 7px; }
  .a-subtitle { font-size: 11px; color: var(--muted); margin-top: 3px; }

  /* Insights */
  .insights-strip { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
  .insight-pill {
    background: var(--surface); border: 1px solid var(--border2);
    border-radius: var(--radius); padding: 15px;
    display: flex; flex-direction: column; gap: 5px;
    transition: transform .2s, border-color .2s;
  }
  .insight-pill:hover { transform: translateY(-2px); }
  .insight-pill.warn  { border-color: #f5c54220; }
  .insight-pill.good  { border-color: #22d3a520; }
  .insight-pill.info  { border-color: #5b9cf620; }
  .insight-pill.alert { border-color: #ff6b6b20; }
  .insight-icon { font-size: 18px; }
  .insight-label { font-size: 8px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: var(--muted); }
  .insight-value { font-family: var(--mono); font-size: 16px; font-weight: 500; }
  .insight-desc { font-size: 10px; color: var(--muted); line-height: 1.5; }

  /* Category */
  .cat-breakdown { display: flex; flex-direction: column; gap: 9px; }
  .cat-row { display: flex; align-items: center; gap: 9px; }
  .cat-icon { font-size: 15px; width: 26px; text-align: center; flex-shrink: 0; }
  .cat-info { flex: 1; min-width: 0; }
  .cat-name { font-size: 11px; font-weight: 600; }
  .cat-track { flex: 1.5; height: 4px; background: var(--s2); border-radius: 99px; overflow: hidden; }
  .cat-fill { height: 100%; border-radius: 99px; transition: width .8s ease; }
  .cat-pct { font-size: 10px; font-weight: 700; width: 30px; text-align: right; flex-shrink: 0; }
  .cat-amt { font-family: var(--mono); font-size: 11px; width: 62px; text-align: right; flex-shrink: 0; color: var(--text2); }

  /* Weekday */
  .weekday-chart { display: flex; align-items: flex-end; gap: 5px; height: 90px; padding: 0 2px; }
  .wd-col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; }
  .wd-bar-wrap { flex: 1; width: 100%; display: flex; align-items: flex-end; }
  .wd-bar { width: 100%; border-radius: 4px 4px 0 0; transition: height .8s cubic-bezier(.34,1.56,.64,1); min-height: 2px; }
  .wd-label { font-size: 8px; font-weight: 700; color: var(--muted); }
  .wd-amt { font-size: 8px; font-family: var(--mono); color: var(--muted); }

  /* Merchant */
  .merchant-list { display: flex; flex-direction: column; gap: 6px; }
  .merchant-item { display: flex; align-items: center; gap: 9px; background: var(--s2); border-radius: 10px; padding: 9px 12px; border: 1px solid var(--border); transition: border-color .2s; }
  .merchant-item:hover { border-color: var(--border2); }
  .merchant-rank { font-family: var(--mono); font-size: 10px; color: var(--muted); width: 16px; flex-shrink: 0; }
  .merchant-ico { font-size: 14px; width: 22px; text-align: center; flex-shrink: 0; }
  .merchant-body { flex: 1; min-width: 0; }
  .merchant-name { font-size: 12px; font-weight: 600; }
  .merchant-cat { font-size: 10px; color: var(--muted); }
  .merchant-bar-wrap { flex: 1; max-width: 70px; }
  .merchant-bar-bg { height: 3px; background: var(--s3); border-radius: 99px; overflow: hidden; }
  .merchant-bar-fill { height: 100%; border-radius: 99px; }
  .merchant-amt { font-family: var(--mono); font-size: 11px; color: var(--red); flex-shrink: 0; }

  /* Month Compare */
  .month-compare-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .mc-card { background: var(--s2); border: 1px solid var(--border); border-radius: 10px; padding: 11px 13px; transition: border-color .2s; }
  .mc-card:hover { border-color: var(--border2); }
  .mc-month { font-size: 9px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; color: var(--muted); margin-bottom: 7px; }
  .mc-amounts { display: flex; flex-direction: column; gap: 4px; }
  .mc-row { display: flex; justify-content: space-between; align-items: center; }
  .mc-lbl { font-size: 10px; color: var(--muted); font-weight: 500; }
  .mc-val { font-family: var(--mono); font-size: 11px; font-weight: 500; }

  /* Budget */
  .budget-section { display: flex; flex-direction: column; gap: 11px; }
  .budget-item-row { display: flex; flex-direction: column; gap: 5px; }
  .budget-top { display: flex; justify-content: space-between; align-items: center; }
  .budget-name { font-size: 12px; font-weight: 600; display: flex; align-items: center; gap: 6px; }
  .budget-numbers { font-size: 10px; color: var(--muted); font-family: var(--mono); }
  .budget-track { height: 5px; background: var(--s2); border-radius: 99px; overflow: hidden; }
  .budget-fill { height: 100%; border-radius: 99px; transition: width .8s ease; }
  .budget-fill.ok   { background: var(--green); }
  .budget-fill.warn { background: var(--yellow); }
  .budget-fill.over { background: var(--red); }
  .budget-over-tag { font-size: 8px; font-weight: 800; padding: 2px 6px; border-radius: 99px; background: #ff6b6b20; color: var(--red); border: 1px solid #ff6b6b30; letter-spacing: .5px; }

  /* CF Legend */
  .cf-legend { display: flex; gap: 12px; margin-bottom: 12px; flex-wrap: wrap; }
  .cf-leg-item { display: flex; align-items: center; gap: 5px; font-size: 10px; font-weight: 700; color: var(--muted); letter-spacing: .3px; }
  .cf-leg-dot { width: 9px; height: 9px; border-radius: 3px; flex-shrink: 0; }

  /* ══ TOAST ══ */
  .toast-wrap { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 7px; z-index: 9999; pointer-events: none; }
  .toast {
    padding: 9px 18px; border-radius: 99px; font-size: 12px; font-weight: 700;
    display: flex; align-items: center; gap: 7px;
    transform: translateY(50px) scale(.92); opacity: 0;
    transition: all .35s cubic-bezier(.34,1.56,.64,1);
    white-space: nowrap; box-shadow: 0 8px 28px #0009;
    font-family: var(--font); letter-spacing: .3px;
  }
  .toast.show { transform: translateY(0) scale(1); opacity: 1; }
  .toast.success { background: var(--green); color: #080a10; }
  .toast.error   { background: var(--red);   color: white; }
  .toast.info    { background: var(--blue);  color: white; }
  .toast.warning { background: var(--yellow);color: #080a10; }

  /* ══ MODALS ══ */
  .modal-overlay {
    position: fixed; inset: 0; background: #00000099; backdrop-filter: blur(6px);
    display: flex; align-items: center; justify-content: center; z-index: 9000;
    animation: fadeIn .18s ease;
  }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  .modal-box {
    background: var(--surface); border: 1px solid var(--border3); border-radius: 20px;
    padding: 28px; width: 360px; max-width: 92vw;
    animation: popIn .28s cubic-bezier(.34,1.56,.64,1);
    box-shadow: 0 24px 60px #00000080;
  }
  @keyframes popIn { from { opacity: 0; transform: scale(.88) translateY(10px); } to { opacity: 1; transform: scale(1) translateY(0); } }
  .edit-modal-box {
    background: var(--surface); border: 1px solid var(--border3); border-radius: 20px;
    padding: 26px 28px; width: 420px; max-width: 94vw;
    animation: popIn .28s cubic-bezier(.34,1.56,.64,1);
    display: flex; flex-direction: column; gap: 14px;
    box-shadow: 0 24px 60px #00000080;
  }
  .modal-icon { font-size: 32px; text-align: center; margin-bottom: 10px; }
  .modal-title { font-size: 15px; font-weight: 700; text-align: center; margin-bottom: 5px; }
  .modal-sub { font-size: 12px; color: var(--muted); text-align: center; margin-bottom: 20px; line-height: 1.6; }
  .modal-actions { display: flex; gap: 9px; }
  .edit-modal-title { font-size: 14px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
  .edit-type-tabs { display: grid; grid-template-columns: 1fr 1fr; background: var(--s2); border-radius: 9px; padding: 3px; gap: 3px; border: 1px solid var(--border); }
  .edit-modal-actions { display: flex; gap: 9px; margin-top: 4px; }
  .modal-btn {
    flex: 1; padding: 10px; border-radius: 10px; border: none; font-family: var(--font);
    font-size: 12px; font-weight: 700; cursor: pointer; transition: all .2s; letter-spacing: .3px;
  }
  .modal-btn.cancel { background: var(--s2); color: var(--muted); border: 1px solid var(--border2); }
  .modal-btn.cancel:hover { color: var(--text); border-color: var(--border3); }
  .modal-btn.danger { background: linear-gradient(135deg, var(--red), #e84545); color: white; }
  .modal-btn.danger:hover { transform: translateY(-1px); box-shadow: 0 6px 16px #ff6b6b40; }
  .modal-btn.save { background: linear-gradient(135deg, var(--purple), #7c3aed); color: white; }
  .modal-btn.save:hover { transform: translateY(-1px); box-shadow: 0 6px 16px #9b7ff440; }
`;

// ─── Constants ────────────────────────────────────────────────────────────────
const CATEGORIES = {
  Food:          { icon: "🍔", color: "#ff6b6b" },
  Transport:     { icon: "🚗", color: "#f5c542" },
  Shopping:      { icon: "🛍️", color: "#9b7ff4" },
  Bills:         { icon: "⚡", color: "#5b9cf6" },
  Health:        { icon: "💊", color: "#f472b6" },
  Education:     { icon: "📚", color: "#34d399" },
  Entertainment: { icon: "🎬", color: "#ff8c42" },
  Savings:       { icon: "💰", color: "#22d3a5" },
  Other:         { icon: "📦", color: "#525870" },
};

const DEFAULT_BUDGETS = {
  Food: 8000, Transport: 4000, Shopping: 6000,
  Bills: 5000, Health: 3000, Entertainment: 3000,
};

const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const FULL_MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const WEEKDAYS    = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MAX_NAME    = 40;
const MAX_NOTE    = 80;
const MAX_AMOUNT  = 10_000_000;

// ─── Helpers ─────────────────────────────────────────────────────────────────
const fmt     = n => n >= 1000 ? `${(n/1000).toFixed(1)}k` : String(Math.round(n));
const fmtFull = n => `Rs ${n.toLocaleString("en-PK")}`;
const pct     = (a, b) => b === 0 ? 0 : Math.round((a / b) * 100);
const today   = () => new Date().toISOString().slice(0, 10);

function getMonthKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
}
function parseMonthKey(key) {
  const [y, m] = key.split("-");
  return { year: +y, month: +m - 1 };
}
function addMonths(key, delta) {
  const { year, month } = parseMonthKey(key);
  const d = new Date(year, month + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
}

// ─── Seed Data ────────────────────────────────────────────────────────────────
function seedData() {
  const now = new Date(); const txns = []; let id = 1;
  const add = (daysAgo, name, amount, cat, type, note = "") => {
    const d = new Date(now); d.setDate(d.getDate() - daysAgo);
    txns.push({ id: id++, name, amount, category: cat, type, note, date: d.toISOString().slice(0,10) });
  };
  add(0,  "Grocery Store",    1200, "Food",          "expense", "weekly groceries");
  add(1,  "Netflix",           450, "Entertainment", "expense");
  add(1,  "Freelance Work",   8000, "Other",         "income",  "web project");
  add(2,  "Uber",              320, "Transport",     "expense");
  add(3,  "Electricity Bill", 2100, "Bills",         "expense");
  add(4,  "Restaurant",        850, "Food",          "expense", "lunch with team");
  add(5,  "Pharmacy",          600, "Health",        "expense");
  add(6,  "Salary",          45000, "Other",         "income",  "monthly salary");
  add(7,  "Online Shopping",  3200, "Shopping",      "expense", "clothes");
  add(8,  "Petrol",           1800, "Transport",     "expense");
  add(9,  "Coffee Shop",       280, "Food",          "expense");
  add(10, "Internet Bill",    1500, "Bills",         "expense");
  add(11, "Gym Membership",   2000, "Health",        "expense");
  add(12, "Grocery Store",     950, "Food",          "expense");
  add(13, "Books",            1200, "Education",     "expense");
  add(14, "Movie Tickets",     600, "Entertainment", "expense");
  add(16, "Savings Transfer", 5000, "Savings",       "expense");
  add(17, "Freelance Work",   6000, "Other",         "income");
  add(18, "Mobile Recharge",   300, "Bills",         "expense");
  add(19, "Shoes",            2500, "Shopping",      "expense");
  add(20, "Restaurant",       1100, "Food",          "expense");
  add(22, "Pharmacy",          400, "Health",        "expense");
  add(23, "Grocery Store",    1050, "Food",          "expense");
  add(35, "Salary",          45000, "Other",         "income",  "monthly salary");
  add(36, "Grocery Store",    1300, "Food",          "expense");
  add(38, "Netflix",           450, "Entertainment", "expense");
  add(40, "Electricity Bill", 1900, "Bills",         "expense");
  add(42, "Online Shopping",  2700, "Shopping",      "expense");
  add(43, "Uber",              380, "Transport",     "expense");
  add(45, "Restaurant",        920, "Food",          "expense");
  add(47, "Gym",              2000, "Health",        "expense");
  add(50, "Internet Bill",    1500, "Bills",         "expense");
  add(52, "Freelance Work",   4500, "Other",         "income");
  add(55, "Books",             800, "Education",     "expense");
  add(65, "Salary",          42000, "Other",         "income",  "monthly salary");
  add(66, "Grocery Store",    1250, "Food",          "expense");
  add(68, "Netflix",           450, "Entertainment", "expense");
  add(70, "Electricity Bill", 2000, "Bills",         "expense");
  add(72, "Online Shopping",  1800, "Shopping",      "expense");
  add(74, "Restaurant",        780, "Food",          "expense");
  add(76, "Medicine",          400, "Health",        "expense");
  add(78, "Freelance Work",   3500, "Other",         "income");
  return txns;
}

// ─── Validation ───────────────────────────────────────────────────────────────
function validateForm(form) {
  const errors = {};
  const amt = parseFloat(form.amount);
  if (!form.amount || isNaN(amt))                       errors.amount = "Amount is required";
  else if (amt <= 0)                                    errors.amount = "Must be greater than 0";
  else if (amt > MAX_AMOUNT)                            errors.amount = `Max Rs ${MAX_AMOUNT.toLocaleString()}`;
  else if (!/^\d+(\.\d{0,2})?$/.test(form.amount))     errors.amount = "Max 2 decimal places";

  if (!form.name.trim())                                errors.name = "Description is required";
  else if (form.name.trim().length < 2)                 errors.name = "At least 2 characters";
  else if (form.name.length > MAX_NAME)                 errors.name = `Max ${MAX_NAME} characters`;

  if (!form.date)                                       errors.date = "Date is required";
  else if (new Date(form.date) > new Date())            errors.date = "Cannot be in the future";

  if (form.note.length > MAX_NOTE)                      errors.note = `Max ${MAX_NOTE} characters`;
  return errors;
}

// ─── CSV Export ───────────────────────────────────────────────────────────────
function exportCSV(transactions) {
  const header = "ID,Date,Description,Category,Type,Amount,Note";
  const rows = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .map(t => `${t.id},"${t.date}","${t.name.replace(/"/g,'""')}","${t.category}","${t.type}",${t.amount},"${(t.note||"").replace(/"/g,'""')}"`);
  const csv  = [header, ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href = url; a.download = `expense_tracker_${today()}.csv`;
  a.click(); URL.revokeObjectURL(url);
}

// ══════════════════════════════════════════════════════════════════════════════
// TOAST HOOK
// ══════════════════════════════════════════════════════════════════════════════
function useToast() {
  const [toasts, setToasts] = useState([]);
  const show = useCallback((msg, type = "success", duration = 2800) => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type, show: false }]);
    setTimeout(() => setToasts(t => t.map(x => x.id === id ? { ...x, show: true }  : x)), 10);
    setTimeout(() => setToasts(t => t.map(x => x.id === id ? { ...x, show: false } : x)), duration);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), duration + 500);
  }, []);
  return { toasts, show };
}

function ToastStack({ toasts }) {
  return (
    <div className="toast-wrap">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type} ${t.show ? "show" : ""}`}>{t.msg}</div>
      ))}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// CONFIRM MODAL
// ══════════════════════════════════════════════════════════════════════════════
function ConfirmModal({ title, subtitle, onConfirm, onCancel }) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-icon">🗑️</div>
        <div className="modal-title">{title}</div>
        <div className="modal-sub">{subtitle}</div>
        <div className="modal-actions">
          <button className="modal-btn cancel" onClick={onCancel}>Cancel</button>
          <button className="modal-btn danger" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// EDIT MODAL
// ══════════════════════════════════════════════════════════════════════════════
function EditModal({ transaction, onSave, onClose }) {
  const [form, setForm]     = useState({ amount: String(transaction.amount), name: transaction.name, category: transaction.category, type: transaction.type, note: transaction.note || "", date: transaction.date });
  const [errors, setErrors] = useState({});

  const handleSave = () => {
    const errs = validateForm(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    onSave({ ...transaction, ...form, amount: parseFloat(form.amount) });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="edit-modal-box" onClick={e => e.stopPropagation()}>
        <div className="edit-modal-title">✏️ Edit Transaction</div>
        <div className="edit-type-tabs">
          <button className={`ttab${form.type === "expense" ? " exp" : ""}`} onClick={() => setForm(f => ({ ...f, type: "expense" }))}>📤 Expense</button>
          <button className={`ttab${form.type === "income"  ? " inc" : ""}`} onClick={() => setForm(f => ({ ...f, type: "income"  }))}>📥 Income</button>
        </div>
        <div className="fields">
          <div className="field">
            <label>Amount (Rs)</label>
            <div className="iw"><span className="iico">₨</span>
              <input className={errors.amount ? "err" : ""} type="number" placeholder="0" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}/>
            </div>
            {errors.amount && <div className="ferr">⚠ {errors.amount}</div>}
          </div>
          <div className="field">
            <label>Description</label>
            <div className="iw"><span className="iico">✏️</span>
              <input className={errors.name ? "err" : ""} placeholder="e.g. Grocery Store" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} maxLength={MAX_NAME + 1}/>
            </div>
            {errors.name && <div className="ferr">⚠ {errors.name}</div>}
          </div>
          <div className="field">
            <label>Category</label>
            <div className="iw"><span className="iico">{CATEGORIES[form.category]?.icon}</span>
              <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                {Object.keys(CATEGORIES).map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="field">
            <label>Date</label>
            <div className="iw"><span className="iico">📅</span>
              <input className={errors.date ? "err" : ""} type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} max={today()}/>
            </div>
            {errors.date && <div className="ferr">⚠ {errors.date}</div>}
          </div>
          <div className="field">
            <label>Note (optional)</label>
            <div className="iw"><span className="iico">📝</span>
              <input className={errors.note ? "err" : ""} placeholder="Optional note" value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} maxLength={MAX_NOTE + 1}/>
            </div>
            {errors.note && <div className="ferr">⚠ {errors.note}</div>}
          </div>
        </div>
        <div className="edit-modal-actions">
          <button className="modal-btn cancel" onClick={onClose}>Cancel</button>
          <button className="modal-btn save"   onClick={handleSave}>💾 Save Changes</button>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [transactions, setTransactions] = useState(() => seedData());
  const [tab, setTab]                   = useState("analytics");
  const [form, setForm]                 = useState({ amount: "", name: "", category: "Food", type: "expense", note: "", date: today() });
  const [errors, setErrors]             = useState({});
  const [touched, setTouched]           = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [editTx, setEditTx]               = useState(null);
  const nowKey = getMonthKey(new Date().toISOString());
  const [viewMonth, setViewMonth] = useState(nowKey);
  const { toasts, show: showToast } = useToast();

  // Duplicate check
  const dupWarning = useMemo(() => {
    if (!form.name.trim() || !form.amount || isNaN(+form.amount) || +form.amount <= 0) return null;
    const dupe = transactions.find(t =>
      t.name.toLowerCase() === form.name.trim().toLowerCase() &&
      t.amount === +form.amount && t.type === form.type &&
      Math.abs(new Date() - new Date(t.date)) < 1000 * 60 * 60 * 24 * 2
    );
    return dupe ? `Similar: "${dupe.name}" Rs ${dupe.amount} on ${dupe.date}` : null;
  }, [form.name, form.amount, form.type, transactions]);

  // Live validation
  useEffect(() => {
    if (Object.keys(touched).length === 0) return;
    const errs = validateForm(form);
    const relevant = {};
    Object.keys(touched).forEach(k => { if (errs[k]) relevant[k] = errs[k]; });
    setErrors(relevant);
  }, [form, touched]);

  const touch = field => setTouched(t => ({ ...t, [field]: true }));

  const handleAdd = () => {
    setTouched({ amount: true, name: true, date: true, note: true });
    const errs = validateForm(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) { showToast("⚠ Fix the errors first", "error"); return; }
    const tx = { ...form, id: Date.now(), amount: parseFloat(form.amount), name: form.name.trim() };
    setTransactions(prev => [tx, ...prev]);
    setForm(f => ({ ...f, amount: "", name: "", note: "" }));
    setErrors({}); setTouched({});
    showToast(`✓ ${tx.type === "expense" ? "Expense" : "Income"} added — Rs ${tx.amount.toLocaleString()}`);
  };

  const handleDeleteConfirm = () => {
    setTransactions(prev => prev.filter(t => t.id !== deleteConfirm.id));
    showToast(`Deleted: ${deleteConfirm.name}`, "info");
    setDeleteConfirm(null);
  };

  const handleEditSave = updated => {
    setTransactions(prev => prev.map(t => t.id === updated.id ? updated : t));
    showToast(`Updated: ${updated.name}`);
    setEditTx(null);
  };

  const handleExport = () => {
    if (transactions.length === 0) { showToast("No data to export", "warning"); return; }
    exportCSV(transactions);
    showToast(`Exported ${transactions.length} records`, "info");
  };

  const totals = useMemo(() => {
    const inc = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const exp = transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    return { inc, exp, bal: inc - exp, count: transactions.length };
  }, [transactions]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }}/>
      <div className="app">

        {/* TOPBAR */}
        <div className="topbar">
          <div className="brand">
            <div className="brand-icon">💚</div>
            <div className="brand-name">Expense <span>Tracker</span></div>
          </div>
          <div className="topbar-actions">
            <button className="top-btn" onClick={handleExport}>📥 Export CSV</button>
          </div>
        </div>

        {/* NAV TABS */}
        <div className="nav-tabs">
          {[
            { id: "analytics",    icon: "📊", label: "Analytics"    },
            { id: "dashboard",    icon: "🏠", label: "Dashboard"    },
            { id: "transactions", icon: "📋", label: "Transactions" },
          ].map(t => (
            <button key={t.id} className={`nav-tab${tab === t.id ? " active" : ""}`} onClick={() => setTab(t.id)}>
              <div className="tab-dot"/>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        <div className="main">

          {/* FORM PANEL */}
          <div className="form-panel">
            <div className="panel-heading">Add Transaction</div>

            <div className={`amount-box${errors.amount && touched.amount ? " err" : ""}`}>
              <div className="amount-lbl">Amount (Rs)</div>
              <div className="amount-row">
                <span className="amt-sym">₨</span>
                <input className="amt-input" placeholder="0" type="number" min="0" max={MAX_AMOUNT}
                  value={form.amount}
                  onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                  onBlur={() => touch("amount")}
                  onKeyDown={e => e.key === "Enter" && handleAdd()}/>
              </div>
              {errors.amount && touched.amount && <div className="ferr" style={{ justifyContent: "center" }}>⚠ {errors.amount}</div>}
            </div>

            <div className="type-tabs">
              <button className={`ttab${form.type === "expense" ? " exp" : ""}`} onClick={() => setForm(f => ({ ...f, type: "expense" }))}>📤 Expense</button>
              <button className={`ttab${form.type === "income"  ? " inc" : ""}`} onClick={() => setForm(f => ({ ...f, type: "income"  }))}>📥 Income</button>
            </div>

            <div className="fields">
              <div className="field">
                <label>Description</label>
                <div className="iw"><span className="iico">✏️</span>
                  <input className={errors.name && touched.name ? "err" : ""}
                    placeholder="e.g. Grocery Store" value={form.name} maxLength={MAX_NAME + 1}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    onBlur={() => touch("name")}
                    onKeyDown={e => e.key === "Enter" && handleAdd()}/>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  {errors.name && touched.name && <div className="ferr">⚠ {errors.name}</div>}
                  <div className={`char-hint${form.name.length > MAX_NAME ? " over" : ""}`} style={{ marginLeft: "auto" }}>
                    {form.name.length}/{MAX_NAME}
                  </div>
                </div>
              </div>

              <div className="field">
                <label>Category</label>
                <div className="iw"><span className="iico">{CATEGORIES[form.category]?.icon}</span>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    {Object.keys(CATEGORIES).map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className="field">
                <label>Date</label>
                <div className="iw"><span className="iico">📅</span>
                  <input className={errors.date && touched.date ? "err" : ""} type="date" value={form.date}
                    max={today()}
                    onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                    onBlur={() => touch("date")}/>
                </div>
                {errors.date && touched.date && <div className="ferr">⚠ {errors.date}</div>}
              </div>

              <div className="field">
                <label>Note <span style={{ fontWeight: 400, textTransform: "none", fontSize: 9 }}>(optional)</span></label>
                <div className="iw"><span className="iico">📝</span>
                  <input className={errors.note && touched.note ? "err" : ""}
                    placeholder="Optional note" value={form.note} maxLength={MAX_NOTE + 1}
                    onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                    onBlur={() => touch("note")}/>
                </div>
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <div className={`char-hint${form.note.length > MAX_NOTE ? " over" : ""}`}>
                    {form.note.length}/{MAX_NOTE}
                  </div>
                </div>
              </div>
            </div>

            {dupWarning && (
              <div className="dup-warn"><span>⚠️</span><span>{dupWarning}</span></div>
            )}

            <button className={`sbtn ${form.type === "expense" ? "exp-btn" : "inc-btn"}`} onClick={handleAdd}>
              {form.type === "expense" ? "➕ Add Expense" : "➕ Add Income"}
            </button>

            {/* Mini Stats */}
            <div>
              <div className="panel-heading" style={{ marginBottom: 8 }}>Overview</div>
              <div className="mini-stats">
                {[
                  { lbl: "Total Income",  val: fmtFull(totals.inc), cls: "g" },
                  { lbl: "Total Expense", val: fmtFull(totals.exp), cls: "r" },
                  { lbl: "Net Balance",   val: fmtFull(totals.bal), cls: totals.bal >= 0 ? "g" : "r" },
                  { lbl: "Transactions",  val: totals.count,        cls: "b" },
                ].map(s => (
                  <div key={s.lbl} className="mini-stat-row">
                    <span className="mini-stat-lbl">{s.lbl}</span>
                    <span className={`mini-stat-val ${s.cls}`}>{s.val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT PANEL */}
          <div className="right-panel">
            {tab === "analytics"    && <AnalyticsView    transactions={transactions} viewMonth={viewMonth} setViewMonth={setViewMonth} nowKey={nowKey}/>}
            {tab === "dashboard"    && <DashboardView    transactions={transactions}/>}
            {tab === "transactions" && <TransactionsView transactions={transactions} onDeleteRequest={setDeleteConfirm} onEdit={setEditTx} onExport={handleExport}/>}
          </div>
        </div>

        {/* MODALS */}
        {deleteConfirm && (
          <ConfirmModal
            title="Delete Transaction?"
            subtitle={`"${deleteConfirm.name}" — Rs ${deleteConfirm.amount.toLocaleString()} will be permanently removed.`}
            onConfirm={handleDeleteConfirm}
            onCancel={() => setDeleteConfirm(null)}
          />
        )}
        {editTx && <EditModal transaction={editTx} onSave={handleEditSave} onClose={() => setEditTx(null)}/>}

        <ToastStack toasts={toasts}/>
      </div>
    </>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// ANALYTICS VIEW
// ══════════════════════════════════════════════════════════════════════════════
function AnalyticsView({ transactions, viewMonth, setViewMonth, nowKey }) {
  const monthTxns    = useMemo(() => transactions.filter(t => getMonthKey(t.date) === viewMonth), [transactions, viewMonth]);
  const prevMonthKey = addMonths(viewMonth, -1);
  const prevTxns     = useMemo(() => transactions.filter(t => getMonthKey(t.date) === prevMonthKey), [transactions, prevMonthKey]);

  const kpi = useMemo(() => {
    const income      = monthTxns.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expense     = monthTxns.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    const balance     = income - expense;
    const savingsRate = income > 0 ? Math.round((balance / income) * 100) : 0;
    const prevIncome  = prevTxns.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const prevExpense = prevTxns.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    return { income, expense, balance, savingsRate, count: monthTxns.length, prevIncome, prevExpense };
  }, [monthTxns, prevTxns]);

  const categoryData = useMemo(() => {
    const exp   = monthTxns.filter(t => t.type === "expense");
    const total = exp.reduce((s, t) => s + t.amount, 0);
    const map   = {};
    exp.forEach(t => { map[t.category] = (map[t.category] || 0) + t.amount; });
    return Object.entries(map).sort((a, b) => b[1] - a[1])
      .map(([cat, amt]) => ({ cat, amt, pct: total > 0 ? Math.round((amt / total) * 100) : 0, ...CATEGORIES[cat] }));
  }, [monthTxns]);

  const dailyData = useMemo(() => {
    const { year, month } = parseMonthKey(viewMonth);
    const days = new Date(year, month + 1, 0).getDate();
    const map  = {};
    monthTxns.filter(t => t.type === "expense").forEach(t => { const d = new Date(t.date).getDate(); map[d] = (map[d] || 0) + t.amount; });
    return Array.from({ length: days }, (_, i) => ({ day: i + 1, amt: map[i + 1] || 0 }));
  }, [monthTxns, viewMonth]);

  const weekdayData = useMemo(() => {
    const map = Array(7).fill(0);
    monthTxns.filter(t => t.type === "expense").forEach(t => { const w = new Date(t.date).getDay(); map[w] += t.amount; });
    return WEEKDAYS.map((d, i) => ({ day: d, amt: map[i] }));
  }, [monthTxns]);
  const maxWD = Math.max(...weekdayData.map(d => d.amt), 1);

  const merchantData = useMemo(() => {
    const map = {}, catMap = {};
    monthTxns.filter(t => t.type === "expense").forEach(t => { map[t.name] = (map[t.name] || 0) + t.amount; catMap[t.name] = t.category; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 7)
      .map(([name, amt]) => ({ name, amt, cat: catMap[name] }));
  }, [monthTxns]);
  const maxMerchant = Math.max(...merchantData.map(m => m.amt), 1);

  const last6Months = useMemo(() =>
    Array.from({ length: 6 }, (_, i) => {
      const key          = addMonths(viewMonth, -(5 - i));
      const { month, year } = parseMonthKey(key);
      const txns         = transactions.filter(t => getMonthKey(t.date) === key);
      const inc          = txns.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
      const exp          = txns.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
      return { month: MONTH_NAMES[month], year, inc, exp, net: inc - exp, key };
    }), [transactions, viewMonth]);

  const insights = useMemo(() => {
    const topCat    = categoryData[0];
    const highDay   = dailyData.reduce((m, d) => d.amt > m.amt ? d : m, { day: 0, amt: 0 });
    const activeDays = dailyData.filter(d => d.amt > 0).length;
    const avgDaily  = kpi.expense > 0 ? Math.round(kpi.expense / Math.max(activeDays, 1)) : 0;
    return { topCat, highDay, avgDaily };
  }, [categoryData, dailyData, kpi]);

  const budgetProgress = useMemo(() =>
    Object.entries(DEFAULT_BUDGETS).map(([cat, budget]) => {
      const spent  = monthTxns.filter(t => t.type === "expense" && t.category === cat).reduce((s, t) => s + t.amount, 0);
      const ratio  = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
      const status = ratio >= 100 ? "over" : ratio >= 80 ? "warn" : "ok";
      return { cat, budget, spent, ratio, status, ...CATEGORIES[cat] };
    }), [monthTxns]);

  const { year, month } = parseMonthKey(viewMonth);

  const CustomTT = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="custom-tt">
        <div className="tt-label">{label}</div>
        {payload.map((p, i) => (
          <div key={i} className="tt-value" style={{ color: p.color || "var(--text)" }}>
            Rs {p.value?.toLocaleString()}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="analytics-view">

      {/* Month Nav */}
      <div className="month-row">
        <div className="month-title">Analytics</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div className="month-nav">
            <button className="mnav-btn" onClick={() => setViewMonth(m => addMonths(m, -1))}>‹</button>
            <div className="mnav-label">{FULL_MONTHS[month]} {year}</div>
            <button className="mnav-btn" onClick={() => setViewMonth(m => addMonths(m,  1))}>›</button>
          </div>
          {viewMonth !== nowKey && <button className="mnav-today" onClick={() => setViewMonth(nowKey)}>Today</button>}
        </div>
      </div>

      {/* KPIs */}
      <div className="kpi-row">
        {[
          { cls: "k-income",  bg: "var(--green)",  icon: "🔵", label: "Income",       value: `Rs ${fmt(kpi.income)}`,   valCls: "g", change: kpi.prevIncome  > 0 ? pct(kpi.income  - kpi.prevIncome,  kpi.prevIncome)  : null, invertColor: false },
          { cls: "k-expense", bg: "var(--red)",    icon: "🔴", label: "Expenses",     value: `Rs ${fmt(kpi.expense)}`,  valCls: "r", change: kpi.prevExpense > 0 ? pct(kpi.expense - kpi.prevExpense, kpi.prevExpense) : null, invertColor: true  },
          { cls: "k-balance", bg: "var(--blue)",   icon: "🔵", label: "Net Balance",  value: `Rs ${fmt(kpi.balance)}`,  valCls: kpi.balance >= 0 ? "b" : "r" },
          { cls: "k-savings", bg: "var(--purple)", icon: "🔵", label: "Savings Rate", value: `${kpi.savingsRate}%`,     valCls: kpi.savingsRate >= 20 ? "p" : "r" },
          { cls: "k-txns",    bg: "var(--teal)",   icon: "🔵", label: "Transactions", value: kpi.count,                 valCls: "t" },
        ].map(k => <KpiCard key={k.cls} {...k}/>)}
      </div>

      {/* Insights */}
      <div className="insights-strip">
        <div className={`insight-pill ${insights.topCat ? "alert" : "info"}`}>
          <div className="insight-icon">{insights.topCat?.icon || "📦"}</div>
          <div className="insight-label">Top Category</div>
          <div className="insight-value" style={{ color: "var(--red)" }}>{insights.topCat?.cat || "—"}</div>
          <div className="insight-desc">{insights.topCat ? `Rs ${insights.topCat.amt.toLocaleString()} (${insights.topCat.pct}% of spend)` : "No data yet"}</div>
        </div>
        <div className={`insight-pill ${insights.highDay.amt > 0 ? "warn" : "info"}`}>
          <div className="insight-icon">📅</div>
          <div className="insight-label">Highest Spend Day</div>
          <div className="insight-value" style={{ color: "var(--yellow)" }}>Day {insights.highDay.day || "—"}</div>
          <div className="insight-desc">{insights.highDay.amt > 0 ? `Rs ${insights.highDay.amt.toLocaleString()} spent` : "No spending yet"}</div>
        </div>
        <div className={`insight-pill ${kpi.savingsRate >= 20 ? "good" : "alert"}`}>
          <div className="insight-icon">{kpi.savingsRate >= 20 ? "🎉" : "⚠️"}</div>
          <div className="insight-label">Savings Rate</div>
          <div className="insight-value" style={{ color: kpi.savingsRate >= 20 ? "var(--green)" : "var(--red)" }}>{kpi.savingsRate}%</div>
          <div className="insight-desc">{kpi.savingsRate >= 20 ? "Above 20% target — great!" : "Below 20% — try to cut costs"}</div>
        </div>
        <div className="insight-pill info">
          <div className="insight-icon">📊</div>
          <div className="insight-label">Avg Daily Spend</div>
          <div className="insight-value" style={{ color: "var(--blue)" }}>Rs {fmt(insights.avgDaily)}</div>
          <div className="insight-desc">Per active spending day this month</div>
        </div>
      </div>

      {/* 6-Month Cashflow */}
      <div className="a-card">
        <div className="a-header">
          <div>
            <div className="a-title">📈 6-Month Cashflow</div>
            <div className="a-subtitle">Income vs Expenses — last 6 months</div>
          </div>
        </div>
        <div className="cf-legend">
          <div className="cf-leg-item"><div className="cf-leg-dot" style={{ background: "var(--green)" }}/>Income</div>
          <div className="cf-leg-item"><div className="cf-leg-dot" style={{ background: "var(--red)" }}/>Expenses</div>
          <div className="cf-leg-item"><div className="cf-leg-dot" style={{ background: "var(--blue)" }}/>Net</div>
        </div>
        {last6Months.some(m => m.inc > 0 || m.exp > 0) ? (
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={last6Months} barSize={16} barGap={4}>
              <CartesianGrid vertical={false} stroke="#ffffff06"/>
              <XAxis dataKey="month" tick={{ fill: "#525870", fontSize: 11, fontFamily: "var(--mono)" }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill: "#525870", fontSize: 10, fontFamily: "var(--mono)" }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`}/>
              <Tooltip content={<CustomTT/>}/>
              <Bar dataKey="inc" fill="var(--green)" opacity={0.85} radius={[4,4,0,0]} name="Income"/>
              <Bar dataKey="exp" fill="var(--red)"   opacity={0.85} radius={[4,4,0,0]} name="Expenses"/>
              <Bar dataKey="net" fill="var(--blue)"  opacity={0.7}  radius={[4,4,0,0]} name="Net"/>
            </BarChart>
          </ResponsiveContainer>
        ) : <div className="chart-empty"><span style={{fontSize:28}}>📊</span>No data yet</div>}
      </div>

      {/* Category + Daily */}
      <div className="analytics-grid">
        <div className="a-card">
          <div className="a-header"><div>
            <div className="a-title">🏷️ Category Breakdown</div>
            <div className="a-subtitle">Where your money goes this month</div>
          </div></div>
          {categoryData.length > 0 ? (
            <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
              <ResponsiveContainer width={120} height={120}>
                <PieChart>
                  <Pie data={categoryData} dataKey="amt" nameKey="cat" innerRadius={32} outerRadius={54} paddingAngle={3}>
                    {categoryData.map((c, i) => <Cell key={i} fill={c.color || "#525870"} stroke="none"/>)}
                  </Pie>
                  <Tooltip content={({ active, payload }) => active && payload?.length ? (
                    <div className="custom-tt">
                      <div className="tt-label">{payload[0].name}</div>
                      <div className="tt-value" style={{ color: payload[0].payload.color }}>Rs {payload[0].value?.toLocaleString()}</div>
                    </div>
                  ) : null}/>
                </PieChart>
              </ResponsiveContainer>
              <div className="cat-breakdown" style={{ flex: 1 }}>
                {categoryData.slice(0, 6).map(c => (
                  <div key={c.cat} className="cat-row">
                    <div className="cat-icon">{c.icon}</div>
                    <div className="cat-info"><div className="cat-name">{c.cat}</div></div>
                    <div className="cat-track"><div className="cat-fill" style={{ width: `${c.pct}%`, background: c.color || "var(--muted)" }}/></div>
                    <div className="cat-pct" style={{ color: c.color || "var(--muted)" }}>{c.pct}%</div>
                    <div className="cat-amt">Rs {fmt(c.amt)}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : <div className="chart-empty"><span style={{fontSize:28}}>🏷️</span>No expense data</div>}
        </div>

        <div className="a-card">
          <div className="a-header"><div>
            <div className="a-title">📅 Daily Spending</div>
            <div className="a-subtitle">{FULL_MONTHS[month]} — day by day</div>
          </div></div>
          {dailyData.some(d => d.amt > 0) ? (
            <ResponsiveContainer width="100%" height={150}>
              <AreaChart data={dailyData}>
                <defs>
                  <linearGradient id="dg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="var(--red)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--red)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#ffffff05"/>
                <XAxis dataKey="day" tick={{ fill: "#525870", fontSize: 9, fontFamily: "var(--mono)" }} axisLine={false} tickLine={false} interval={4}/>
                <YAxis hide/>
                <Tooltip content={({ active, payload, label }) => active && payload?.length ? (
                  <div className="custom-tt">
                    <div className="tt-label">Day {label}</div>
                    <div className="tt-value" style={{ color: "var(--red)" }}>Rs {payload[0]?.value?.toLocaleString()}</div>
                  </div>
                ) : null}/>
                <Area type="monotone" dataKey="amt" stroke="var(--red)" strokeWidth={2} fill="url(#dg)" dot={false}/>
              </AreaChart>
            </ResponsiveContainer>
          ) : <div className="chart-empty"><span style={{fontSize:28}}>📅</span>No spending data</div>}
        </div>

        <div className="a-card">
          <div className="a-header"><div>
            <div className="a-title">📆 Weekday Pattern</div>
            <div className="a-subtitle">Which day you spend the most</div>
          </div></div>
          <div className="weekday-chart">
            {weekdayData.map(d => (
              <div key={d.day} className="wd-col">
                <div className="wd-bar-wrap">
                  <div className="wd-bar" style={{
                    height: `${maxWD > 0 ? Math.max((d.amt / maxWD) * 76, 2) : 2}px`,
                    background: d.amt === maxWD && d.amt > 0 ? "var(--purple)" : "var(--s3)",
                  }}/>
                </div>
                <div className="wd-label" style={{ color: d.amt === maxWD && d.amt > 0 ? "var(--purple)" : "var(--muted)" }}>{d.day}</div>
                <div className="wd-amt">{d.amt > 0 ? `${(d.amt/1000).toFixed(1)}k` : ""}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="a-card">
          <div className="a-header"><div>
            <div className="a-title">🏪 Top Merchants</div>
            <div className="a-subtitle">Biggest expense sources</div>
          </div></div>
          {merchantData.length > 0 ? (
            <div className="merchant-list">
              {merchantData.map((m, i) => (
                <div key={m.name} className="merchant-item">
                  <div className="merchant-rank">#{i+1}</div>
                  <div className="merchant-ico">{CATEGORIES[m.cat]?.icon || "📦"}</div>
                  <div className="merchant-body">
                    <div className="merchant-name">{m.name}</div>
                    <div className="merchant-cat">{m.cat}</div>
                  </div>
                  <div className="merchant-bar-wrap">
                    <div className="merchant-bar-bg">
                      <div className="merchant-bar-fill" style={{ width: `${pct(m.amt, maxMerchant)}%`, background: CATEGORIES[m.cat]?.color || "var(--muted)" }}/>
                    </div>
                  </div>
                  <div className="merchant-amt">Rs {fmt(m.amt)}</div>
                </div>
              ))}
            </div>
          ) : <div className="chart-empty"><span style={{fontSize:28}}>🏪</span>No merchants yet</div>}
        </div>
      </div>

      {/* Budget Progress */}
      <div className="a-card">
        <div className="a-header"><div>
          <div className="a-title">🎯 Budget Progress</div>
          <div className="a-subtitle">Monthly spending vs limits — {FULL_MONTHS[month]}</div>
        </div></div>
        <div className="budget-section">
          {budgetProgress.map(b => (
            <div key={b.cat} className="budget-item-row">
              <div className="budget-top">
                <div className="budget-name">
                  {b.icon} {b.cat}
                  {b.status === "over" && <span className="budget-over-tag">OVER</span>}
                </div>
                <div className="budget-numbers">Rs {b.spent.toLocaleString()} / Rs {b.budget.toLocaleString()}</div>
              </div>
              <div className="budget-track">
                <div className={`budget-fill ${b.status}`} style={{ width: `${b.ratio}%` }}/>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Summary */}
      <div className="a-card">
        <div className="a-header"><div>
          <div className="a-title">🗂️ Monthly Summary</div>
          <div className="a-subtitle">Last 6 months at a glance</div>
        </div></div>
        <div className="month-compare-grid">
          {last6Months.map(m => (
            <div key={m.key} className="mc-card" style={m.key === viewMonth ? { borderColor: "var(--green)", background: "#22d3a508" } : {}}>
              <div className="mc-month">{m.month} {m.year}</div>
              <div className="mc-amounts">
                <div className="mc-row"><span className="mc-lbl">Income</span><span className="mc-val g">Rs {fmt(m.inc)}</span></div>
                <div className="mc-row"><span className="mc-lbl">Expense</span><span className="mc-val r">Rs {fmt(m.exp)}</span></div>
                <div className="mc-row"><span className="mc-lbl">Net</span><span className="mc-val" style={{ color: m.net >= 0 ? "var(--blue)" : "var(--red)" }}>{m.net >= 0 ? "+" : ""}Rs {fmt(m.net)}</span></div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

function KpiCard({ cls, bg, icon, label, value, valCls, change, unit, invertColor }) {
  const dir = change > 0 ? "up" : change < 0 ? "down" : "neutral";
  const displayDir = invertColor ? (dir === "up" ? "down" : dir === "down" ? "up" : dir) : dir;
  return (
    <div className={`kpi-card ${cls}`}>
      <div className="kpi-bg" style={{ background: bg }}/>
      <div className="kpi-icon">{icon}</div>
      <div className="kpi-label">{label}</div>
      <div className={`kpi-value ${valCls}`}>{value}</div>
      {change !== null && change !== undefined && (
        <div className={`kpi-change ${displayDir}`}>
          {dir === "up" ? "▲" : dir === "down" ? "▼" : "—"} {Math.abs(change)}{unit} vs last month
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// DASHBOARD VIEW
// ══════════════════════════════════════════════════════════════════════════════
function DashboardView({ transactions }) {
  const totals = useMemo(() => {
    const inc = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const exp = transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    return { inc, exp, bal: inc - exp, count: transactions.length };
  }, [transactions]);

  const catData = useMemo(() => {
    const map = {};
    transactions.filter(t => t.type === "expense").forEach(t => { map[t.category] = (map[t.category] || 0) + t.amount; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => ({ cat, amt, ...CATEGORIES[cat] }));
  }, [transactions]);

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
      <div className="summary-strip">
        {[
          { lbl: "Total Income",  val: `Rs ${totals.inc.toLocaleString()}`, cls: "g", tag: "sg" },
          { lbl: "Total Expense", val: `Rs ${totals.exp.toLocaleString()}`, cls: "r", tag: "sr" },
          { lbl: "Net Balance",   val: `Rs ${totals.bal.toLocaleString()}`, cls: totals.bal >= 0 ? "b" : "r", tag: "sb" },
          { lbl: "Transactions",  val: totals.count,                        cls: "p", tag: "sp" },
        ].map(s => (
          <div key={s.lbl} className={`scard ${s.tag}`}>
            <div className="scard-lbl">{s.lbl}</div>
            <div className={`scard-val ${s.cls}`}>{s.val}</div>
          </div>
        ))}
      </div>
      <div className="charts-view">
        <div className="charts-row two">
          <div className="chart-card">
            <div className="chart-title">📊 Expense Categories</div>
            <div className="chart-subtitle">All time breakdown</div>
            {catData.length > 0 ? (
              <ResponsiveContainer width="100%" height={190}>
                <PieChart>
                  <Pie data={catData} dataKey="amt" nameKey="cat" innerRadius={50} outerRadius={80} paddingAngle={3}>
                    {catData.map((c, i) => <Cell key={i} fill={c.color || "#525870"} stroke="none"/>)}
                  </Pie>
                  <Tooltip content={({ active, payload }) => active && payload?.length ? (
                    <div className="custom-tt">
                      <div className="tt-label">{payload[0].name}</div>
                      <div className="tt-value">Rs {payload[0].value?.toLocaleString()}</div>
                    </div>
                  ) : null}/>
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="chart-empty"><span style={{fontSize:28}}>📊</span>No data</div>}
            <div className="legend-row">
              {catData.slice(0, 5).map(c => (
                <div key={c.cat} className="legend-item">
                  <div className="legend-dot" style={{ background: c.color || "var(--muted)" }}/>
                  {c.cat}
                </div>
              ))}
            </div>
          </div>
          <div className="chart-card">
            <div className="chart-title">💰 Income vs Expense</div>
            <div className="chart-subtitle">All time comparison</div>
            <ResponsiveContainer width="100%" height={190}>
              <BarChart data={[{ name: "Total", Income: totals.inc, Expense: totals.exp }]} barSize={44}>
                <CartesianGrid vertical={false} stroke="#ffffff06"/>
                <XAxis dataKey="name" tick={{ fill: "#525870", fontSize: 11 }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fill: "#525870", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`}/>
                <Tooltip content={({ active, payload, label }) => active && payload?.length ? (
                  <div className="custom-tt">
                    <div className="tt-label">{label}</div>
                    {payload.map((p, i) => <div key={i} className="tt-value" style={{ color: p.fill }}>{p.name}: Rs {p.value?.toLocaleString()}</div>)}
                  </div>
                ) : null}/>
                <Bar dataKey="Income"  fill="var(--green)" radius={[6,6,0,0]}/>
                <Bar dataKey="Expense" fill="var(--red)"   radius={[6,6,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TRANSACTIONS VIEW
// ══════════════════════════════════════════════════════════════════════════════
function TransactionsView({ transactions, onDeleteRequest, onEdit, onExport }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date");

  const filtered = useMemo(() =>
    transactions
      .filter(t => filter === "all" || t.type === filter)
      .filter(t => !search ||
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.category.toLowerCase().includes(search.toLowerCase()) ||
        t.note?.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => {
        if (sortBy === "date")   return new Date(b.date) - new Date(a.date);
        if (sortBy === "amount") return b.amount - a.amount;
        if (sortBy === "name")   return a.name.localeCompare(b.name);
        return 0;
      }), [transactions, filter, search, sortBy]);

  return (
    <div className="list-view">
      <div className="filter-bar">
        <div className="search-box">
          <span style={{ color: "var(--muted)", fontSize: 13 }}>🔍</span>
          <input placeholder="Search name, category, note…" value={search} onChange={e => setSearch(e.target.value)}/>
          {search && <span style={{ cursor: "pointer", color: "var(--muted)", fontSize: 12 }} onClick={() => setSearch("")}>✕</span>}
        </div>
        <select className="fselect" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="all">All Types</option>
          <option value="expense">Expenses</option>
          <option value="income">Income</option>
        </select>
        <select className="fselect" value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="date">Date ↓</option>
          <option value="amount">Amount ↓</option>
          <option value="name">Name A–Z</option>
        </select>
        <button className="csv-btn" onClick={onExport}>📥 CSV</button>
        <div className="count-badge">{filtered.length}</div>
      </div>

      <div className="list-area">
        {filtered.length === 0 ? (
          <div className="empty">
            <div className="empty-ico">📭</div>
            <div className="empty-title">Nothing found</div>
            <div className="empty-sub">{search ? "Try a different search term" : "Add your first transaction!"}</div>
          </div>
        ) : filtered.map(t => (
          <div key={t.id} className="tx-card">
            <div className="tx-ico" style={{ background: t.type === "expense" ? "#ff6b6b18" : "#22d3a518" }}>
              {CATEGORIES[t.category]?.icon || "📦"}
            </div>
            <div className="tx-body">
              <div className="tx-name">{t.name}</div>
              <div className="tx-meta">
                <span className="tx-tag">{t.category}</span>
                <span>{t.date}</span>
                {t.note && <span style={{ fontStyle: "italic" }}>{t.note}</span>}
              </div>
            </div>
            <div className="tx-right">
              <div className={`tx-amount ${t.type}`}>
                {t.type === "income" ? "+" : "−"}Rs {t.amount.toLocaleString()}
              </div>
              <button className="act-btn edit" title="Edit"   onClick={() => onEdit(t)}>✏️</button>
              <button className="act-btn del"  title="Delete" onClick={() => onDeleteRequest(t)}>🗑️</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}