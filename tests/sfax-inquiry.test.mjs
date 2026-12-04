import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

let smtp, app, origin, rejectMail = false;
const captured = [];
const sockets = new Set();
const valid = { company: '스마트팩토리 전송 테스트', name: '테스트 담당자', email: 'reply@example.com', phone: '010-0000-0000', message: '생산 실적과 LOT 추적을 연계하고 싶습니다.\n물류 연계도 검토합니다.', industry: '기계·자동차부품', system: 'ERP는 있고 현장 연계가 필요', needs: ['제조·물류 운영 솔루션', 'Vision AI 물류·불량 검출'], to: 'ignored@example.com' };
const post = (body, headers = {}) => fetch(origin + '/api/sfax-inquiry', { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });

before(async () => {
  smtp = net.createServer(socket => {
    sockets.add(socket); socket.on('close', () => sockets.delete(socket));
    socket.setEncoding('utf8'); socket.write('220 local-test SMTP\r\n');
    let buffer = '', data = false, message = '', recipient = '';
    socket.on('data', chunk => {
      buffer += chunk;
      while (buffer.includes('\r\n')) {
        const end = buffer.indexOf('\r\n'), line = buffer.slice(0, end); buffer = buffer.slice(end + 2);
        if (data) {
          if (line === '.') { data = false; captured.push({ recipient, message }); socket.write('250 accepted\r\n'); }
          else message += line + '\r\n';
        } else if (/^EHLO|^HELO/.test(line)) socket.write('250-local-test\r\n250 AUTH PLAIN LOGIN\r\n');
        else if (/^AUTH/.test(line)) socket.write('235 authenticated\r\n');
        else if (/^MAIL FROM/.test(line)) { message = ''; socket.write('250 sender OK\r\n'); }
        else if (/^RCPT TO/.test(line)) { recipient = line; socket.write(rejectMail ? '550 rejected for test\r\n' : '250 recipient OK\r\n'); }
        else if (line === 'DATA') { data = true; socket.write('354 Send data\r\n'); }
        else if (line === 'QUIT') socket.end('221 goodbye\r\n');
        else socket.write('250 OK\r\n');
      }
    });
  });
  await new Promise(resolve => smtp.listen(0, '127.0.0.1', resolve));
  const reserve = net.createServer(); await new Promise(resolve => reserve.listen(0, '127.0.0.1', resolve));
  const port = reserve.address().port; await new Promise(resolve => reserve.close(resolve));
  origin = `http://127.0.0.1:${port}`;
  app = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    env: { ...process.env, SMTP_HOST: '127.0.0.1', SMTP_PORT: String(smtp.address().port), SMTP_USER: 'test@example.com', SMTP_PASS: 'local-test-only', ADMIN_EMAIL: 'different@example.com' }, stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  app.stdout.on('data', data => output += data);
  app.stderr.on('data', data => output += data);
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    if (app.exitCode !== null) throw new Error('Next server exited: ' + output);
    try { if ((await fetch(origin + '/websample')).ok) return; } catch {}
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error('Next server did not start: ' + output);
});
after(async () => {
  app?.kill('SIGTERM');
  for (const socket of sockets) socket.destroy();
  if (smtp) await new Promise(resolve => smtp.close(resolve));
});


const decode = message => {
  const body = message.split('\r\n\r\n').slice(1).join('\r\n\r\n');
  return /Content-Transfer-Encoding: base64/i.test(message) ? Buffer.from(body.replace(/\s/g, ''), 'base64').toString('utf8') : Buffer.from(body.replace(/=\r\n/g, '').replace(/=([A-F0-9]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16))), 'latin1').toString('utf8');
};
test('SFAX form posts to server without mail-app navigation', async () => {
  const html=await readFile(new URL('../public/sfax/index.html',import.meta.url),'utf8');
  const js=await readFile(new URL('../public/sfax/app.js',import.meta.url),'utf8');
  assert.match(html,/action="\/api\/sfax-inquiry" method="post"/);
  assert.match(html,/상담 요청 보내기/);
  assert.match(js,/fetch\(inquiryForm.action/);
  assert.doesNotMatch(js,/mailto:|window.location.href=inquiryForm.action|메일 앱에서/);
});
test('invalid fields, oversized data and foreign origin never send mail', async () => {
  for (const body of [null, [], {...valid,company:''}, {...valid,name:'  '}, {...valid,email:'bad-address'}, {...valid,needs:'wrong'}, {...valid,needs:['unknown']}, {...valid,name:'Name\r\nBcc: attacker@example.com'}, {...valid,message:'x'.repeat(1501)}, {...valid,phone:12}]) assert.equal((await post(body)).status,400);
  assert.equal((await post(valid,{Origin:'https://other.example'})).status,403);
  assert.equal((await post({...valid,message:'x'.repeat(18000)})).status,413);
  const malformed=await fetch(origin+'/api/sfax-inquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:'{'});
  assert.equal(malformed.status,400);
  assert.equal(captured.length,0);
});
test('inquiry delivers all fields with reply-to only to the required recipient', async () => {
  const response=await post(valid,{Origin:origin});
  assert.equal(response.status,200);assert.equal((await response.json()).success,true);
  assert.equal(captured.length,1);
  assert.equal(captured[0].recipient,'RCPT TO:<min@stealthinteractive.co.kr>');
  assert.match(captured[0].message,/Reply-To:.*<reply@example.com>/);
  const text=decode(captured[0].message);
  for(const field of [valid.company,valid.name,valid.email,valid.phone,valid.message,valid.industry,valid.system,...valid.needs]) assert(text.includes(field),field);
  assert(!captured[0].message.includes('ignored@example.com'));
});
test('SMTP rejection reports failure and a subsequent retry can succeed', async () => {
  rejectMail=true;
  const failure=await post(valid);
  assert.equal(failure.status,502);assert.equal((await failure.json()).success,false);
  assert.equal(captured.length,1);
  rejectMail=false;
  const retry=await post({...valid,phone:'',industry:'',system:'',needs:[]});
  assert.equal(retry.status,200);assert.equal((await retry.json()).success,true);
  assert.equal(captured.length,2);
  assert(decode(captured[1].message).includes('미입력'));
});
test('repeated submissions are limited without sending another mail', async () => {
  await post(valid);await post(valid);
  const count=captured.length;
  const blocked=await post(valid);
  assert.equal(blocked.status,429);assert.equal((await blocked.json()).success,false);
  assert.equal(captured.length,count);
});
