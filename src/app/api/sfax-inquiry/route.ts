import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export const runtime = 'nodejs';
const recipient = 'min@stealthinteractive.co.kr';
const attempts = new Map<string, { count: number; expires: number }>();
const interests = new Set(['제조·물류 운영 솔루션', '제조 빅데이터 플랫폼', '안전환경 통합관리 솔루션', '그룹웨어·전자증빙 솔루션', 'Vision AI 물류·불량 검출', '3D 시뮬레이션·디지털트윈']);
const limits: Record<string, number> = { company: 100, name: 80, email: 254, phone: 40, message: 1500, industry: 100, system: 100 };

export async function POST(request: Request) {
  const respond = (message: string, status: number, success = false) => NextResponse.json({ success, message }, { status });
  const origin = request.headers.get('origin');
  if (origin) {
    try {
      if (new URL(origin).host !== request.headers.get('host')) return respond('현재 홈페이지에서 다시 문의해 주세요.', 403);
    } catch { return respond('현재 홈페이지에서 다시 문의해 주세요.', 403); }
  }
  let body;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw) > 16000) return respond('문의 내용이 너무 깁니다.', 413);
    body = JSON.parse(raw);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('Invalid body');
  } catch { return respond('입력 내용을 확인해 주세요.', 400); }
  const fields: Record<string, string> = {};
  for (const [key, max] of Object.entries(limits)) {
    if (body[key] !== undefined && typeof body[key] !== 'string') return respond('입력 내용을 확인해 주세요.', 400);
    fields[key] = (body[key] || '').trim();
    if (fields[key].length > max || (key !== 'message' && /[\r\n]/.test(fields[key]))) return respond('입력 내용의 길이와 형식을 확인해 주세요.', 400);
  }
  if (!fields.company || !fields.name || !fields.message || !/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(fields.email)) return respond('회사명, 담당자명, 이메일과 상담 내용을 확인해 주세요.', 400);
  const needs = body.needs ?? [];
  if (!Array.isArray(needs) || needs.length > interests.size || needs.some(item => typeof item !== 'string' || !interests.has(item))) return respond('관심 과제를 확인해 주세요.', 400);
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return respond('메일 연결을 확인하고 있습니다. 잠시 후 다시 시도하거나 min@stealthinteractive.co.kr로 문의해 주세요.', 503);
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  const now = Date.now();
  for (const [key, value] of attempts) if (value.expires <= now) attempts.delete(key);
  const entry = attempts.get(ip) || { count: 0, expires: now + 10 * 60 * 1000 };
  if (entry.count >= 5) return respond('문의가 여러 번 접수되었습니다. 잠시 후 다시 시도해 주세요.', 429);
  if (attempts.size < 5000 || attempts.has(ip)) attempts.set(ip, { ...entry, count: entry.count + 1 });
  const port = Number(process.env.SMTP_PORT || 465);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST, port, secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
  });
  try {
    const info = await transport.sendMail({
      from: { name: 'STEALTH SMART FACTORY AX', address: process.env.SMTP_USER },
      to: recipient, replyTo: { name: fields.name, address: fields.email },
      subject: `[SMART FACTORY AX] ${fields.company} · 프로젝트 상담 요청`,
      text: ['SMART FACTORY AX 프로젝트 상담 요청', '', `회사명: ${fields.company}`, `담당자: ${fields.name}`, `이메일: ${fields.email}`, `연락처: ${fields.phone || '미입력'}`, '', `업종: ${fields.industry || '상담 후 결정'}`, `현재 시스템: ${fields.system || '상담 후 확인'}`, `관심 과제: ${[...new Set(needs)].join(', ') || '상담 후 결정'}`, '', '상담 내용', fields.message, '', '접수 경로: https://www.stealthinteractive.co.kr/sfax'].join('\n'),
    });
    if (!info.accepted?.some(address => (typeof address === 'string' ? address : address.address).toLowerCase() === recipient)) throw new Error('Recipient not accepted');
    return respond('상담 요청이 전송되었습니다. 남겨주신 이메일로 연락드리겠습니다.', 200, true);
  } catch {
    return respond('메일 전송에 실패했습니다. 입력 내용은 유지됩니다. 다시 시도하거나 min@stealthinteractive.co.kr로 문의해 주세요.', 502);
  } finally { transport.close(); }
}
