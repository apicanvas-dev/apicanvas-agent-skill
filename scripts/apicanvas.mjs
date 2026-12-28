#!/usr/bin/env node
/**
 * Zero-dependency CLI helper for API Canvas (https://apihuabu.cc/?lang=en).
 * Usage:
 *   API_CANVAS_KEY=sk-hb-... node scripts/apicanvas.mjs models --kind video --status green
 *   API_CANVAS_KEY=sk-hb-... node scripts/apicanvas.mjs quote --model prod_xxx --prompt "..." --duration 5 --size 720P
 *   API_CANVAS_KEY=sk-hb-... node scripts/apicanvas.mjs generate --kind video --model prod_xxx --prompt "..." --out ./out.mp4
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const BASE_URL = (process.env.API_CANVAS_BASE_URL || 'https://api.apihuabu.cc').replace(/\/+$/, '');
const API_KEY = (process.env.API_CANVAS_KEY || '').trim();

function parseArgs(argv) {
  const cmd = argv[0] || 'help';
  const opts = {};
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        opts[k] = true;
      } else {
        opts[k] = next;
        i++;
      }
    }
  }
  return { cmd, opts };
}

async function apiFetch(route, { method = 'GET', body } = {}) {
  if (!API_KEY) {
    throw new Error('Missing API_CANVAS_KEY env var. Get one at https://apihuabu.cc/?lang=en');
  }
  const headers = { Authorization: `Bearer ${API_KEY}` };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${BASE_URL}${route}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status} on ${method} ${route}`);
  return data;
}

function buildPayload(opts) {
  const payload = {
    modelId: String(opts.model || '').trim(),
    prompt: String(opts.prompt || ''),
  };
  if (!payload.modelId) throw new Error('--model is required');
  if (opts.ratio) payload.ratio = String(opts.ratio);
  if (opts.size) payload.size = String(opts.size);
  if (opts.duration) payload.duration = Number(opts.duration);
  if (opts.count) payload.count = Number(opts.count);
  if (opts.audio) payload.generateAudio = true;
  if (opts['image-url']) payload.image_urls = String(opts['image-url']).split(',').map((s) => s.trim()).filter(Boolean);
  return payload;
}

async function main() {
  const { cmd, opts } = parseArgs(process.argv.slice(2));
  if (cmd === 'help' || opts.help) {
    console.log('Commands: models | balance | quote | generate');
    return;
  }
  if (cmd === 'balance') {
    console.log(JSON.stringify(await apiFetch('/v1/balance'), null, 2));
    return;
  }
  if (cmd === 'models') {
    const qs = new URLSearchParams();
    if (opts.kind && opts.kind !== 'all') qs.set('kind', String(opts.kind));
    if (opts.status && opts.status !== 'all') qs.set('status', String(opts.status));
    const res = await apiFetch(`/v1/models${qs.toString() ? `?${qs}` : ''}`);
    const list = (res.data || []).slice(0, Number(opts.limit || 25)).map((m) => ({
      id: m.id,
      name: m.name,
      kind: m.kind,
      priceNote: m.priceNote,
      status: m.modelStatus?.level,
    }));
    console.log(JSON.stringify({ count: res.count, shown: list.length, items: list }, null, 2));
    return;
  }
  if (cmd === 'quote') {
    const res = await apiFetch('/v1/quote', { method: 'POST', body: buildPayload(opts) });
    console.log(JSON.stringify(res, null, 2));
    return;
  }
  if (cmd === 'generate') {
    const kind = String(opts.kind || 'video');
    const endpoint =
      kind === 'image' ? '/v1/images/generations' :
      kind === 'audio' ? '/v1/audio/generations' :
      '/v1/videos/generations';
    const payload = buildPayload(opts);
    payload.requestKey = String(opts['request-key'] || `skill-${crypto.randomBytes(8).toString('hex')}`);
    const task = await apiFetch(endpoint, { method: 'POST', body: payload });
    const taskId = task.id;
    let done = null;
    for (let i = 0; i < 180; i++) {
      await new Promise((r) => setTimeout(r, 4000));
      const polled = await apiFetch('/v1/tasks/query', { method: 'POST', body: { taskIds: [taskId] } });
      const item = (polled.items || [])[0];
      if (!item) continue;
      if (['completed', 'failed', 'interrupted', 'review'].includes(item.status)) {
        done = item;
        break;
      }
    }
    if (!done || done.status !== 'completed') {
      throw new Error(`Task ${taskId} ended with status=${done?.status || 'timeout'}: ${done?.error || ''}`);
    }
    const first = (done.outputs || [])[0];
    let savedTo = null;
    if (first?.assetId && opts.out) {
      const dl = await apiFetch(`/v1/assets/${first.assetId}/download`, { method: 'POST', body: {} });
      const binRes = await fetch(dl.url);
      if (!binRes.ok) throw new Error(`Download failed HTTP ${binRes.status}`);
      const outPath = path.resolve(String(opts.out));
      await fs.mkdir(path.dirname(outPath), { recursive: true });
      await fs.writeFile(outPath, Buffer.from(await binRes.arrayBuffer()));
      savedTo = outPath;
    }
    console.log(JSON.stringify({ taskId, status: done.status, amountYuan: done.amountYuan, savedTo, outputs: done.outputs }, null, 2));
    return;
  }
  throw new Error(`Unknown command: ${cmd}`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
