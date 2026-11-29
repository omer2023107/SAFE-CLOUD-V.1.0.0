// SAFE CLOUD — Hosting Fleet, IDE, DB, API Keys & Env Vars Module
      function getSelectedApp() {
        return state.apps.find(a => a.id === state.selectedAppId) || state.apps[0];
      }

      function renderFleetOverview() {
        const total = state.apps.length;
        const online = state.apps.filter(a => a.status === 'online').length;
        const dbs = state.apps.filter(a => a.dbEngine && a.dbEngine !== 'None').length;
        const extConnected = state.meshNodes.filter(n => n.connected).length;
        const avgSec = total > 0
          ? Math.round(state.apps.reduce((sum, a) => sum + computeSecurityScore(runDeterministicRules(a.config)), 0) / total)
          : 0;

        document.getElementById('fleet-online').textContent = `${online} / ${total}`;
        document.getElementById('fleet-dbs').textContent = String(dbs);
        document.getElementById('fleet-ext').textContent = `${extConnected} / ${state.meshNodes.length}`;
        const avgEl = document.getElementById('fleet-avg-sec');
        avgEl.textContent = avgSec + '%';
        avgEl.className = 'text-lg font-extrabold mt-1 ' + (avgSec >= 85 ? 'text-emerald-400' : avgSec >= 60 ? 'text-amber-400' : 'text-rose-400');
      }

      function renderApps() {
        appsCountBadge.textContent = state.apps.length + ' خوادم';
        if (state.apps.length === 0) {
          appsListEl.innerHTML = '<p class="text-xs text-slate-400 text-center py-4">لا توجد خوادم حالياً.</p>';
          return;
        }
        appsListEl.innerHTML = state.apps.map(app => {
          const active = app.id === state.selectedAppId;
          const findings = runDeterministicRules(app.config);
          const score = computeSecurityScore(findings);
          const dotColor = app.status === 'online' ? 'bg-emerald-400' : 'bg-rose-400';
          const scoreColor = score >= 85 ? 'text-emerald-400' : score >= 60 ? 'text-amber-400' : 'text-rose-400';

          return `
            <button type="button" data-select-app="${escapeHtml(app.id)}" class="w-full text-right p-3 rounded-xl border transition cursor-pointer ${active ? 'bg-amber-500/10 border-amber-400/60' : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'}">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full ${dotColor} shrink-0"></span>
                  <span class="text-sm font-extrabold text-white">${escapeHtml(app.name)}</span>
                </div>
                <span class="text-xs font-bold ${scoreColor}">${score}% أمان</span>
              </div>
              <p class="text-[11px] text-slate-400 mt-1">${escapeHtml(app.serviceType)} · ${escapeHtml(app.runtime)} · ${escapeHtml(app.region)}</p>
            </button>
          `;
        }).join('');
      }

      function renderUsageChart(app) {
        if (!app || typeof Chart === 'undefined') return;
        const canvas = document.getElementById('usage-chart');
        if (!canvas) return;
        const ramPct = Math.min(100, Math.round((app.ramUsed / app.ramMax) * 100));
        const cpuBase = app.status === 'online' ? app.cpu : 0;
        const labels = ['-5m', '-4m', '-3m', '-2m', '-1m', 'الآن'];
        const cpuSeries = [Math.max(1, cpuBase - 4), Math.max(1, cpuBase - 2), cpuBase + 1, Math.max(1, cpuBase - 1), cpuBase + 2, cpuBase];
        const ramSeries = [Math.max(5, ramPct - 3), Math.max(5, ramPct - 2), ramPct - 1, ramPct, ramPct + 1, ramPct];

        if (state.usageChart) {
          state.usageChart.destroy();
        }
        state.usageChart = new Chart(canvas.getContext('2d'), {
          type: 'line',
          data: {
            labels,
            datasets: [
              { label: 'CPU %', data: cpuSeries, borderColor: '#f43f5e', backgroundColor: 'rgba(244,63,94,0.1)', tension: 0.35, borderWidth: 2 },
              { label: 'RAM %', data: ramSeries, borderColor: '#38bdf8', backgroundColor: 'rgba(56,189,248,0.1)', tension: 0.35, borderWidth: 2 }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: '#cbd5e1', font: { size: 11 } } } },
            scales: {
              y: { min: 0, max: 100, ticks: { color: '#94a3b8' }, grid: { color: 'rgba(51,65,85,0.4)' } },
              x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(51,65,85,0.2)' } }
            }
          }
        });
      }

      function renderSelectedServer() {
        const app = getSelectedApp();
        if (!app) return;

        const findings = runDeterministicRules(app.config);
        const score = computeSecurityScore(findings);

        srvTitle.textContent = app.name;
        srvMeta.textContent = `${app.serviceType} · ${app.runtime} · ${app.region} · DB: ${app.dbEngine}`;

        if (app.status === 'online') {
          srvStatusBadge.textContent = 'RUNNING';
          srvStatusBadge.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold border bg-emerald-500/15 text-emerald-300 border-emerald-500/40';
        } else {
          srvStatusBadge.textContent = 'STOPPED';
          srvStatusBadge.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold border bg-rose-500/15 text-rose-300 border-rose-500/40';
        }

        const cpu = app.status === 'online' ? app.cpu : 0;
        const ram = app.status === 'online' ? app.ramUsed : 0;
        srvCpu.textContent = cpu + '%';
        srvCpuBar.style.width = cpu + '%';
        srvRam.textContent = `${ram} / ${app.ramMax} MB`;
        srvRamBar.style.width = Math.min(100, Math.round((ram / app.ramMax) * 100)) + '%';
        srvDisk.textContent = app.diskUsed;

        srvSecScore.textContent = score + '%';
        srvSecScore.className = 'text-sm font-extrabold mt-1 ' + (score >= 85 ? 'text-emerald-400' : score >= 60 ? 'text-amber-400' : 'text-rose-400');
        srvSecIssues.textContent = findings.length + ' نقاط ضعف';

        srvConsoleLog.textContent = app.logs.join('\n');
        srvConsoleLog.scrollTop = srvConsoleLog.scrollHeight;

        document.getElementById('srv-packages-list').innerHTML = app.packages.map((p, idx) => `
          <span class="mono inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950 border border-slate-700 text-[11px] text-slate-200">
            ${escapeHtml(p)}
            <button type="button" data-del-pkg="${idx}" class="text-rose-400 hover:text-rose-300 font-bold cursor-pointer">×</button>
          </span>
        `).join('');

        document.getElementById('srv-members-list').innerHTML = app.members.map((m, idx) => `
          <div class="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">
            <span class="mono text-slate-200">${escapeHtml(m.email)}</span>
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-bold">${escapeHtml(m.role)}</span>
              ${idx > 0 ? `<button type="button" data-del-member="${idx}" class="text-rose-400 hover:text-rose-300 font-bold cursor-pointer">إزالة</button>` : ''}
            </div>
          </div>
        `).join('');

        if (state.activeSubTab === 'manage') renderUsageChart(app);

        document.getElementById('srv-files-list').innerHTML = app.files.map((f, idx) => `
          <div class="px-3 py-2 flex items-center justify-between gap-2 hover:bg-slate-900/70">
            <div class="flex items-center gap-2">
              <span class="text-sm">${f.type === 'folder' ? '📁' : '📄'}</span>
              <span class="mono text-slate-200">${escapeHtml(f.name)}</span>
            </div>
            <div class="flex items-center gap-3">
              <span class="text-[11px] text-slate-500">${escapeHtml(f.size)}</span>
              ${f.type !== 'folder' ? `<button type="button" data-dl-file="${idx}" class="text-sky-400 hover:text-sky-300 text-[11px] font-bold cursor-pointer">⬇ تنزيل</button>` : ''}
              <button type="button" data-del-file="${idx}" class="text-rose-400 hover:text-rose-300 text-[11px] font-bold cursor-pointer">حذف</button>
            </div>
          </div>
        `).join('');

        document.getElementById('srv-addons-grid').innerHTML = AVAILABLE_ADDONS.map(addon => {
          const installed = app.addons.includes(addon.id);
          return `
            <div class="p-3.5 rounded-xl bg-slate-900/90 border ${installed ? 'border-emerald-500/50' : 'border-slate-800'} flex flex-col justify-between gap-3">
              <div>
                <div class="flex items-center gap-2">
                  <span class="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-300 shrink-0">
                    ${addon.id === 'ffmpeg' ? '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>' : addon.id === 'aria2' ? '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>' : addon.id === 'tesseract' ? '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/></svg>' : addon.id === 'imagemagick' ? '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>' : '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h7v7h-7z"/></svg>'}
                  </span>
                  <p class="text-sm font-extrabold text-white">${escapeHtml(addon.name)}</p>
                </div>
                <p class="text-[11px] text-slate-400 mt-1">${escapeHtml(addon.desc)}</p>
              </div>
              <button type="button" data-toggle-addon="${escapeHtml(addon.id)}" class="w-full py-1.5 rounded-lg font-extrabold text-xs cursor-pointer ${installed ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-white hover:bg-slate-200 text-slate-950'}">
                ${installed ? 'مثبّت ✓ (إزالة)' : '+ Add'}
              </button>
            </div>
          `;
        }).join('');

        const backupsEl = document.getElementById('srv-backups-list');
        if (app.backups.length === 0) {
          backupsEl.innerHTML = '<p class="text-slate-400 text-center py-4">لا توجد نسخ احتياطية لهذا الخادم بعد.</p>';
        } else {
          backupsEl.innerHTML = app.backups.map((b, idx) => `
            <div class="p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p class="mono font-bold text-white">${escapeHtml(b.name)}</p>
                <p class="text-[11px] text-slate-400">${escapeHtml(b.size)} · ${escapeHtml(b.time)}</p>
              </div>
              <div class="flex gap-1.5">
                <button type="button" data-restore-backup="${idx}" class="px-2.5 py-1 rounded-lg bg-sky-500/20 text-sky-300 font-bold cursor-pointer">استعادة</button>
                <button type="button" data-del-backup="${idx}" class="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-300 font-bold cursor-pointer">حذف</button>
              </div>
            </div>
          `).join('');
        }

        document.getElementById('dep-source').value = app.deploySource;
        document.getElementById('dep-external').value = app.externalPlatform;
        document.getElementById('dep-repo').value = app.repo;
        document.getElementById('dep-branch').value = app.branch;
        document.getElementById('dep-cmd').value = app.startCmd;
        document.getElementById('dep-domain').value = app.domain;

        document.getElementById('srv-id-field').value = app.serverId;
        document.getElementById('srv-edit-name').value = app.name;
        document.getElementById('srv-edit-mainfile').value = app.mainFile;
        document.getElementById('srv-edit-desc').value = app.description || '';

        renderDbPanel(app);
        renderApiKeysPanel(app);
        renderEnvVars(app);
      }

      function renderDbPanel(app) {
        document.getElementById('db-engine-select').value = app.dbEngine;
        document.getElementById('db-ssl-toggle').checked = app.dbSsl;
        document.getElementById('db-public-toggle').checked = app.dbPublicPort;

        const statusEl = document.getElementById('db-status-text');
        const uriEl = document.getElementById('db-uri-text');
        if (app.dbEngine === 'None') {
          statusEl.textContent = 'غير مفعّلة';
          statusEl.className = 'text-slate-400 mt-0.5';
          uriEl.textContent = 'لا توجد قاعدة بيانات مرتبطة بهذه الخدمة.';
        } else {
          statusEl.textContent = `متصلة (${app.dbEngine})`;
          statusEl.className = 'text-emerald-400 mt-0.5';
          const scheme = app.dbEngine.toLowerCase().split(' ')[0];
          const host = app.dbPublicPort ? '0.0.0.0:5432' : 'internal-db.lab:5432';
          uriEl.textContent = `${scheme}://safecloud_user:••••••••@${host}/${app.name}_db?ssl=${app.dbSsl}`;
        }
      }

      function renderApiKeysPanel(app) {
        const listEl = document.getElementById('api-keys-list');
        if (app.apiKeys.length === 0) {
          listEl.innerHTML = '<p class="text-slate-400 text-center py-4">لا توجد مفاتيح API أو MCP حالياً.</p>';
          return;
        }
        listEl.innerHTML = app.apiKeys.map(k => {
          const isWarn = k.scope === 'Full-Admin';
          return `
            <div class="p-3 rounded-xl bg-slate-900 border ${isWarn ? 'border-amber-500/40' : 'border-slate-800'} flex flex-wrap items-center justify-between gap-2">
              <div>
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-300 border border-sky-500/30 font-bold text-[11px]">${escapeHtml(k.type)}</span>
                  <span class="font-bold text-white">${escapeHtml(k.label)}</span>
                  <span class="px-2 py-0.5 rounded-md text-[11px] font-bold ${isWarn ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'}">${escapeHtml(k.scope)}</span>
                </div>
                <p class="mono text-[11px] text-slate-400 mt-1">${escapeHtml(k.token.slice(0, 14))}••••••••</p>
              </div>
              <div class="flex gap-1.5">
                <button type="button" data-copy-key="${escapeHtml(k.token)}" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold cursor-pointer">نسخ</button>
                <button type="button" data-del-key="${escapeHtml(k.id)}" class="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 font-bold cursor-pointer">إلغاء</button>
              </div>
            </div>
          `;
        }).join('');
      }

      function renderEnvVars(app) {
        const listEl = document.getElementById('env-vars-list');
        if (app.envVars.length === 0) {
          listEl.innerHTML = '<p class="text-slate-400 text-center py-4">لا توجد متغيرات بيئة مضافة.</p>';
          return;
        }
        listEl.innerHTML = app.envVars.map((v, idx) => `
          <div class="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2">
            <div class="mono text-xs flex flex-wrap items-center gap-2">
              <span class="text-amber-300 font-bold">${escapeHtml(v.key)}</span>
              <span class="text-slate-500">=</span>
              <span class="text-slate-200">${v.secret ? '••••••••••••' : escapeHtml(v.value)}</span>
            </div>
            <button type="button" data-del-env="${idx}" class="px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-[11px] font-bold cursor-pointer">حذف</button>
          </div>
        `).join('');
      }

      // Manage Panel Events
      document.getElementById('add-pkg-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const app = getSelectedApp();
        const input = document.getElementById('pkg-name-input');
        const pkg = input.value.trim();
        if (!app || !pkg) return;
        app.packages.push(pkg);
        const trivyRes = MultiScannerEngine.run({ mode: 'SELECTIVE', selectiveTools: ['Trivy'], targetId: app.name, config: app.config, app });
        app.logs.push(`[Packages] Installed ${pkg} | [Trivy Scan] ${trivyRes.findings.length} ملاحظات`);
        input.value = '';
        renderSelectedServer();
        showToast(`تمت إضافة الحزمة ${pkg}.`, 'ok');
      });

      document.getElementById('srv-packages-list').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-del-pkg]');
        if (!btn) return;
        const app = getSelectedApp();
        app.packages.splice(Number(btn.getAttribute('data-del-pkg')), 1);
        renderSelectedServer();
      });

      document.getElementById('add-member-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const app = getSelectedApp();
        const input = document.getElementById('member-email-input');
        const email = input.value.trim();
        if (!app || !email) return;
        app.members.push({ email, role: 'Maintainer' });
        input.value = '';
        addAudit('إضافة عضو للخادم', `${app.name}: ${email}`);
        renderSelectedServer();
        showToast(`تمت إضافة ${email}.`, 'ok');
      });

      document.getElementById('srv-members-list').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-del-member]');
        if (!btn) return;
        const app = getSelectedApp();
        app.members.splice(Number(btn.getAttribute('data-del-member')), 1);
        renderSelectedServer();
      });

      document.getElementById('add-file-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const app = getSelectedApp();
        const input = document.getElementById('new-file-name');
        const name = input.value.trim();
        if (!app || !name) return;
        app.files.push({ name, type: 'file', size: '0.5 KB' });
        input.value = '';
        renderSelectedServer();
        showToast(`تم إنشاء الملف ${name}.`, 'ok');
      });

      document.getElementById('btn-add-folder').addEventListener('click', () => {
        const app = getSelectedApp();
        const input = document.getElementById('new-file-name');
        const name = input.value.trim() || 'new_folder';
        if (!app) return;
        app.files.unshift({ name, type: 'folder', size: '—' });
        input.value = '';
        renderSelectedServer();
        showToast(`تم إنشاء المجلد ${name}.`, 'ok');
      });

      function triggerDownload(filename, content, mimeType) {
        const blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }

      
      document.getElementById('srv-upload-pkg').addEventListener('change', (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        const app = getSelectedApp();
        files.forEach(f => {
          if (!app.packages.includes(f.name)) app.packages.push(f.name);
          const sizeStr = f.size >= 1048576 ? (f.size / 1048576).toFixed(2) + ' MB' : Math.max(1, Math.round(f.size / 1024)) + ' KB';
          app.files.unshift({ name: f.name, type: 'package', size: sizeStr, content: '' });
          app.logs.push(`[Packages] Uploaded package ${f.name} (${sizeStr})`);
        });
        addAudit('رفع حزم إلى المنصة', `تم رفع ${files.length} حزمة إلى ${app.name}`);
        showToast(`تم رفع ${files.length} حزمة إلى ${app.name}.`, 'ok');
        e.target.value = '';
        renderSelectedServer();
      });

      document.getElementById('btn-download-pkgs').addEventListener('click', () => {
        const app = getSelectedApp();
        const pkgManifest = {
          server: app.name,
          runtime: app.runtime,
          packages: app.packages,
          addons: app.addons,
          exported_at: new Date().toISOString()
        };
        triggerDownload(`${app.name}-packages.json`, JSON.stringify(pkgManifest, null, 2), 'application/json');
        addAudit('تنزيل الحزم من المنصة', `تم تنزيل قائمة حزم ${app.name}-packages.json`);
        showToast(`تم تنزيل حزم ${app.name}.`, 'ok');
      });

      document.getElementById('srv-upload-files').addEventListener('change', (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        const app = getSelectedApp();
        files.forEach(file => {
          const sizeStr = file.size >= 1048576 ? (file.size / 1048576).toFixed(2) + ' MB' : Math.max(1, Math.round(file.size / 1024)) + ' KB';
          const isPkg = /\.(zip|tar|gz|rar|7z|whl|tgz)$/i.test(file.name);
          const entry = { name: file.name, type: isPkg ? 'package' : 'file', size: sizeStr, content: '' };
          if (file.size <= 256000 && !isPkg) {
            const reader = new FileReader();
            reader.onload = () => { entry.content = String(reader.result || ''); };
            reader.readAsText(file);
          }
          app.files.unshift(entry);
          if (isPkg && !app.packages.includes(file.name)) {
            app.packages.push(file.name);
          }
          app.logs.push(`[Files] Uploaded ${file.name} (${sizeStr}) to ${app.name}`);
        });
        addAudit('رفع ملفات/حزم إلى المنصة', `تم رفع ${files.length} ملف/حزمة إلى الخادم ${app.name}`);
        showToast(`تم رفع ${files.length} ملف/حزمة إلى ${app.name} بنجاح.`, 'ok');
        e.target.value = '';
        renderSelectedServer();
      });

      
      document.getElementById('btn-dev-pull').addEventListener('click', () => {
        const app = getSelectedApp();
        const provider = document.getElementById('dev-env-provider').value;
        const uri = document.getElementById('dev-env-uri').value.trim() || 'workspace/default';
        const pulledFiles = [
          { name: 'safecloud-sync.json', type: 'file', size: '2 KB', content: JSON.stringify({ provider, source: uri, server: app.name, synced_at: new Date().toISOString() }, null, 2) },
          { name: 'dev-bundle.tar.gz', type: 'package', size: '148 KB', content: '' }
        ];
        pulledFiles.forEach(pf => {
          if (!app.files.some(f => f.name === pf.name)) app.files.unshift(pf);
        });
        if (!app.packages.includes('safecloud-agent-sync')) app.packages.push('safecloud-agent-sync');
        app.logs.push(`[DevSync] Pulled workspace & packages from ${provider} (${uri})`);
        addAudit('استرداد من بيئة التطوير', `تم ربط واسترداد الملفات والحزم من ${provider} (${uri}) إلى ${app.name}`);
        showToast(`تم الاسترداد من ${provider} إلى ${app.name} بنجاح.`, 'ok');
        renderSelectedServer();
      });

      document.getElementById('btn-dev-export-cfg').addEventListener('click', () => {
        const app = getSelectedApp();
        const provider = document.getElementById('dev-env-provider').value;
        const uri = document.getElementById('dev-env-uri').value.trim() || 'workspace/default';
        const cfg = {
          platform: 'SAFE CLOUD',
          provider,
          source_uri: uri,
          server_id: app.id,
          server_name: app.name,
          mode: app.config.mode || 'Online',
          partitions: app.config.partitions || 3,
          tunnel_protocol: 'mTLS-Outbound',
          safety_valve: !state.monitoring.preAuthAutoFix
        };
        triggerDownload('safecloud-dev-link.json', JSON.stringify(cfg, null, 2), 'application/json');
        addAudit('تصدير ربط بيئة التطوير', `تم تصدير ملف الربط safecloud-dev-link.json لبيئة ${provider}`);
        showToast(`تم تنزيل ملف الربط لبيئة ${provider}.`, 'ok');
      });

      document.getElementById('btn-export-srv-bundle').addEventListener('click', () => {
        const app = getSelectedApp();
        const safeBundle = {
          server: app.name,
          runtime: app.runtime,
          database: app.db,
          packages: app.packages,
          addons: app.addons,
          files: app.files.map(f => ({ name: f.name, type: f.type, size: f.size })),
          config: app.config,
          exported_at: new Date().toISOString()
        };
        triggerDownload(`${app.name}-bundle.json`, JSON.stringify(safeBundle, null, 2), 'application/json');
        addAudit('تصدير حزمة من المنصة', `تم تنزيل حزمة ${app.name}-bundle.json دون أسرار`);
        showToast(`تم تنزيل حزمة ${app.name} إلى جهازك.`, 'ok');
      });

      document.getElementById('srv-files-list').addEventListener('click', (e) => {
        const dlBtn = e.target.closest('[data-dl-file]');
        if (dlBtn) {
          const app = getSelectedApp();
          const f = app.files[Number(dlBtn.getAttribute('data-dl-file'))];
          if (!f) return;
          const body = f.content || `// SAFE CLOUD Export: ${f.name}\n// Server: ${app.name}\n` + JSON.stringify(app.config, null, 2);
          triggerDownload(f.name, body, 'text/plain;charset=utf-8');
          addAudit('تنزيل ملف من المنصة', `تم تنزيل ${f.name} من الخادم ${app.name}`);
          showToast(`تم تنزيل ${f.name} بنجاح.`, 'ok');
          return;
        }
        const btn = e.target.closest('[data-del-file]');
        if (!btn) return;
        const app = getSelectedApp();
        app.files.splice(Number(btn.getAttribute('data-del-file')), 1);
        renderSelectedServer();
      });

      document.getElementById('srv-addons-grid').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-toggle-addon]');
        if (!btn) return;
        const app = getSelectedApp();
        const id = btn.getAttribute('data-toggle-addon');
        const idx = app.addons.indexOf(id);
        if (idx >= 0) {
          app.addons.splice(idx, 1);
          app.logs.push(`[Addons] Removed ${id}`);
          showToast(`تمت إزالة ${id}.`, 'warn');
        } else {
          app.addons.push(id);
          const trivyAddon = MultiScannerEngine.run({ mode: 'SELECTIVE', selectiveTools: ['Trivy'], targetId: app.name, config: app.config, app });
          app.logs.push(`[Addons] Installed ${id} | [Trivy] ${trivyAddon.findings.length} تنبيهات`);
          showToast(`تم تثبيت ${id} بنجاح.`, 'ok');
        }
        renderSelectedServer();
      });

      document.getElementById('btn-create-srv-backup').addEventListener('click', () => {
        const app = getSelectedApp();
        if (!app) return;
        const bkName = `snapshot-${app.name}-${Date.now().toString().slice(-4)}.tar.gz`;
        app.backups.unshift({ id: 'bk-' + Date.now(), name: bkName, size: '15.8 MB', time: 'الآن' });
        app.logs.push(`[Backups] Created ${bkName}`);
        addAudit('نسخة احتياطية للخادم', `${app.name}: ${bkName}`);
        renderSelectedServer();
        showToast('تم إنشاء النسخة الاحتياطية.', 'ok');
      });

      document.getElementById('srv-backups-list').addEventListener('click', (e) => {
        const resBtn = e.target.closest('[data-restore-backup]');
        const delBtn = e.target.closest('[data-del-backup]');
        const app = getSelectedApp();
        if (!app) return;
        if (resBtn) {
          const bk = app.backups[Number(resBtn.getAttribute('data-restore-backup'))];
          app.logs.push(`[Backups] Restored ${bk.name}`);
          renderSelectedServer();
          showToast(`تمت استعادة ${bk.name}.`, 'ok');
        } else if (delBtn) {
          app.backups.splice(Number(delBtn.getAttribute('data-del-backup')), 1);
          renderSelectedServer();
        }
      });

      document.getElementById('btn-copy-console').addEventListener('click', () => {
        copyText(srvConsoleLog.textContent, 'تم نسخ سجل الطرفية.');
      });

      document.getElementById('btn-copy-srvid').addEventListener('click', () => {
        copyText(document.getElementById('srv-id-field').value, 'تم نسخ Server ID.');
      });

      document.getElementById('btn-save-srv-meta').addEventListener('click', () => {
        const app = getSelectedApp();
        if (!app) return;
        app.name = document.getElementById('srv-edit-name').value.trim() || app.name;
        app.mainFile = document.getElementById('srv-edit-mainfile').value.trim() || app.mainFile;
        app.description = document.getElementById('srv-edit-desc').value.trim();
        addAudit('تحديث بيانات الخادم', `${app.name} (${app.mainFile})`);
        renderApps();
        renderSelectedServer();
        showToast('تم حفظ إعدادات الخادم.', 'ok');
      });

      const deleteModal = document.getElementById('delete-modal');
      document.getElementById('btn-delete-srv').addEventListener('click', () => {
        const app = getSelectedApp();
        if (!app) return;
        document.getElementById('delete-modal-text').textContent = `هل تريد حذف الخادم "${app.name}" من بيئة الاختبار؟`;
        deleteModal.classList.remove('hidden');
      });
      document.getElementById('btn-cancel-delete').addEventListener('click', () => deleteModal.classList.add('hidden'));
      document.getElementById('btn-confirm-delete').addEventListener('click', () => {
        const app = getSelectedApp();
        if (!app) return;
        state.apps = state.apps.filter(a => a.id !== app.id);
        state.selectedAppId = state.apps[0] ? state.apps[0].id : null;
        deleteModal.classList.add('hidden');
        addAudit('حذف خادم', app.name);
        renderFleetOverview();
        renderApps();
        renderSelectedServer();
        showToast(`تم حذف ${app.name}.`, 'warn');
      });

      // External Hosting Mesh View
